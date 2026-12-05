
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

async function moderateListing(
  formData: FormData,
  newStatus: "approved" | "rejected"
) {
  const admin = await requireAdmin();

  const listingId = String(formData.get("listing_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();

  if (!/^[0-9a-f-]{36}$/i.test(listingId)) {
    throw new Error("Invalid listing ID.");
  }

  if (newStatus === "rejected" && (reason.length < 3 || reason.length > 1000)) {
    throw new Error("Rejection reason must be between 3 and 1000 characters.");
  }

  const supabase = createAdminClient();

  const { data: listing, error: findError } = await supabase
    .from("listings")
    .select("id, status, title")
    .eq("id", listingId)
    .maybeSingle();

  if (findError || !listing) {
    throw new Error("Listing not found.");
  }

  if (listing.status !== "pending") {
    throw new Error("Only pending listings can be moderated.");
  }

  const { error: updateError } = await supabase
    .from("listings")
    .update({
      status: newStatus,
      rejection_reason: newStatus === "rejected" ? reason : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", listingId)
    .eq("status", "pending");

  if (updateError) {
    throw new Error("Could not update listing.");
  }

  const { error: logError } = await supabase
    .from("admin_logs")
    .insert({
      admin_id: admin.user.id,
      action: newStatus === "approved" ? "LISTING_APPROVED" : "LISTING_REJECTED",
      target_type: "listing",
      target_id: listingId,
      details: {
        title: listing.title,
        reason: newStatus === "rejected" ? reason : null,
      },
    });

  revalidatePath("/admin/listings");
  revalidatePath("/admin/logs");
  revalidatePath("/explore");

  return {
    success: true,
    message: logError
      ? "Listing updated, but activity log could not be saved."
      : `Listing ${newStatus} successfully.`,
  };
}

export async function approveListing(formData: FormData) {
  return moderateListing(formData, "approved");
}

export async function rejectListing(formData: FormData) {
  return moderateListing(formData, "rejected");
}
