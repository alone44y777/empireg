
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  Bell,
  CheckCircle,
  Info,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const supabase = await createClient();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    redirect("/login");
  }

  const { data: notifications, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", authData.user.id)
    .order("created_at", { ascending: false });

  const unreadCount =
    notifications?.filter((item) => !item.is_read).length || 0;

  return (
    <main className="min-h-screen bg-[#080b14] px-5 py-8 text-white">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-cyan-300"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black">
              My <span className="text-cyan-400">Notifications</span>
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Stay updated with your account activity.
            </p>
          </div>

          <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-300">
            <Bell size={24} />
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-sm text-gray-400">
            Unread Notifications
          </p>
          <p className="mt-1 text-2xl font-bold text-cyan-300">
            {unreadCount}
          </p>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            <h2 className="font-bold">
              Could Not Load Notifications
            </h2>

            <p className="mt-2 text-sm break-words">
              {error.message}
            </p>

            <p className="mt-2 text-xs text-gray-400">
              Error Code: {error.code || "Not provided"}
            </p>

            {error.details && (
              <p className="mt-2 text-xs text-gray-400 break-words">
                Details: {error.details}
              </p>
            )}

            {error.hint && (
              <p className="mt-2 text-xs text-gray-400 break-words">
                Hint: {error.hint}
              </p>
            )}
          </div>
        ) : !notifications || notifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">
            <Bell
              className="mx-auto mb-4 text-gray-500"
              size={42}
            />
            <h2 className="text-xl font-bold">
              No Notifications Yet
            </h2>
            <p className="mt-2 text-gray-400">
              Your updates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => (
              <article
                key={item.id}
                className={`flex gap-4 rounded-2xl border p-5 ${
                  item.is_read
                    ? "border-white/10 bg-white/[0.03]"
                    : "border-cyan-400/20 bg-cyan-400/[0.05]"
                }`}
              >
                <div className="mt-1 text-cyan-300">
                  {item.is_read ? (
                    <CheckCircle size={21} />
                  ) : (
                    <Info size={21} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-bold">
                      {item.title || "New Notification"}
                    </h2>

                    {!item.is_read && (
                      <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                        New
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-gray-400">
                    {item.message || "You have a new update."}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleString()
                      : ""}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-gray-500">
          POWERED BY EMPIRE TECH ZONE
        </footer>

      </div>
    </main>
  );
}
