
import { createClient } from "@/lib/supabase/server";
import HomeContent from "./home-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("listings")
    .select("id, title, description, url, image_url, is_verified")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(6);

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

  return <HomeContent listings={listings} />;
}
