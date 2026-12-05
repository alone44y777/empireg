
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  Plus, ArrowLeft, ExternalLink, Link as LinkIcon,
  BadgeCheck, Clock3, ShieldAlert
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyListingsPage() {
  const supabase = await createClient();

  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    redirect("/login");
  }

  const { data: listings, error } = await supabase
    .from("listings")
    .select("*")
    .eq("user_id", authData.user.id)
    .order("created_at", { ascending: false });

  const { data: requests } = await supabase
    .from("verification_requests")
    .select("listing_id, status")
    .eq("user_id", authData.user.id)
    .order("created_at", { ascending: false });

  const requestStatus = new Map<string, string>();

  for (const request of requests ?? []) {
    if (request.listing_id && !requestStatus.has(request.listing_id)) {
      requestStatus.set(request.listing_id, request.status || "pending");
    }
  }

  function statusStyle(status: string) {
    if (status === "approved") {
      return "bg-green-500/10 text-green-400 border-green-500/20";
    }

    if (status === "rejected") {
      return "bg-red-500/10 text-red-400 border-red-500/20";
    }

    return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  }

  function verificationInfo(isVerified: boolean, request?: string) {
    if (isVerified) {
      return {
        label: "Verified",
        style: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        icon: BadgeCheck,
      };
    }

    if (request === "pending") {
      return {
        label: "Verification Pending",
        style: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
        icon: Clock3,
      };
    }

    if (request === "rejected") {
      return {
        label: "Verification Rejected",
        style: "bg-red-500/10 text-red-400 border-red-500/20",
        icon: ShieldAlert,
      };
    }

    return {
      label: "Not Verified",
      style: "bg-white/5 text-gray-400 border-white/10",
      icon: ShieldAlert,
    };
  }

  return (
    <main className="min-h-screen bg-[#080b14] px-5 py-8 text-white">
      <div className="mx-auto max-w-5xl">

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
              My <span className="text-cyan-400">Listings</span>
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Manage your submitted links and verification status.
            </p>
          </div>

          <Link
            href="/dashboard/listings/new"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-bold text-black hover:bg-cyan-300"
          >
            <Plus size={18} />
            Add New
          </Link>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            Could not load your listings. Please try again later.
          </div>
        ) : !listings || listings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">
            <LinkIcon className="mx-auto mb-4 text-gray-500" size={40} />
            <h2 className="text-xl font-bold">No Listings Yet</h2>
            <p className="mt-2 text-gray-400">
              You have not submitted any links yet.
            </p>
            <Link
              href="/dashboard/listings/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-bold text-black"
            >
              <Plus size={18} />
              Submit Your First Listing
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {listings.map((item) => {
              const verification = verificationInfo(
                item.is_verified === true,
                requestStatus.get(item.id)
              );
              const VerificationIcon = verification.icon;

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold">
                      {item.title || "Untitled Listing"}
                    </h2>

                    <p className="mt-1 break-all text-sm text-gray-400">
                      {item.url}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase ${statusStyle(item.status)}`}
                      >
                        {item.status || "pending"}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${verification.style}`}
                      >
                        <VerificationIcon size={14} />
                        {verification.label}
                      </span>
                    </div>

                    {!item.is_verified && requestStatus.get(item.id) !== "pending" && (
                      <Link
                        href={`/dashboard/verification/new?listing=${item.id}`}
                        className="mt-3 inline-flex text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                      >
                        Request Verification →
                      </Link>
                    )}
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:border-cyan-400 hover:text-cyan-300"
                  >
                    View Link
                    <ExternalLink size={15} />
                  </a>
                </article>
              );
            })}
          </div>
        )}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-gray-500">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
