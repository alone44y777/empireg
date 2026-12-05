
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

function isValidUUID(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

async function getAuthorizedAdmin() {
  const admin = await requireAdmin();

  if (!admin?.user?.id) {
    throw new Error("Admin access required.");
  }

  return admin;
}

export async function approveVerification(requestId: string) {
  const admin = await getAuthorizedAdmin();

  if (!isValidUUID(requestId)) {
    throw new Error("Invalid verification request.");
  }

  const supabase = createAdminClient();

  const { data: request, error: requestError } = await supabase
    .from("verification_requests")
    .select("id, user_id, listing_id, status")
    .eq("id", requestId)
    .maybeSingle();

  if (requestError || !request) {
    throw new Error("Verification request not found.");
  }

  if (request.status !== "pending" || !request.listing_id) {
    throw new Error("This request cannot be approved.");
  }

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, user_id, status, is_verified")
    .eq("id", request.listing_id)
    .maybeSingle();

  if (listingError || !listing || listing.user_id !== request.user_id) {
    throw new Error("The original listing could not be verified.");
  }

  if (listing.status !== "approved" || listing.is_verified) {
    throw new Error("Listing is not eligible for verification.");
  }

  const now = new Date().toISOString();

  const { data: updatedListing, error: listingUpdateError } = await supabase
    .from("listings")
    .update({
      is_verified: true,
      verified_at: now,
      verified_by: admin.user.id,
    })
    .eq("id", listing.id)
    .eq("is_verified", false)
    .select("id")
    .maybeSingle();

  if (listingUpdateError || !updatedListing) {
    throw new Error("Could not activate the verified badge.");
  }

  const { data: updatedRequest, error: updateError } = await supabase
    .from("verification_requests")
    .update({
      status: "approved",
      reviewed_by: admin.user.id,
      reviewed_at: now,
      rejection_reason: null,
    })
    .eq("id", requestId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (updateError || !updatedRequest) {
    // Roll back the badge if the request update fails.
    await supabase
      .from("listings")
      .update({
        is_verified: false,
        verified_at: null,
        verified_by: null,
      })
      .eq("id", listing.id)
      .eq("verified_by", admin.user.id);

    throw new Error("Could not complete approval. Please try again.");
  }

  await supabase.from("admin_logs").insert({
    admin_id: admin.user.id,
    action: "VERIFICATION_APPROVED",
    target_type: "listing",
    target_id: listing.id,
    details: { request_id: requestId },
  });

  revalidatePath("/admin/verification");
  revalidatePath("/dashboard/verification");
  revalidatePath("/admin/listings");
  revalidatePath("/explore");
  revalidatePath("/");

  return { success: true, message: "Verification approved successfully." };
}

export async function rejectVerification(
  requestId: string,
  reason: string
) {
  const admin = await getAuthorizedAdmin();

  if (!isValidUUID(requestId)) {
    throw new Error("Invalid verification request.");
  }

  const cleanReason = reason.trim();

  if (cleanReason.length < 3 || cleanReason.length > 500) {
    throw new Error("Rejection reason must be 3–500 characters.");
  }

  const supabase = createAdminClient();

  const { data: request, error: requestError } = await supabase
    .from("verification_requests")
    .select("id, listing_id, status")
    .eq("id", requestId)
    .maybeSingle();

  if (requestError || !request || request.status !== "pending") {
    throw new Error("This request is not available for rejection.");
  }

  const { data: updated, error } = await supabase
    .from("verification_requests")
    .update({
      status: "rejected",
      rejection_reason: cleanReason,
      reviewed_by: admin.user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", requestId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    throw new Error("Could not reject this request. Please try again.");
  }

  await supabase.from("admin_logs").insert({
    admin_id: admin.user.id,
    action: "VERIFICATION_REJECTED",
    target_type: "listing",
    target_id: request.listing_id,
    details: {
      request_id: requestId,
      reason: cleanReason,
    },
  });

  revalidatePath("/admin/verification");
  revalidatePath("/dashboard/verification");
  revalidatePath("/admin/logs");

  return { success: true, message: "Verification request rejected." };
}
