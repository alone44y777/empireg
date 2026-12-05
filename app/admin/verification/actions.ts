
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

  revalidatePath("/admin/verification");
  revalidatePath("/dashboard/verification");
  revalidatePath("/dashboard/listings");
  revalidatePath("/admin/listings");
  revalidatePath("/admin/logs");
  revalidatePath("/explore");
  revalidatePath("/");

  return {
    success: true,
    message:
      action === "approved"
        ? "Verification approved successfully."
        : "Verification request rejected successfully.",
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
