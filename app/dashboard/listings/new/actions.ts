
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type ListingInput = {
  title: string;
  url: string;
  description: string;
  categoryId: string;
  thumbnail: string;
};

export async function submitListing(input: ListingInput) {
  const title = String(input.title ?? "").trim();
  const url = String(input.url ?? "").trim();
  const description = String(input.description ?? "").trim();
  const categoryId = String(input.categoryId ?? "").trim();
  const thumbnail = String(input.thumbnail ?? "").trim();

  if (!title || !url || !categoryId) {
    return {
      success: false,
      message: "Please fill all required fields.",
    };
  }

  if (title.length > 100 || description.length > 1000) {
    return {
      success: false,
      message: "Some fields exceed the allowed length.",
    };
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(url);
  } catch {
    return {
      success: false,
      message: "Please enter a valid URL.",
    };
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return {
      success: false,
      message: "Only HTTP and HTTPS links are allowed.",
    };
  }

  if (thumbnail) {
    try {
      const imageUrl = new URL(thumbnail);

      if (!["http:", "https:"].includes(imageUrl.protocol)) {
        return {
          success: false,
          message: "Invalid thumbnail URL.",
        };
      }
    } catch {
      return {
        success: false,
        message: "Invalid thumbnail URL.",
      };
    }
  }

  const supabase = await createClient();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  const { data: category, error: categoryError } =
    await supabase
      .from("categories")
      .select("id")
      .eq("id", categoryId)
      .eq("is_active", true)
      .maybeSingle();

  if (categoryError || !category) {
    return {
      success: false,
      message: "Please select a valid active category.",
    };
  }

  const { data: listing, error: listingError } =
    await supabase
      .from("listings")
      .insert({
        user_id: authData.user.id,
        title,
        url: parsedUrl.toString(),
        description,
        category_id: categoryId,
        image_url: thumbnail || null,
        status: "pending",
      })
      .select("id")
      .single();

  if (listingError || !listing) {
    console.error("Listing submission error:", listingError);

    return {
      success: false,
      message: "Listing submission failed: " +
        (listingError?.message || "Unknown database error"),
    };
  }

  try {
    const adminClient = createAdminClient();

    const { error: notificationError } =
      await adminClient
        .from("notifications")
        .insert({
          user_id: authData.user.id,
          title: "Listing Submitted",
          message:
            `"${title}" has been submitted successfully and is waiting for admin review.`,
          is_read: false,
        });

    if (notificationError) {
      console.error(
        "Listing notification error:",
        notificationError
      );

      return {
        success: true,
        message:
          "Listing submitted. Notification error: " +
          notificationError.message,
      };
    }
  } catch (error) {
    console.error("Listing notification error:", error);

    return {
      success: true,
      message:
        "Listing submitted. Server error: " +
        (error instanceof Error
          ? error.message
          : "Unknown error"),
    };
  }

  return {
    success: true,
    message: "Your listing has been submitted for review!",
  };
}
