
import { Megaphone } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";

type AnnouncementSettings = {
  enabled?: boolean;
  message?: string;
};

export default async function AnnouncementBanner() {
  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "announcement")
      .maybeSingle();

    if (error || !data) return null;

    const settings = data.value as AnnouncementSettings;

    if (!settings.enabled || !settings.message?.trim()) {
      return null;
    }

    return (
      <div
        role="status"
        className="border-b border-purple-400/20 bg-purple-500/10 px-4 py-3 text-center text-sm text-purple-100"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2">
          <Megaphone size={17} className="shrink-0 text-purple-300" />
          <p className="break-words">{settings.message}</p>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
