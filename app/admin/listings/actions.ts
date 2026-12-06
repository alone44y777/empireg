
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

function getListingId(formData: FormData) {
  const listingId = String(formData.get("listing_id") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(listingId)) {
    throw new Error("Invalid listing ID.");
  }

  return listingId;
}

function refreshListingPages() {
  revalidatePath("/admin/listings");
  revalidatePath("/admin/logs");
  revalidatePath("/explore");
  revalidatePath("/");
}

async function writeLog(
  adminId: string,
  action: string,
  listingId: string,
  details: Record<string, unknown>
) {
  const supabase = createAdminClient();

  const { error } = await supabase.from("admin_logs").insert({
    admin_id: adminId,
    action,
    target_type: "listing",
    target_id: listingId,
    details,
  });

  if (error) {
    console.error("Admin activity log error:", error.message);
    return false;
  }

  return true;
}

// Save a persistent notification for the listing owner.
async function notifyListingOwner(
  userId: string,
  title: string,
  message: string
) {
  const supabase = createAdminClient();

  const { error } = await supabase.from("notifications").insert({
    user_id: userId,
    title,
    message,
    is_read: false,
  });

  if (error) {
    console.error("Notification insert error:", error.message);
    return false;
  }

  return true;
}

async function moderateListing(
  formData: FormData,
  newStatus: "approved" | "rejected"
) {
  const admin = await requireAdmin();
  const listingId = getListingId(formData);
  const reason = String(formData.get("reason") ?? "").trim();

  if (
    newStatus === "rejected" &&
    (reason.length < 3 || reason.length > 1000)
  ) {
    throw new Error(
      "Rejection reason must be between 3 and 1000 characters."
    );
  }

  const supabase = createAdminClient();

  const { data: listing, error: findError } = await supabase
    .from("listings")
    .select("id, user_id, status, title")
    .eq("id", listingId)
    .maybeSingle();

  if (findError || !listing) {
    throw new Error("Listing not found.");
  }

  if (listing.status !== "pending") {
    throw new Error("Only pending listings can be moderated.");
  }

  const { data: updated, error: updateError } = await supabase
    .from("listings")
    .update({
      status: newStatus,
      rejection_reason: newStatus === "rejected" ? reason : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", listingId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (updateError || !updated) {
    throw new Error("Could not update listing.");
  }

  const logged = await writeLog(
    admin.user.id,
    newStatus === "approved" ? "LISTING_APPROVED" : "LISTING_REJECTED",
    listingId,
    {
      title: listing.title,
      reason: newStatus === "rejected" ? reason : null,
    }
  );

  const notified = await notifyListingOwner(
    listing.user_id,
    newStatus === "approved"
      ? "Listing Approved"
      : "Listing Rejected",
    newStatus === "approved"
      ? `Your listing "${listing.title}" has been approved and is now eligible to appear in the community.`
      : `Your listing "${listing.title}" was rejected. Reason: ${reason}`
  );

  refreshListingPages();

  return {
    success: true,
    message:
      `Listing ${newStatus} successfully.` +
      (!logged ? " Activity log could not be saved." : "") +
      (!notified ? " Notification could not be saved." : ""),
  };
}

export async function approveListing(formData: FormData) {
  return moderateListing(formData, "approved");
}

export async function rejectListing(formData: FormData) {
  return moderateListing(formData, "rejected");
}

export async function temporarilyRemoveListing(formData: FormData) {
  const admin = await requireAdmin();
  const listingId = getListingId(formData);
  const supabase = createAdminClient();

  const { data: listing, error: findError } = await supabase
    .from("listings")
    .select("id, user_id, title, status")
    .eq("id", listingId)
    .maybeSingle();

  if (findError || !listing) {
    throw new Error("Listing not found.");
  }

  if (listing.status !== "approved") {
    throw new Error("Only approved listings can be temporarily removed.");
  }

  const { data: updated, error } = await supabase
    .from("listings")
    .update({
      status: "removed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", listingId)
    .eq("status", "approved")
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    throw new Error("Could not remove listing.");
  }

  const logged = await writeLog(
    admin.user.id,
    "LISTING_TEMPORARILY_REMOVED",
    listingId,
    { title: listing.title }
  );

  const notified = await notifyListingOwner(
    listing.user_id,
    "Listing Temporarily Removed",
    `Your listing "${listing.title}" has been temporarily removed by the Admin.`
  );

  refreshListingPages();

  return {
    success: true,
    message:
      "Listing temporarily removed." +
      (!logged ? " Activity log could not be saved." : "") +
      (!notified ? " Notification could not be saved." : ""),
  };
}

export async function restoreListing(formData: FormData) {
  const admin = await requireAdmin();
  const listingId = getListingId(formData);
  const supabase = createAdminClient();

  const { data: listing, error: findError } = await supabase
    .from("listings")
    .select("id, user_id, title, status")
    .eq("id", listingId)
    .maybeSingle();

  if (findError || !listing) {
    throw new Error("Listing not found.");
  }

  if (listing.status !== "removed") {
    throw new Error("Only temporarily removed listings can be restored.");
  }

  const { data: updated, error } = await supabase
    .from("listings")
    .update({
      status: "approved",
      updated_at: new Date().toISOString(),
    })
    .eq("id", listingId)
    .eq("status", "removed")
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    throw new Error("Could not restore listing.");
  }

  const logged = await writeLog(
    admin.user.id,
    "LISTING_RESTORED",
    listingId,
    { title: listing.title }
  );

  const notified = await notifyListingOwner(
    listing.user_id,
    "Listing Restored",
    `Your listing "${listing.title}" has been restored by the Admin.`
  );

  refreshListingPages();

  return {
    success: true,
    message:
      "Listing restored successfully." +
      (!logged ? " Activity log could not be saved." : "") +
      (!notified ? " Notification could not be saved." : ""),
  };
}

export async function permanentlyDeleteListing(formData: FormData) {
  const admin = await requireAdmin();

  if (!admin.isSuperAdmin) {
    throw new Error("Only the Super Admin can permanently delete listings.");
  }

  const listingId = getListingId(formData);
  const supabase = createAdminClient();

  const { data: listing, error: findError } = await supabase
    .from("listings")
    .select("id, user_id, title, status")
    .eq("id", listingId)
    .maybeSingle();

  if (findError || !listing) {
    throw new Error("Listing not found.");
  }

  const logged = await writeLog(
    admin.user.id,
    "LISTING_PERMANENTLY_DELETED",
    listingId,
    {
      title: listing.title,
      previous_status: listing.status,
    }
  );

  if (!logged) {
    throw new Error(
      "Deletion cancelled because the activity log could not be saved."
    );
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .select("id")
    .maybeSingle();

  if (deleteError || !deleted) {
    throw new Error(
      "Could not permanently delete listing. Check related database records."
    );
  }

  const notified = await notifyListingOwner(
    listing.user_id,
    "Listing Permanently Deleted",
    `Your listing "${listing.title}" has been permanently deleted by the Super Admin.`
  );

  refreshListingPages();

  return {
    success: true,
    message:
      "Listing permanently deleted and activity logged." +
      (!notified ? " Notification could not be saved." : ""),
  };
}
