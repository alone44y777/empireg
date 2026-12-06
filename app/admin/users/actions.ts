
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const ALLOWED_DURATIONS: Record<string, number> = {
  "24h": 24,
  "7d": 168,
  "30d": 720,
  permanent: 876000,
};

async function authorizeTarget(userId: string) {
  const actor = await requireAdmin();
  const admin = createAdminClient();

  if (userId === actor.user.id) {
    throw new Error("You cannot suspend your own account.");
  }

  const { data: roles, error } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);

  if (error) throw new Error("Could not verify user roles.");

  const targetRoles = (roles ?? []).map((item) => item.role);

  if (targetRoles.includes("super_admin")) {
    throw new Error("Super Admin accounts are protected.");
  }

  if (targetRoles.includes("admin") && !actor.isSuperAdmin) {
    throw new Error("Only Super Admin can manage admin accounts.");
  }

  return { actor, admin };
}

async function writeAdminLog(
  admin: ReturnType<typeof createAdminClient>,
  adminId: string,
  action: string,
  targetId: string,
  details: Record<string, unknown>
) {
  const { error } = await admin.from("admin_logs").insert({
    admin_id: adminId,
    action,
    target_type: "user",
    target_id: targetId,
    details,
  });

  if (error) {
    console.error("Admin log insert failed:", error.message);
    return false;
  }

  return true;
}

async function notifyUser(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
  title: string,
  message: string
) {
  const { error } = await admin.from("notifications").insert({
    user_id: userId,
    title,
    message,
    is_read: false,
  });

  if (error) {
    console.error("User notification insert failed:", error.message);
    return false;
  }

  return true;
}

export async function banUser(formData: FormData) {
  const userId = String(formData.get("user_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const duration = String(formData.get("duration") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(userId)) {
    throw new Error("Invalid user ID.");
  }

  if (reason.length < 3 || reason.length > 1000) {
    throw new Error("Reason must be between 3 and 1000 characters.");
  }

  const hours = ALLOWED_DURATIONS[duration];

  if (!hours) throw new Error("Invalid ban duration.");

  const { actor, admin } = await authorizeTarget(userId);

  const { error: expiryError } = await admin
    .from("user_suspensions")
    .update({ is_active: false })
    .eq("user_id", userId)
    .eq("is_active", true)
    .lte("expires_at", new Date().toISOString());

  if (expiryError) {
    throw new Error("Could not process expired suspensions.");
  }

  const { data: existing, error: checkError } = await admin
    .from("user_suspensions")
    .select("id")
    .eq("user_id", userId)
    .eq("is_active", true)
    .limit(1);

  if (checkError) throw new Error("Could not check existing suspension.");
  if (existing?.length) throw new Error("User is already suspended.");

  const expiresAt =
    duration === "permanent"
      ? null
      : new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

  const { data: record, error: insertError } = await admin
    .from("user_suspensions")
    .insert({
      user_id: userId,
      reason,
      banned_by: actor.user.id,
      expires_at: expiresAt,
      is_active: true,
    })
    .select("id")
    .single();

  if (insertError || !record) {
    throw new Error("Could not save suspension record.");
  }

  const { error: banError } = await admin.auth.admin.updateUserById(
    userId,
    { ban_duration: `${hours}h` }
  );

  if (banError) {
    await admin
      .from("user_suspensions")
      .delete()
      .eq("id", record.id);

    throw new Error("Supabase could not suspend this account.");
  }

  const logged = await writeAdminLog(
    admin,
    actor.user.id,
    "USER_BANNED",
    userId,
    {
      reason,
      duration,
      expires_at: expiresAt,
      suspension_id: record.id,
    }
  );

  const durationText =
    duration === "permanent"
      ? "Permanent"
      : duration === "24h"
        ? "24 hours"
        : duration === "7d"
          ? "7 days"
          : "30 days";

  const notified = await notifyUser(
    admin,
    userId,
    "Account Suspended",
    `Your NexGen Community account has been suspended. Reason: ${reason}. Duration: ${durationText}.`
  );

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/dashboard/notifications");

  return {
    success: true,
    message:
      "User suspended successfully." +
      (!logged ? " Activity log could not be saved." : "") +
      (!notified ? " Notification could not be saved." : ""),
  };
}

export async function unbanUser(formData: FormData) {
  const userId = String(formData.get("user_id") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(userId)) {
    throw new Error("Invalid user ID.");
  }

  const { actor, admin } = await authorizeTarget(userId);

  const { error: unbanError } =
    await admin.auth.admin.updateUserById(userId, {
      ban_duration: "none",
    });

  if (unbanError) {
    throw new Error("Could not reactivate this account.");
  }

  const { error: updateError } = await admin
    .from("user_suspensions")
    .update({ is_active: false })
    .eq("user_id", userId)
    .eq("is_active", true);

  const logged = await writeAdminLog(
    admin,
    actor.user.id,
    "USER_UNBANNED",
    userId,
    {
      suspension_history_updated: !updateError,
    }
  );

  const notified = await notifyUser(
    admin,
    userId,
    "Account Reactivated",
    "Your NexGen Community account has been reactivated by the Admin. You can now access your account again."
  );

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/dashboard/notifications");

  return {
    success: true,
    message:
      (updateError
        ? "Account reactivated, but suspension history needs attention."
        : "User reactivated successfully.") +
      (!logged ? " Activity log could not be saved." : "") +
      (!notified ? " Notification could not be saved." : ""),
  };
}
