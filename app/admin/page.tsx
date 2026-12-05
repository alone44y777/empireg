
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Layers,
  Activity,
  ArrowRight,
  Crown,
  ClipboardList,
  Settings,
  BadgeCheck,
  Globe,
  AlertTriangle,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Panel | NexGen Community",
  robots: {
    index: false,
    follow: false,
  },
};

const adminSections = [
  {
    title: "User Management",
    description: "Manage members, accounts and user access.",
    icon: Users,
    href: "/admin/users",
  },
  {
    title: "Category Management",
    description: "Add, edit, hide and organize categories.",
    icon: Layers,
    href: "/admin/categories",
  },
  {
    title: "Listing Moderation",
    description: "Review, approve and reject submissions.",
    icon: ClipboardList,
    href: "/admin/listings",
  },
  {
    title: "Verification Management",
    description: "Review verification requests and badges.",
    icon: BadgeCheck,
    href: "/admin/verification",
  },
  {
    title: "Activity Logs",
    description: "Review administrative activity records.",
    icon: Activity,
    href: "/admin/logs",
    superAdminOnly: true,
  },
  {
    title: "Website Settings",
    description: "Manage announcements and website settings.",
    icon: Settings,
    href: "/admin/settings",
    superAdminOnly: true,
  },
];

export default async function AdminPage() {
  const admin = await requireAdmin();

  const visibleSections = adminSections.filter(
    (section) => !section.superAdminOnly || admin.isSuperAdmin
  );

  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-cyan-300"
          >
            ← Back to Website
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-300">
            <ShieldCheck size={17} />
            Authorized Admin
          </div>
        </header>

        <section className="mb-8 rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-950/70 to-[#101525] p-6 sm:p-9">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300">
            <Crown size={30} />
          </div>

          <p className="mb-2 text-xs font-bold tracking-[0.25em] text-purple-300">
            NEXGEN COMMUNITY
          </p>

          <h1 className="text-3xl font-black sm:text-4xl">
            Admin Control Center
          </h1>

          <p className="mt-3 break-all text-sm text-gray-400">
            Signed in as: {admin.user.email}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {admin.roles.map((role) => (
              <span
                key={role}
                className="rounded-lg border border-purple-400/20 bg-purple-400/10 px-3 py-2 text-xs font-bold text-purple-300"
              >
                {role.toUpperCase()}
              </span>
            ))}
          </div>

          {admin.isSuperAdmin && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm font-bold text-amber-300">
              <Crown size={18} />
              Super Admin Access Active
            </div>
          )}
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-emerald-400" size={23} />
              <div>
                <p className="text-sm text-gray-400">Access Status</p>
                <p className="font-bold text-emerald-400">Authorized</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center gap-3">
              <Globe className="text-cyan-400" size={23} />
              <div>
                <p className="text-sm text-gray-400">Platform</p>
                <p className="font-bold">NexGen Community</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mb-5">
          <h2 className="text-xl font-bold">Management Sections</h2>
          <p className="mt-1 text-sm text-gray-500">
            Select a section to manage your platform.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleSections.map((section) => {
            const Icon = section.icon;

            return (
              <Link
                key={section.title}
                href={section.href}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-purple-400/40 hover:bg-purple-500/[0.07]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-300">
                    <Icon size={22} />
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-gray-500 transition group-hover:translate-x-1 group-hover:text-purple-300"
                  />
                </div>

                <h3 className="font-bold">{section.title}</h3>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  {section.description}
                </p>
              </Link>
            );
          })}
        </div>

        {!admin.isSuperAdmin && (
          <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-300">
            <AlertTriangle size={20} />
            <p>
              This account has limited admin access. Super Admin controls
              are not available.
            </p>
          </div>
        )}

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
