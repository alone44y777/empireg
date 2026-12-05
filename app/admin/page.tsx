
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
} from "lucide-react";

import { requireAdmin } from "@/lib/auth/admin";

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
    description: "Review, approve and reject community submissions.",
    icon: ClipboardList,
    href: "/admin/listings",
  },
  {
    title: "Verification Management",
    description: "Review verification requests and award verified badges.",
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
    description: "Manage website identity, announcements and maintenance.",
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
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-white"
          >
            ← Back to Website
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-300">
            <ShieldCheck size={17} />
            Authorized Admin
          </div>
        </header>

        <section className="mb-9 rounded-3xl border border-white/10 bg-gradient-to-br from-purple-950/60 to-[#101525] p-6 sm:p-9">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300">
            <Crown size={30} />
          </div>

          <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-purple-300">
            NEXGEN COMMUNITY
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Admin Control Center
          </h1>

          <p className="mt-3 break-all text-sm text-gray-400">
            Signed in as {admin.user.email}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Role: {admin.roles.join(", ")}
          </p>

          {admin.isSuperAdmin && (
            <p className="mt-5 inline-flex items-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs text-amber-300">
              <Crown size={15} />
              Super Admin Access
            </p>
          )}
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
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-purple-400/40 hover:bg-purple-500/[0.07]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-300">
                    <Icon size={22} />
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-gray-500 transition-transform group-hover:translate-x-1 group-hover:text-purple-300"
                  />
                </div>

                <h3 className="font-semibold">{section.title}</h3>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  {section.description}
                </p>
              </Link>
            );
          })}
        </div>

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
