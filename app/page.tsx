
import { createClient } from "@/lib/supabase/server";
import HomeContent from "./home-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();

  const [{ data, error }, { data: settingsData }] = await Promise.all([
    supabase
      .from("listings")
      .select("id, title, description, url, image_url, is_verified")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(6),

    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "general")
      .maybeSingle(),
  ]);

  const settings = settingsData?.value as {
    site_name?: string;
    tagline?: string;
  } | null;

  const siteName =
    typeof settings?.site_name === "string" &&
    settings.site_name.trim().length > 0
      ? settings.site_name.trim()
      : "NexGen Community";

  const tagline =
    typeof settings?.tagline === "string" &&
    settings.tagline.trim().length > 0
      ? settings.tagline.trim()
      : "One Platform. Endless Communities.";

  const listings = error
    ? []
    : (data ?? []).map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        url: item.url,
        thumbnail_url: item.image_url,
        is_verified: item.is_verified,
      }));

  return (
    <HomeContent
      listings={listings}
      siteName={siteName}
      tagline={tagline}
    />
  );
}
