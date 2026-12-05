
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const ALLOWED_DURATIONS: Record<string, number> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
  permanent: 24 * 365 * 100,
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

  if (error) throw new Error("Could not verify target user roles.");

  const targetRoles = roles?.map((item) => item.role) ?? [];

  if (targetRoles.includes("super_admin")) {
    throw new Error("Super Admin accounts cannot be suspended.");
  }

  if (targetRoles.includes("admin") && !actor.isSuperAdmin) {
    throw new Error("Only Super Admin can manage admin accounts.");
  }

  return { actor, admin };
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

  const { data: existing, error: checkError } = await admin
    .from("user_suspensions")
    .select("id")
    .eq("user_id", userId)
    .eq("is_active", true)
    .limit(1);

  if (checkError) throw new Error("Could not check existing suspension.");
  if (existing && existing.length > 0) {
    throw new Error("This user is already suspended.");
  }

  const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

  const { data: record, error: insertError } = await admin
    .from("user_suspensions")
    .insert({
      user_id: userId,
      reason,
      banned_by: actor.user.id,
      expires_at: duration === "permanent" ? null : expiresAt.toISOString(),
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

  revalidatePath("/admin/users");
  revalidatePath("/admin");

  return { success: true, message: "User suspended successfully." };
}

export async function unbanUser(formData: FormData) {
  const userId = String(formData.get("user_id") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(userId)) {
    throw new Error("Invalid user ID.");
  }

  const { admin } = await authorizeTarget(userId);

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

  if (updateError) {
    throw new Error("Account reactivated, but suspension history update failed.");
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin");

  return { success: true, message: "User reactivated successfully." };
}
