
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  Pin,
  EyeOff,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import ListingActions from "./listing-actions";
import VisibilityControls from "./visibility-controls";
import RemovedListingActions from "./removed-listing-actions";

export const metadata = {
  title: "Listing Moderation | NexGen Community",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminListingsPage() {
  const admin = await requireAdmin();
  const supabase = createAdminClient();

  const { data: listings, error } = await supabase
    .from("listings")
    .select(`
      id,
      user_id,
      category_id,
      title,
      url,
      description,
      image_url,
      tags,
      status,
      rejection_reason,
      is_featured,
      is_pinned,
      views,
      clicks,
      created_at
    `)
    .order("created_at", { ascending: false })
    .limit(100);

  const pending = listings?.filter((item) => item.status === "pending") ?? [];
  const approved = listings?.filter((item) => item.status === "approved") ?? [];
  const rejected = listings?.filter((item) => item.status === "rejected") ?? [];
  const removed = listings?.filter((item) => item.status === "removed") ?? [];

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
            <ClipboardList size={28} />
          </div>

          <h1 className="text-3xl font-bold">Listing Moderation</h1>

          <p className="mt-2 text-sm text-gray-400">
            Review and monitor community submissions.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 px-3 py-2 text-yellow-300">
              Pending: {pending.length}
            </span>

            <span className="rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-green-300">
              Approved: {approved.length}
            </span>

            <span className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-red-300">
              Rejected: {rejected.length}
            </span>

            <span className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-2 text-orange-300">
              Removed: {removed.length}
            </span>
          </div>
        </header>

        {error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
            Unable to load listings. Please check database permissions.
          </div>
        ) : !listings?.length ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center text-gray-400">
            No listings submitted yet.
          </div>
        ) : (
          <div className="space-y-8">

            {/* PENDING LISTINGS */}
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
                <Clock size={20} className="text-yellow-300" />
                Pending Review
              </h2>

              {pending.length === 0 ? (
                <p className="text-sm text-gray-500">No pending listings.</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {pending.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-yellow-500/20 bg-white/[0.03] p-5"
                    >
                      <h3 className="break-words font-semibold">{item.title}</h3>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 block break-all text-sm text-purple-300 hover:underline"
                      >
                        {item.url}
                      </a>

                      <p className="mt-3 text-sm text-gray-400">
                        {item.description || "No description provided."}
                      </p>

                      <p className="mt-3 text-xs text-gray-500">
                        Submitted: {new Date(item.created_at).toLocaleDateString("en-PK")}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-lg bg-yellow-500/10 px-3 py-2 text-xs text-yellow-300">
                          Pending
                        </span>

                        {item.is_featured && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-purple-500/10 px-3 py-2 text-xs text-purple-300">
                            <Star size={13} /> Featured
                          </span>
                        )}

                        {item.is_pinned && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-blue-500/10 px-3 py-2 text-xs text-blue-300">
                            <Pin size={13} /> Pinned
                          </span>
                        )}
                      </div>

                      <ListingActions listingId={item.id} />
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* APPROVED LISTINGS */}
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
                <CheckCircle size={20} className="text-green-300" />
                Approved Listings ({approved.length})
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                {approved.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <h3 className="break-words font-semibold">{item.title}</h3>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block break-all text-sm text-purple-300 hover:underline"
                    >
                      {item.url}
                    </a>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg bg-green-500/10 px-3 py-2 text-green-300">
                        Approved
                      </span>

                      {item.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-purple-500/10 px-3 py-2 text-purple-300">
                          <Star size={13} /> Featured
                        </span>
                      )}

                      {item.is_pinned && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-blue-500/10 px-3 py-2 text-blue-300">
                          <Pin size={13} /> Pinned
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-xs text-gray-500">
                      Views: {item.views ?? 0} · Clicks: {item.clicks ?? 0}
                    </p>

                    <VisibilityControls
                      listingId={item.id}
                      isFeatured={item.is_featured ?? false}
                      isPinned={item.is_pinned ?? false}
                      isSuperAdmin={admin.isSuperAdmin}
                    />
                  </article>
                ))}

                {!approved.length && (
                  <p className="text-sm text-gray-500">No approved listings.</p>
                )}
              </div>
            </section>

            {/* REMOVED LISTINGS */}
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
                <EyeOff size={20} className="text-orange-300" />
                Temporarily Removed ({removed.length})
              </h2>

              {removed.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No temporarily removed listings.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {removed.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-orange-500/20 bg-orange-500/[0.03] p-4"
                    >
                      <h3 className="break-words font-semibold">{item.title}</h3>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block break-all text-sm text-purple-300 hover:underline"
                      >
                        {item.url}
                      </a>

                      <span className="mt-3 inline-block rounded-lg bg-orange-500/10 px-3 py-2 text-xs text-orange-300">
                        Temporarily Removed
                      </span>

                      <p className="mt-3 text-xs text-gray-500">
                        Views: {item.views ?? 0} · Clicks: {item.clicks ?? 0}
                      </p>

                      <RemovedListingActions
                        listingId={item.id}
                        isSuperAdmin={admin.isSuperAdmin}
                      />
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* REJECTED LISTINGS */}
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
                <XCircle size={20} className="text-red-300" />
                Rejected Listings ({rejected.length})
              </h2>

              <div className="space-y-3">
                {rejected.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <h3 className="break-words font-semibold">{item.title}</h3>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block break-all text-sm text-purple-300 hover:underline"
                    >
                      {item.url}
                    </a>

                    <p className="mt-2 text-sm text-red-300">
                      Reason: {item.rejection_reason || "No reason recorded."}
                    </p>
                  </article>
                ))}

                {!rejected.length && (
                  <p className="text-sm text-gray-500">No rejected listings.</p>
                )}
              </div>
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
