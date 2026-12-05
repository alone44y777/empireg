
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

type SettingKey = "general" | "announcement" | "maintenance";

async function saveSetting(key: SettingKey, value: Record<string, unknown>) {
  const admin = await requireAdmin();

  if (!admin.isSuperAdmin) {
    throw new Error("Only Super Admin can update website settings.");
  }

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("site_settings")
    .upsert(
      {
        key,
        value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

  if (error) {
    console.error("Settings save failed:", error.message);
    throw new Error("Could not save website settings.");
  }

  const { error: logError } = await supabase
    .from("admin_logs")
    .insert({
      admin_id: admin.user.id,
      action: "SITE_SETTINGS_UPDATED",
      target_type: "site_setting",
      target_id: key,
      details: { setting_key: key },
    });

  revalidatePath("/admin/settings");
  revalidatePath("/admin/logs");
  revalidatePath("/");

  return {
    success: true,
    message: logError
      ? "Settings saved, but activity log could not be saved."
      : "Settings saved successfully.",
  };
}

export async function saveGeneralSettings(formData: FormData) {
  const siteName = String(formData.get("site_name") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();

  if (siteName.length < 2 || siteName.length > 60) {
    throw new Error("Website name must be 2–60 characters.");
  }

  if (tagline.length < 2 || tagline.length > 120) {
    throw new Error("Tagline must be 2–120 characters.");
  }

  return saveSetting("general", {
    site_name: siteName,
    tagline,
  });
}

export async function saveAnnouncementSettings(formData: FormData) {
  const enabled = formData.get("enabled") === "true";
  const message = String(formData.get("message") ?? "").trim();

  if (message.length > 500) {
    throw new Error("Announcement must be 500 characters or fewer.");
  }

  if (enabled && message.length < 3) {
    throw new Error("Enter an announcement before enabling it.");
  }

  return saveSetting("announcement", {
    enabled,
    message,
  });
}

export async function saveMaintenanceSettings(formData: FormData) {
  const enabled = formData.get("enabled") === "true";
  const message = String(formData.get("message") ?? "").trim();

  if (message.length > 500) {
    throw new Error("Maintenance message must be 500 characters or fewer.");
  }

  if (enabled && message.length < 3) {
    throw new Error("Enter a maintenance message before enabling it.");
  }

  return saveSetting("maintenance", {
    enabled,
    message,
  });
}
