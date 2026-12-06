import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  Bell,
  CheckCircle,
  Info,
  Megaphone,
  CheckCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

type PersonalNotification = {
  id: string;
  title: string | null;
  message: string | null;
  is_read: boolean;
  created_at: string;
};

type GlobalAnnouncement = {
  id: string;
  message: string;
  created_at: string;
};

export default async function NotificationsPage() {
  const supabase = await createClient();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    redirect("/login");
  }

  async function markAsRead(formData: FormData) {
    "use server";

    const notificationId = String(
      formData.get("notification_id") ?? ""
    );

    if (!notificationId) return;

    const db = await createClient();
    const { data: { user } } = await db.auth.getUser();

    if (!user) redirect("/login");

    const { error } = await db
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Mark notification read error:", error.message);
      return;
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/notifications");
  }

  async function markAllAsRead() {
    "use server";

    const db = await createClient();
    const { data: { user } } = await db.auth.getUser();

    if (!user) redirect("/login");

    const { error } = await db
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

    if (error) {
      console.error("Mark all notifications read error:", error.message);
      return;
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/notifications");
  }

  const [personalResult, announcementResult] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, title, message, is_read, created_at")
      .eq("user_id", authData.user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("global_announcements")
      .select("id, message, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const notifications =
    (personalResult.data || []) as PersonalNotification[];

  const announcements =
    (announcementResult.data || []) as GlobalAnnouncement[];

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const items = [
    ...notifications.map((item) => ({
      id: item.id,
      title: item.title || "New Notification",
      message: item.message || "You have a new update.",
      created_at: item.created_at,
      is_read: item.is_read,
      type: "personal" as const,
    })),

    ...announcements.map((item) => ({
      id: item.id,
      title: "Community Announcement",
      message: item.message,
      created_at: item.created_at,
      is_read: true,
      type: "announcement" as const,
    })),
  ].sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );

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

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black">
              My <span className="text-cyan-400">Notifications</span>
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Stay updated with your account activity and community announcements.
            </p>
          </div>

          <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-300">
            <Bell size={24} />
          </div>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-sm text-gray-400">
              Unread Notifications
            </p>
            <p className="mt-1 text-2xl font-bold text-cyan-300">
              {unreadCount}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-sm text-gray-400">
              Community Announcements
            </p>
            <p className="mt-1 text-2xl font-bold text-purple-300">
              {announcements.length}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <form action={markAllAsRead} className="mb-5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-cyan-600"
            >
              <CheckCheck size={17} />
              Mark All as Read
            </button>
          </form>
        )}

        {personalResult.error && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            <h2 className="font-bold">
              Could Not Load Personal Notifications
            </h2>
            <p className="mt-2 break-words text-sm">
              {personalResult.error.message}
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Error Code: {personalResult.error.code || "Not provided"}
            </p>
          </div>
        )}

        {announcementResult.error && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            <h2 className="font-bold">
              Could Not Load Community Announcements
            </h2>
            <p className="mt-2 break-words text-sm">
              {announcementResult.error.message}
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Error Code: {announcementResult.error.code || "Not provided"}
            </p>
          </div>
        )}

        {!items.length ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">
            <Bell className="mx-auto mb-4 text-gray-500" size={42} />
            <h2 className="text-xl font-bold">
              No Notifications Yet
            </h2>
            <p className="mt-2 text-gray-400">
              Your updates and community announcements will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <article
                key={`${item.type}-${item.id}`}
                className={`flex gap-4 rounded-2xl border p-5 ${
                  item.type === "announcement"
                    ? "border-purple-400/20 bg-purple-400/[0.05]"
                    : item.is_read
                      ? "border-white/10 bg-white/[0.03]"
                      : "border-cyan-400/20 bg-cyan-400/[0.05]"
                }`}
              >
                <div
                  className={`mt-1 ${
                    item.type === "announcement"
                      ? "text-purple-300"
                      : "text-cyan-300"
                  }`}
                >
                  {item.type === "announcement" ? (
                    <Megaphone size={21} />
                  ) : item.is_read ? (
                    <CheckCircle size={21} />
                  ) : (
                    <Info size={21} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-bold">
                      {item.title}
                    </h2>

                    {item.type === "announcement" ? (
                      <span className="rounded-full bg-purple-400/10 px-3 py-1 text-xs text-purple-300">
                        Announcement
                      </span>
                    ) : !item.is_read ? (
                      <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                        New
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-gray-400">
                        Read
                      </span>
                    )}
                  </div>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-400">
                    {item.message}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-gray-500">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : ""}
                    </p>

                    {item.type === "personal" && !item.is_read && (
                      <form action={markAsRead}>
                        <input
                          type="hidden"
                          name="notification_id"
                          value={item.id}
                        />
                        <button
                          type="submit"
                          className="rounded-lg border border-cyan-400/30 px-3 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-400/10"
                        >
                          Mark as Read
                        </button>
                      </form>
                    )}
                  </div>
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
