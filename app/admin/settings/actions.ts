
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

type SettingKey = "general" | "announcement" | "maintenance";

async function notifyExistingUsers(title: string, message: string) {
  try {
    const supabase = createAdminClient();

    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id");

    if (error) {
      console.error("Notification recipients lookup failed:", error.message);
      return { success: false, error: error.message, count: 0 };
    }

    const userIds = [
      ...new Set(
        (profiles || [])
          .map((profile) => profile.id)
          .filter((id): id is string => typeof id === "string" && id.length > 0)
      ),
    ];

    for (let index = 0; index < userIds.length; index += 500) {
      const batch = userIds.slice(index, index + 500);

      const { error: notificationError } = await supabase
        .from("notifications")
        .insert(
          batch.map((userId) => ({
            user_id: userId,
            title,
            message,
            is_read: false,
          }))
        );

      if (notificationError) {
        console.error("Notification batch failed:", notificationError.message);
        return {
          success: false,
          error: notificationError.message,
          count: 0,
        };
      }
    }

    revalidatePath("/dashboard/notifications");

    return { success: true, error: null, count: userIds.length };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown notification error";

    console.error("Notification system error:", message);

    return { success: false, error: message, count: 0 };
  }
}

async function saveSetting(
  key: SettingKey,
  value: Record<string, unknown>
) {
  const admin = await requireAdmin();

  if (!admin.isSuperAdmin) {
    throw new Error("Only Super Admin can update website settings.");
  }

  const supabase = createAdminClient();

  const { data: previousSetting, error: previousError } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();

  if (previousError) {
    console.error("Previous setting lookup failed:", previousError.message);
    throw new Error("Could not check previous website settings.");
  }

  const previousValue =
    (previousSetting?.value || {}) as Record<string, unknown>;

  const hasChanged =
    JSON.stringify(previousValue) !== JSON.stringify(value);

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

  let notificationMessage = "";

  if (hasChanged && key === "general") {
    const oldName = String(previousValue.site_name || "");
    const oldTagline = String(previousValue.tagline || "");
    const newName = String(value.site_name || "NexGen Community");
    const newTagline = String(value.tagline || "");

    const changes: string[] = [];

    if (oldName !== newName) {
      changes.push(`Website name: ${newName}`);
    }

    if (oldTagline !== newTagline) {
      changes.push(`Tagline: ${newTagline}`);
    }

    if (changes.length > 0) {
      const result = await notifyExistingUsers(
        "Website Information Updated",
        `Website information has been updated. ${changes.join(" | ")}`
      );

      notificationMessage = result.success
        ? ` Notification sent to ${result.count} existing users.`
        : ` Settings saved, but notification failed: ${result.error}`;
    }
  }

  if (hasChanged && key === "maintenance") {
    const enabled = value.enabled === true;
    const message = String(value.message || "").trim();

    const result = await notifyExistingUsers(
      enabled ? "Maintenance Mode Enabled" : "Maintenance Settings Updated",
      enabled
        ? message || "Website maintenance mode has been enabled."
        : "Website maintenance settings have been updated. Maintenance mode is currently disabled."
    );

    notificationMessage = result.success
      ? ` Notification sent to ${result.count} existing users.`
      : ` Settings saved, but notification failed: ${result.error}`;
  }

  revalidatePath("/admin/settings");
  revalidatePath("/admin/logs");
  revalidatePath("/");

  return {
    success: true,
    message:
      (logError
        ? "Settings saved, but activity log could not be saved."
        : "Settings saved successfully.") + notificationMessage,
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

  const admin = await requireAdmin();

  if (!admin.isSuperAdmin) {
    throw new Error("Only Super Admin can update website settings.");
  }

  const supabase = createAdminClient();

  const { data: previousSetting, error: previousError } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "announcement")
    .maybeSingle();

  if (previousError) {
    console.error("Previous announcement lookup failed:", previousError.message);
    throw new Error("Could not check the previous announcement.");
  }

  const previousValue = (previousSetting?.value || {}) as {
    enabled?: boolean;
    message?: string;
  };

  const isNewAnnouncement =
    enabled &&
    (!previousValue.enabled || previousValue.message?.trim() !== message);

  const result = await saveSetting("announcement", {
    enabled,
    message,
  });

  if (!isNewAnnouncement) {
    revalidatePath("/dashboard/notifications");
    return result;
  }

  const { error: archiveError } = await supabase
    .from("global_announcements")
    .insert({ message });

  if (archiveError) {
    console.error("Global announcement archive failed:", archiveError.message);

    return {
      success: true,
      message: `Announcement is active, but its permanent archive could not be saved: ${archiveError.message}`,
    };
  }

  const notificationResult = await notifyExistingUsers(
    "New Community Announcement",
    message
  );

  revalidatePath("/dashboard/notifications");

  return {
    success: true,
    message: notificationResult.success
      ? `Announcement saved and sent to ${notificationResult.count} existing users.`
      : `Announcement archived, but notifications failed: ${notificationResult.error}`,
  };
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
