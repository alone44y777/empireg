
import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import VerificationActions from "./verification-actions";

export const dynamic = "force-dynamic";

type VerificationRequest = {
  id: string;
  user_id: string;
  listing_id: string | null;
  request_type: string;
  details: string | null;
  status: string | null;
  rejection_reason: string | null;
  created_at: string;
};

export default async function AdminVerificationPage() {
  await requireAdmin();

  const supabase = createAdminClient();

  const { data: requests, error } = await supabase
    .from("verification_requests")
    .select(
      "id, user_id, listing_id, request_type, details, status, rejection_reason, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Verification requests load failed:", error.message);
  }

  const requestList = (requests || []) as VerificationRequest[];

  const userIds = [...new Set(requestList.map((item) => item.user_id))];

  const listingIds = [
    ...new Set(
      requestList
        .map((item) => item.listing_id)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const { data: profiles } = userIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, username")
        .in("id", userIds)
    : { data: [] };

  const { data: listings } = listingIds.length
    ? await supabase
        .from("listings")
        .select("id, title, url")
        .in("id", listingIds)
    : { data: [] };

  const profileMap = new Map(
    (profiles || []).map((profile) => [profile.id, profile])
  );

  const listingMap = new Map(
    (listings || []).map((listing) => [listing.id, listing])
  );

  const pendingCount = requestList.filter(
    (request) => request.status === "pending"
  ).length;

  return (
    <main className="min-h-screen bg-[#080812] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/admin"
          className="text-sm text-purple-300 hover:text-purple-200"
        >
          ← Back to Admin Panel
        </Link>

        <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-blue-400" size={30} />
              <h1 className="text-2xl font-bold sm:text-3xl">
                Verification Management
              </h1>
            </div>
            <p className="mt-2 text-sm text-gray-400">
              Review and manage community verification applications.
            </p>
          </div>

          <div className="rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-3">
            <p className="text-xs text-gray-400">Pending requests</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {!requestList.length ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
              <ShieldCheck size={38} className="mx-auto text-gray-500" />
              <h2 className="mt-4 font-semibold">
                No verification requests
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                New applications will appear here.
              </p>
            </div>
          ) : (
            requestList.map((request) => {
              const profile = profileMap.get(request.user_id);
              const listing = request.listing_id
                ? listingMap.get(request.listing_id)
                : null;

              const status = request.status || "pending";

              return (
                <article
                  key={request.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-semibold">
                      {listing?.title || "Listing unavailable"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs capitalize ${
                        status === "pending"
                          ? "bg-amber-500/10 text-amber-300"
                          : status === "approved"
                            ? "bg-green-500/10 text-green-300"
                            : "bg-red-500/10 text-red-300"
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <p className="text-gray-400">
                      Applicant:{" "}
                      <span className="text-white">
                        {profile?.full_name ||
                          profile?.username ||
                          "Unknown user"}
                      </span>
                    </p>

                    <p className="break-all text-gray-400">
                      Request type:{" "}
                      <span className="text-white">
                        {request.request_type}
                      </span>
                    </p>

                    <p className="break-all text-gray-400">
                      User ID: {request.user_id}
                    </p>

                    <p className="text-gray-400">
                      Submitted:{" "}
                      {new Date(request.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {listing?.url && (
                    <a
                      href={listing.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block break-all text-sm text-blue-300 hover:underline"
                    >
                      Open listing
                    </a>
                  )}

                  <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Applicant details
                    </p>
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
                      {request.details || "No details provided."}
                    </p>
                  </div>

                  {request.rejection_reason && (
                    <p className="mt-3 text-sm text-red-300">
                      Rejection reason: {request.rejection_reason}
                    </p>
                  )}

                  {status === "pending" ? (
                    <>
                      <div className="mt-5 flex items-center gap-2 text-xs text-amber-300">
                        <Clock size={15} />
                        Waiting for admin review
                      </div>

                      <VerificationActions requestId={request.id} />
                    </>
                  ) : status === "approved" ? (
                    <div className="mt-5 flex items-center gap-2 text-xs text-green-300">
                      <CheckCircle2 size={15} />
                      Approved and verified
                    </div>
                  ) : (
                    <div className="mt-5 flex items-center gap-2 text-xs text-red-300">
                      <XCircle size={15} />
                      Rejected
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
