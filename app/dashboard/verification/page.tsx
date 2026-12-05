
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ShieldCheck, Clock, CheckCircle2, XCircle,
  BadgeCheck, AlertCircle
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ submitted?: string }>;
};

export default async function VerificationPage({ searchParams }: Props) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const params = await searchParams;
  const submitted = params.submitted === "1";

  const { data: listings, error: listingsError } = await supabase
    .from("listings")
    .select("id, title, is_verified, status")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: requests, error } = await supabase
    .from("verification_requests")
    .select("id, listing_id, status, details, rejection_reason, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Verification requests could not be loaded:", error.message);
  }

  if (listingsError) {
    console.error("Listings could not be loaded:", listingsError.message);
  }

  const listingNames = new Map(
    (listings ?? []).map((listing) => [listing.id, listing.title])
  );

  const statusStyle: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-300",
    approved: "bg-green-500/10 text-green-300",
    rejected: "bg-red-500/10 text-red-300",
  };

  return (
    <main className="min-h-screen bg-[#080812] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard"
          className="text-sm text-purple-300 hover:text-purple-200"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-7 rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-500/10 to-blue-500/5 p-6 sm:p-8">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15">
            <ShieldCheck size={30} className="text-blue-400" />
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Verification Center
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-400">
            Apply for a verified badge for your community listing.
            Our team will review your request. Approval is based on
            authenticity, ownership and platform guidelines.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-xs text-gray-300">
            <span className="rounded-full border border-white/10 px-3 py-2">
              Authenticity review
            </span>
            <span className="rounded-full border border-white/10 px-3 py-2">
              Admin approval required
            </span>
          </div>
        </div>

        {submitted && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-green-500/20 bg-green-500/10 p-5 text-green-300">
            <CheckCircle2 size={21} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Request submitted successfully!</p>
              <p className="mt-1 text-sm text-green-200/80">
                Your verification request is now waiting for admin review.
              </p>
            </div>
          </div>
        )}

        {listingsError && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            Could not load your listings. Please refresh and try again.
          </div>
        )}

        <div className="mt-8">
          <h2 className="mb-4 text-lg font-bold">Your Listings</h2>

          {!listingsError && !listings?.length ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
              <p className="text-gray-400">You have no listings yet.</p>
              <Link
                href="/dashboard/listings/new"
                className="mt-4 inline-block rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold"
              >
                Add a Listing
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {(listings ?? []).map((listing) => {
                const existing = (requests ?? []).find(
                  (request) => request.listing_id === listing.id
                );

                return (
                  <div
                    key={listing.id}
                    className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h3 className="font-semibold">{listing.title}</h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Listing status: {listing.status || "pending"}
                      </p>

                      {listing.is_verified && (
                        <span className="mt-2 inline-flex items-center gap-1 text-xs text-blue-400">
                          <BadgeCheck size={14} /> Verified
                        </span>
                      )}

                      {existing && (
                        <p className="mt-2 text-xs text-gray-400">
                          Latest request: {existing.status || "pending"}
                        </p>
                      )}
                    </div>

                    {listing.is_verified ? (
                      <span className="text-xs text-blue-400">
                        Already verified
                      </span>
                    ) : listing.status !== "approved" ? (
                      <span className="text-xs text-gray-400">
                        Listing approval required first
                      </span>
                    ) : existing?.status === "pending" ? (
                      <span className="inline-flex items-center gap-2 text-sm text-amber-300">
                        <Clock size={16} /> Under review
                      </span>
                    ) : (
                      <Link
                        href={`/dashboard/verification/new?listing=${listing.id}`}
                        className="rounded-xl bg-purple-600 px-4 py-3 text-center text-sm font-semibold hover:bg-purple-500"
                      >
                        {existing?.status === "rejected"
                          ? "Apply Again"
                          : "Apply for Badge"}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-10">
          <h2 className="mb-4 text-lg font-bold">Request History</h2>

          {!requests?.length ? (
            <p className="rounded-2xl border border-white/10 p-5 text-sm text-gray-400">
              No verification requests submitted yet.
            </p>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-sm font-semibold">
                        Verification Request
                      </span>
                      {request.listing_id && (
                        <p className="mt-1 text-xs text-gray-400">
                          Listing: {listingNames.get(request.listing_id) || "Listing unavailable"}
                        </p>
                      )}
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs capitalize ${
                        statusStyle[request.status || "pending"] ||
                        "bg-white/10 text-gray-300"
                      }`}
                    >
                      {request.status || "pending"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-gray-400">
                    {request.details || "No additional details."}
                  </p>

                  {request.status === "rejected" &&
                    request.rejection_reason && (
                      <p className="mt-3 text-sm text-red-300">
                        Reason: {request.rejection_reason}
                      </p>
                    )}

                  <p className="mt-3 text-xs text-gray-500">
                    Submitted:{" "}
                    {new Date(request.created_at).toLocaleDateString()}
                  </p>

                  {request.status === "approved" && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-green-300">
                      <CheckCircle2 size={15} /> Request approved
                    </p>
                  )}

                  {request.status === "rejected" && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-red-300">
                      <XCircle size={15} /> Request not approved
                    </p>
                  )}

                  {request.status === "pending" && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-amber-300">
                      <AlertCircle size={15} /> Waiting for admin review
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
