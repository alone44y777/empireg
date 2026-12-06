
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
      return false;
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
        console.error(
          "Notification batch failed:",
          notificationError.message
        );
        return false;
      }
    }

    revalidatePath("/dashboard/notifications");
    return true;
  } catch (error) {
    console.error("Notification system error:", error);
    return false;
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

  // General settings notification
  if (key === "general" && hasChanged) {
    const siteName = String(value.site_name || "NexGen Community");

    const sent = await notifyExistingUsers(
      "Website Settings Updated",
      `Website information has been updated. Current website name: ${siteName}.`
    );

    if (!sent) {
      notificationMessage = " User notifications could not be sent.";
    }
  }

  // Maintenance mode notification
  if (key === "maintenance" && hasChanged) {
    const enabled = value.enabled === true;

    const message = String(value.message || "").trim();

    const sent = await notifyExistingUsers(
      enabled ? "Maintenance Mode Enabled" : "Maintenance Mode Updated",
      enabled
        ? message || "Website maintenance mode has been enabled."
        : "Website maintenance settings have been updated. The website maintenance mode is currently disabled."
    );

    if (!sent) {
      notificationMessage = " User notifications could not be sent.";
    }
  }

  revalidatePath("/admin/settings");
  revalidatePath("/admin/logs");
  revalidatePath("/");

  return {
    success: true,
    message: (
      logError
        ? "Settings saved, but activity log could not be saved."
        : "Settings saved successfully."
    ) + notificationMessage,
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
    console.error(
      "Previous announcement lookup failed:",
      previousError.message
    );
    throw new Error("Could not check the previous announcement.");
  }

  const previousValue = (previousSetting?.value || {}) as {
    enabled?: boolean;
    message?: string;
  };

  const isNewAnnouncement =
    enabled &&
    (
      !previousValue.enabled ||
      previousValue.message?.trim() !== message
    );

  const result = await saveSetting("announcement", {
    enabled,
    message,
  });

  if (!isNewAnnouncement) {
    revalidatePath("/dashboard/notifications");
    return result;
  }

  // Save permanent global announcement archive.
  const { error: archiveError } = await supabase
    .from("global_announcements")
    .insert({
      message,
    });

  if (archiveError) {
    console.error(
      "Global announcement archive failed:",
      archiveError.message
    );

    revalidatePath("/dashboard/notifications");

    return {
      success: true,
      message:
        "Announcement is active, but its permanent archive could not be saved.",
    };
  }

  // Get existing users.
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id");

  if (profilesError) {
    console.error(
      "Announcement recipients lookup failed:",
      profilesError.message
    );

    revalidatePath("/dashboard/notifications");

    return {
      success: true,
      message:
        "Announcement archived, but user notifications could not be sent.",
    };
  }

  const userIds = [
    ...new Set(
      (profiles || [])
        .map((profile) => profile.id)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    ),
  ];

  let notificationFailed = false;

  for (let index = 0; index < userIds.length; index += 500) {
    const batch = userIds.slice(index, index + 500);

    const { error: notificationError } = await supabase
      .from("notifications")
      .insert(
        batch.map((userId) => ({
          user_id: userId,
          title: "New Community Announcement",
          message,
          is_read: false,
        }))
      );

    if (notificationError) {
      notificationFailed = true;

      console.error(
        "Announcement notification batch failed:",
        notificationError.message
      );
    }
  }

  revalidatePath("/dashboard/notifications");

  return {
    success: true,
    message: notificationFailed
      ? "Announcement archived, but some user notifications could not be sent."
      : `Announcement saved and sent to ${userIds.length} existing users.`,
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
