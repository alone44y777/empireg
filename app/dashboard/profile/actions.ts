
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function updateProfile(formData: FormData) {
  const name = String(formData.get("full_name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const avatar = String(formData.get("avatar_url") ?? "").trim();

  if (name.length > 80) {
    return { success: false, message: "Name must be 80 characters or fewer." };
  }

  if (bio.length > 300) {
    return { success: false, message: "Bio must be 300 characters or fewer." };
  }

  if (avatar.length > 1000) {
    return { success: false, message: "Profile picture URL is too long." };
  }

  if (avatar) {
    try {
      const url = new URL(avatar);

      if (url.protocol !== "https:" && url.protocol !== "http:") {
        return { success: false, message: "Invalid profile picture URL." };
      }
    } catch {
      return { success: false, message: "Invalid profile picture URL." };
    }
  }

  const supabase = await createClient();

  const { data, error: authError } = await supabase.auth.getUser();

  if (authError || !data.user) {
    return { success: false, message: "Please login again." };
  }

  const user = data.user;

  const previousName = user.user_metadata?.full_name || "";
  const previousBio = user.user_metadata?.bio || "";
  const previousAvatar = user.user_metadata?.avatar_url || "";

  const hasChanged =
    previousName !== name ||
    previousBio !== bio ||
    previousAvatar !== avatar;

  if (!hasChanged) {
    return {
      success: true,
      message: "No profile changes were detected.",
    };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    data: {
      full_name: name,
      bio,
      avatar_url: avatar,
    },
  });

  if (updateError) {
    console.error("Profile update failed:", updateError.message);

    return {
      success: false,
      message: updateError.message,
    };
  }

  let notificationWarning = "";

  try {
    const adminClient = createAdminClient();

    const { error: notificationError } = await adminClient
      .from("notifications")
      .insert({
        user_id: user.id,
        title: "Profile Updated",
        message: "Your NexGen Community profile information has been updated.",
        is_read: false,
      });

    if (notificationError) {
      console.error(
        "Profile notification failed:",
        notificationError.message
      );

      notificationWarning =
        " Profile saved, but notification could not be created.";
    }
  } catch (notificationError) {
    console.error("Profile notification error:", notificationError);

    notificationWarning =
      " Profile saved, but notification could not be created.";
  }

  return {
    success: true,
    message: "Profile updated successfully!" + notificationWarning,
  };
}
