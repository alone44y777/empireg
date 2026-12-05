
import { Wrench, RefreshCw, ShieldCheck } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type MaintenanceSettings = {
  enabled?: boolean;
  message?: string;
};

export default async function MaintenancePage() {
  let message = "We are improving NexGen Community. Please visit again soon.";

  try {
    const supabase = createAdminClient();

    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "maintenance")
      .maybeSingle();

    const settings = data?.value as MaintenanceSettings | undefined;

    if (settings?.message?.trim()) {
      message = settings.message.trim();
    }
  } catch {
    // Keep the default maintenance message.
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#070711] px-5 py-12 text-white">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-purple-400/30 bg-purple-500/10 shadow-lg shadow-purple-500/10">
          <Wrench size={36} className="text-purple-300" />
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-purple-300">
          NexGen Community
        </p>

        <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-5xl">
          We’ll Be Back Soon
        </h1>

        <p className="mx-auto mb-8 max-w-md text-sm leading-7 text-gray-400 sm:text-base">
          {message}
        </p>

        <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-purple-200">
            <RefreshCw size={16} />
            Website Maintenance
          </div>
          <p className="mt-2 text-xs leading-6 text-gray-500">
            Our team is working to improve your experience.
            Thank you for your patience.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
          <ShieldCheck size={15} className="text-purple-300" />
          <span>One Platform. Endless Communities.</span>
        </div>

        <p className="mt-8 text-[10px] tracking-[0.2em] text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </p>
      </div>
    </main>
  );
}
