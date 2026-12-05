
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Crown,
  UserCircle,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import UserActions from "./user-actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "User Management | NexGen Community",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  const supabase = createAdminClient();

  const [profilesResult, rolesResult, suspensionsResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url, bio, created_at")
        .order("created_at", { ascending: false })
        .limit(100),

      supabase
        .from("user_roles")
        .select("user_id, role"),

      supabase
        .from("user_suspensions")
        .select("user_id, reason, expires_at, is_active, created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
    ]);

  const profiles = profilesResult.data ?? [];
  const roles = rolesResult.data ?? [];
  const suspensions = suspensionsResult.data ?? [];

  const errors = [
    profilesResult.error
      ? `Profiles Error: ${profilesResult.error.message}`
      : null,
    rolesResult.error
      ? `Roles Error: ${rolesResult.error.message}`
      : null,
    suspensionsResult.error
      ? `Suspensions Error: ${suspensionsResult.error.message}`
      : null,
  ].filter(Boolean) as string[];

  const roleMap: Record<string, string[]> = {};

  roles.forEach((item) => {
    if (!roleMap[item.user_id]) {
      roleMap[item.user_id] = [];
    }

    roleMap[item.user_id].push(item.role);
  });

  const now = Date.now();

  const suspensionMap: Record<
    string,
    { reason: string; expiresAt: string | null }
  > = {};

  suspensions.forEach((item) => {
    const notExpired =
      !item.expires_at ||
      new Date(item.expires_at).getTime() > now;

    if (notExpired && !suspensionMap[item.user_id]) {
      suspensionMap[item.user_id] = {
        reason: item.reason,
        expiresAt: item.expires_at,
      };
    }
  });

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
            View, monitor, suspend and reactivate members.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              Total loaded: {profiles.length}
            </span>

            <span className="rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-purple-300">
              {admin.isSuperAdmin ? "Super Admin View" : "Admin View"}
            </span>

            <span className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-red-300">
              Suspended: {Object.keys(suspensionMap).length}
            </span>
          </div>
        </header>

        {errors.length > 0 && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-5">
            <h2 className="mb-3 font-bold text-red-300">
              Database Query Errors
            </h2>

            {errors.map((message, index) => (
              <p
                key={index}
                className="mb-2 break-words text-sm text-red-200"
              >
                {message}
              </p>
            ))}
          </div>
        )}

        {!profiles.length && errors.length === 0 ? (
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
          <section>
            <h2 className="mb-4 text-xl font-semibold">
              Registered Members
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              {profiles.map((profile) => {
                const userRoles = roleMap[profile.id] ?? [];
                const isSuperAdmin =
                  userRoles.includes("super_admin");

                const suspension = suspensionMap[profile.id];
                const isBanned = Boolean(suspension);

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

                        <span
                          className={`mt-2 inline-block rounded-full px-3 py-1 text-xs ${
                            isBanned
                              ? "bg-red-500/10 text-red-300"
                              : "bg-green-500/10 text-green-300"
                          }`}
                        >
                          {isBanned ? "Suspended" : "Active"}
                        </span>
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
                        {userRoles.length ? (
                          userRoles.map((role) => (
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

                    {suspension && (
                      <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                        <p className="text-xs font-semibold text-red-300">
                          Suspension Reason
                        </p>

                        <p className="mt-1 break-words text-sm text-gray-300">
                          {suspension.reason}
                        </p>

                        <p className="mt-2 text-xs text-gray-500">
                          {suspension.expiresAt
                            ? `Expires: ${new Date(suspension.expiresAt).toLocaleString("en-PK")}`
                            : "Permanent suspension"}
                        </p>
                      </div>
                    )}

                    <div className="mt-5 border-t border-white/10 pt-4">
                      <UserActions
                        userId={profile.id}
                        isBanned={isBanned}
                        isSuperAdmin={isSuperAdmin}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
