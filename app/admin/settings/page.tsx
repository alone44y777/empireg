
import Link from "next/link";
import {
  ArrowLeft,
  Settings,
  Globe,
  Megaphone,
  Wrench,
  ShieldCheck,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = {
  title: "Website Settings | NexGen Community",
  robots: {
    index: false,
    follow: false,
  },
};

type SettingValue = {
  site_name?: string;
  tagline?: string;
  enabled?: boolean;
  message?: string;
};

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();

  if (!admin.isSuperAdmin) {
    return (
      <main className="min-h-screen bg-[#080b14] px-4 py-12 text-white">
        <div className="mx-auto max-w-xl rounded-3xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <ShieldCheck className="mx-auto mb-4 text-red-400" size={40} />
          <h1 className="text-2xl font-bold">Access Restricted</h1>
          <p className="mt-3 text-sm text-gray-400">
            Only Super Admin can manage website settings.
          </p>
          <Link href="/admin" className="mt-6 inline-block text-purple-300">
            Back to Admin Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const supabase = createAdminClient();

  const { data: settings, error } = await supabase
    .from("site_settings")
    .select("key, value, updated_at")
    .in("key", ["general", "announcement", "maintenance"]);

  const settingMap: Record<string, SettingValue> = {};

  (settings ?? []).forEach((item) => {
    settingMap[item.key] = item.value as SettingValue;
  });

  const general = settingMap.general ?? {};
  const announcement = settingMap.announcement ?? {};
  const maintenance = settingMap.maintenance ?? {};

  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Admin
        </Link>

        <header className="mb-8 rounded-3xl border border-white/10 bg-gradient-to-br from-purple-950/50 to-[#101525] p-6 sm:p-8">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300">
            <Settings size={28} />
          </div>

          <h1 className="text-3xl font-bold">Website Settings</h1>

          <p className="mt-2 text-sm text-gray-400">
            Manage your NexGen Community website configuration.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-xs text-purple-300">
            <ShieldCheck size={15} />
            Super Admin Control
          </div>
        </header>

        {error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
            Could not load website settings. Please check your database.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="mb-4 flex items-center gap-3">
                <Globe className="text-purple-300" size={22} />
                <h2 className="text-lg font-semibold">General Settings</h2>
              </div>

              <p className="text-sm text-gray-400">
                Current website identity
              </p>

              <div className="mt-5 space-y-3">
                <div className="rounded-xl bg-black/20 p-4">
                  <p className="text-xs text-gray-500">Website Name</p>
                  <p className="mt-1 font-semibold">
                    {general.site_name || "NexGen Community"}
                  </p>
                </div>

                <div className="rounded-xl bg-black/20 p-4">
                  <p className="text-xs text-gray-500">Tagline</p>
                  <p className="mt-1 text-sm text-gray-300">
                    {general.tagline || "One Platform. Endless Communities."}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Editing controls will be added in the next step.
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="mb-4 flex items-center gap-3">
                <Megaphone className="text-amber-300" size={22} />
                <h2 className="text-lg font-semibold">Announcement</h2>
              </div>

              <span className={`rounded-full px-3 py-1 text-xs ${
                announcement.enabled
                  ? "bg-green-500/10 text-green-300"
                  : "bg-gray-500/10 text-gray-400"
              }`}>
                {announcement.enabled ? "Enabled" : "Disabled"}
              </span>

              <p className="mt-4 break-words text-sm text-gray-300">
                {announcement.message || "No announcement message set."}
              </p>

              <p className="mt-4 text-xs text-gray-500">
                Announcement editing will be added in the next step.
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:col-span-2">
              <div className="mb-4 flex items-center gap-3">
                <Wrench className="text-red-300" size={22} />
                <h2 className="text-lg font-semibold">Maintenance Mode</h2>
              </div>

              <span className={`rounded-full px-3 py-1 text-xs ${
                maintenance.enabled
                  ? "bg-red-500/10 text-red-300"
                  : "bg-green-500/10 text-green-300"
              }`}>
                {maintenance.enabled ? "Maintenance Enabled" : "Website Online"}
              </span>

              <p className="mt-4 break-words text-sm text-gray-300">
                {maintenance.message || "We will be back soon."}
              </p>

              <p className="mt-4 text-xs text-gray-500">
                Maintenance controls will be added in the next step.
              </p>
            </section>
          </div>
        )}

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
  }
    
