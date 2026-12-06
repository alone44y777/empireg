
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

async function reviewRequest(
  requestId: string,
  action: "approved" | "rejected",
  reason?: string
) {
  const admin = await getAuthorizedAdmin();

  if (!isValidUUID(requestId)) {
    throw new Error("Invalid verification request.");
  }

  const cleanReason = reason?.trim() ?? "";

  if (
    action === "rejected" &&
    (cleanReason.length < 3 || cleanReason.length > 500)
  ) {
    throw new Error("Rejection reason must be 3–500 characters.");
  }

  const supabase = createAdminClient();

  // Get request owner before reviewing the request.
  const { data: verificationRequest, error: requestError } =
    await supabase
      .from("verification_requests")
      .select("id, user_id, request_type")
      .eq("id", requestId)
      .maybeSingle();

  if (requestError || !verificationRequest) {
    console.error(
      "Verification request lookup failed:",
      requestError?.message
    );
    throw new Error("Verification request not found.");
  }

  // Perform the existing verification review.
  const { data, error } = await supabase.rpc(
    "review_verification_request",
    {
      p_request_id: requestId,
      p_admin_id: admin.user.id,
      p_action: action,
      p_rejection_reason: action === "rejected" ? cleanReason : null,
    }
  );

  if (error) {
    console.error("Verification review failed:", error.message);
    throw new Error(
      error.message || "Could not complete verification review."
    );
  }

  if (!data?.success) {
    throw new Error("Verification review was not completed.");
  }

  // Save a persistent notification for the applicant.
  const notificationTitle =
    action === "approved"
      ? "Verification Approved"
      : "Verification Request Rejected";

  const notificationMessage =
    action === "approved"
      ? `Your ${verificationRequest.request_type} verification request has been approved. Your verification badge is now active.`
      : `Your ${verificationRequest.request_type} verification request was rejected. Reason: ${cleanReason}`;

  const { error: notificationError } = await supabase
    .from("notifications")
    .insert({
      user_id: verificationRequest.user_id,
      title: notificationTitle,
      message: notificationMessage,
      is_read: false,
    });

  if (notificationError) {
    console.error(
      "Verification notification failed:",
      notificationError.message
    );
  }

  revalidatePath("/admin/verification");
  revalidatePath("/dashboard/verification");
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard/listings");
  revalidatePath("/admin/listings");
  revalidatePath("/admin/logs");
  revalidatePath("/explore");
  revalidatePath("/");

  return {
    success: true,
    message:
      action === "approved"
        ? notificationError
          ? "Verification approved, but notification could not be saved."
          : "Verification approved successfully. User notified."
        : notificationError
          ? "Verification rejected, but notification could not be saved."
          : "Verification request rejected successfully. User notified.",
  };
}

export async function approveVerification(requestId: string) {
  return reviewRequest(requestId, "approved");
}

export async function rejectVerification(
  requestId: string,
  reason: string
) {
  return reviewRequest(requestId, "rejected", reason);
}
