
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

  const { error } = await supabase
    .from("listings")
    .update({
      [field]: value === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", listingId)
    .eq("status", "approved");

  if (error) {
    throw new Error("Could not update listing visibility.");
  }

  const { error: logError } = await supabase
    .from("admin_logs")
    .insert({
      admin_id: admin.user.id,
      action: field === "is_featured"
        ? "LISTING_FEATURED_UPDATED"
        : "LISTING_PINNED_UPDATED",
      target_type: "listing",
      target_id: listingId,
      details: {
        field,
        value: value === "true",
      },
    });

  revalidatePath("/admin/listings");
  revalidatePath("/admin/logs");
  revalidatePath("/");

  return {
    success: true,
    message: logError
      ? "Visibility updated, but activity log could not be saved."
      : "Listing visibility updated successfully.",
  };
}
