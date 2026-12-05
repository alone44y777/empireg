
import Link from "next/link";
import { ArrowLeft, Activity, ShieldCheck } from "lucide-react";

import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = {
  title: "Activity Logs | NexGen Community",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLogsPage() {
  const admin = await requireAdmin();

  if (!admin.isSuperAdmin) {
    return (
      <main className="min-h-screen bg-[#080b14] p-6 text-white">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
          <h1 className="text-xl font-bold text-red-300">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Only Super Admin can view activity logs.
          </p>
          <Link href="/admin" className="mt-5 inline-block text-purple-300">
            Back to Admin
          </Link>
        </div>
      </main>
    );
  }

  const supabase = createAdminClient();

  const { data: logs, error } = await supabase
    .from("admin_logs")
    .select("id, admin_id, action, target_type, target_id, details, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const adminIds = [
    ...new Set((logs ?? []).map((log) => log.admin_id).filter(Boolean)),
  ];

  const { data: profiles } = adminIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, username")
        .in("id", adminIds)
    : { data: [] };

  const profileMap = Object.fromEntries(
    (profiles ?? []).map((profile) => [
      profile.id,
      profile.full_name || profile.username || "Unknown Admin",
    ])
  );

  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/admin"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Admin
        </Link>

        <header className="mb-8 rounded-3xl border border-white/10 bg-gradient-to-br from-purple-950/50 to-[#101525] p-6 sm:p-8">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300">
            <Activity size={28} />
          </div>

          <h1 className="text-3xl font-bold">Activity Logs</h1>

          <p className="mt-2 text-sm text-gray-400">
            Monitor administrative actions and security events.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-sm text-purple-300">
            <ShieldCheck size={16} />
            Super Admin Access
          </div>
        </header>

        {error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
            Unable to load activity logs. Check admin_logs permissions.
          </div>
        ) : !logs?.length ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-gray-400">
            No activity recorded yet.
          </div>
        ) : (
          <section className="space-y-3">
            <div className="mb-4 text-sm text-gray-500">
              Showing latest {logs.length} activities
            </div>

            {logs.map((log) => {
              const details =
                log.details &&
                typeof log.details === "object" &&
                !Array.isArray(log.details)
                  ? log.details as Record<string, unknown>
                  : {};

              return (
                <article
                  key={log.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
                        {log.action}
                      </span>

                      <p className="mt-3 text-sm text-gray-300">
                        Admin:{" "}
                        <span className="font-semibold text-white">
                          {log.admin_id
                            ? profileMap[log.admin_id] || "Unknown Admin"
                            : "System"}
                        </span>
                      </p>

                      <p className="mt-1 break-all text-xs text-gray-500">
                        Target ID: {log.target_id || "Not available"}
                      </p>
                    </div>

                    <time className="text-xs text-gray-500">
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString("en-PK")
                        : "Unknown date"}
                    </time>
                  </div>

                  {details.reason ? (
                    <p className="mt-4 break-words text-sm text-gray-400">
                      Reason: {String(details.reason)}
                    </p>
                  ) : null}

                  {details.duration ? (
                    <p className="mt-2 text-sm text-gray-400">
                      Duration: {String(details.duration)}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </section>
        )}

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
  
