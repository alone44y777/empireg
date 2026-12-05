import Link from "next/link";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Crown,
  UserCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata = {
  title: "User Management | NexGen Community",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, full_name, username, avatar_url, bio, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  let roleMap: Record<string, string[]> = {};

  if (admin.isSuperAdmin) {
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id, role");

    roleMap = (roles ?? []).reduce(
      (result, item) => {
        if (!result[item.user_id]) {
          result[item.user_id] = [];
        }

        result[item.user_id].push(item.role);
        return result;
      },
      {} as Record<string, string[]>
    );
  }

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
            <Users size={28} />
          </div>

          <h1 className="text-3xl font-bold">
            User Management
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            View and monitor NexGen Community members.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              Total loaded: {profiles?.length ?? 0}
            </span>

            <span className="rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-purple-300">
              {admin.isSuperAdmin ? "Super Admin View" : "Admin View"}
            </span>
          </div>
        </header>

        <section>
          <h2 className="mb-4 text-xl font-semibold">
            Registered Members
          </h2>

          {error ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
              Unable to load members. Please check profiles table permissions.
            </div>
          ) : !profiles?.length ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">
              <UserCircle
                size={40}
                className="mx-auto mb-3 text-gray-500"
              />
              <p className="text-gray-400">
                No registered members found.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {profiles.map((profile) => {
                const roles = roleMap[profile.id] ?? [];

                return (
                  <article
                    key={profile.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="flex items-start gap-4">
                      {profile.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt=""
                          loading="lazy"
                          className="h-14 w-14 rounded-xl border border-white/10 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-500/10 text-purple-300">
                          <UserCircle size={30} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words font-semibold">
                          {profile.full_name || "Unnamed Member"}
                        </h3>

                        <p className="mt-1 break-all text-sm text-gray-400">
                          @{profile.username || "no-username"}
                        </p>
                      </div>
                    </div>

                    {profile.bio && (
                      <p className="mt-4 break-words text-sm text-gray-400">
                        {profile.bio}
                      </p>
                    )}

                    <div className="mt-4 border-t border-white/10 pt-4">
                      <p className="text-xs text-gray-500">
                        Joined
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {new Date(profile.created_at).toLocaleDateString(
                          "en-PK",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>

                    {admin.isSuperAdmin && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {roles.length ? (
                          roles.map((role) => (
                            <span
                              key={role}
                              className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs text-amber-300"
                            >
                              {role === "super_admin" ? (
                                <Crown size={13} />
                              ) : (
                                <ShieldCheck size={13} />
                              )}
                              {role}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-500">
                            No role information available
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
    }
