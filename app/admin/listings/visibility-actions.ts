
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export async function updateListingVisibility(formData: FormData) {
  const admin = await requireAdmin();

  if (!admin.isSuperAdmin) {
    throw new Error("Only Super Admin can change listing visibility.");
  }

  const listingId = String(formData.get("listing_id") ?? "");
  const field = String(formData.get("field") ?? "");
  const value = String(formData.get("value") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(listingId)) {
    throw new Error("Invalid listing ID.");
  }

  if (!["is_featured", "is_pinned"].includes(field)) {
    throw new Error("Invalid visibility option.");
  }

  if (!["true", "false"].includes(value)) {
    throw new Error("Invalid visibility value.");
  }

  const supabase = createAdminClient();
  const newValue = value === "true";

  const { data: listing, error: findError } = await supabase
    .from("listings")
    .select("id, user_id, title, status")
    .eq("id", listingId)
    .maybeSingle();

  if (findError || !listing) {
    throw new Error("Listing not found.");
  }

  if (listing.status !== "approved") {
    throw new Error("Only approved listings can be updated.");
  }

  const { data: updated, error } = await supabase
    .from("listings")
    .update({
      [field]: newValue,
      updated_at: new Date().toISOString(),
    })
    .eq("id", listingId)
    .eq("status", "approved")
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    throw new Error("Could not update listing visibility.");
  }

  const actionName =
    field === "is_featured"
      ? "LISTING_FEATURED_UPDATED"
      : "LISTING_PINNED_UPDATED";

  const { error: logError } = await supabase
    .from("admin_logs")
    .insert({
      admin_id: admin.user.id,
      action: actionName,
      target_type: "listing",
      target_id: listingId,
      details: {
        field,
        value: newValue,
        title: listing.title,
      },
    });

  const notificationTitle =
    field === "is_featured"
      ? newValue
        ? "Listing Featured"
        : "Featured Status Removed"
      : newValue
        ? "Listing Pinned"
        : "Listing Unpinned";

  const notificationMessage =
    field === "is_featured"
      ? newValue
        ? `Your listing "${listing.title}" has been featured by the Admin.`
        : `The featured status has been removed from your listing "${listing.title}".`
      : newValue
        ? `Your listing "${listing.title}" has been pinned by the Admin.`
        : `Your listing "${listing.title}" has been unpinned by the Admin.`;

  const { error: notificationError } = await supabase
    .from("notifications")
    .insert({
      user_id: listing.user_id,
      title: notificationTitle,
      message: notificationMessage,
      is_read: false,
    });

  if (notificationError) {
    console.error(
      "Listing visibility notification error:",
      notificationError.message
    );
  }

  revalidatePath("/admin/listings");
  revalidatePath("/admin/logs");
  revalidatePath("/dashboard/notifications");
  revalidatePath("/");
  revalidatePath("/explore");

  return {
    success: true,
    message:
      "Listing visibility updated successfully." +
      (logError ? " Activity log could not be saved." : "") +
      (notificationError ? " Notification could not be saved." : ""),
  };
}
