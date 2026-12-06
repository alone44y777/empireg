
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    listing?: string;
    error?: string;
  }>;
};

function isValidUUID(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export default async function NewVerificationPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const listingId = params.listing || "";

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  if (!isValidUUID(listingId)) {
    return (
      <main className="min-h-screen bg-[#080812] px-4 py-12 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 p-6">
          <h1 className="text-xl font-bold">Invalid Listing</h1>
          <p className="mt-3 text-sm text-gray-400">
            Please select a valid listing from your verification center.
          </p>
          <Link
            href="/dashboard/verification"
            className="mt-5 inline-block text-purple-300"
          >
            Back to Verification Center
          </Link>
        </div>
      </main>
    );
  }

  const adminClient = createAdminClient();

  const { data: listing, error: listingError } = await adminClient
    .from("listings")
    .select("id, title, status, is_verified")
    .eq("id", listingId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (listingError || !listing) {
    redirect("/dashboard/verification");
  }

  if (listing.is_verified) {
    redirect("/dashboard/verification");
  }

  if (listing.status !== "approved") {
    redirect("/dashboard/verification?error=listing");
  }

  const { data: pendingRequest, error: pendingError } =
    await adminClient
      .from("verification_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("listing_id", listingId)
      .eq("status", "pending")
      .limit(1)
      .maybeSingle();

  if (pendingError) {
    console.error("Pending request check failed:", pendingError.message);
    redirect("/dashboard/verification?error=submit");
  }

  if (pendingRequest) {
    redirect("/dashboard/verification");
  }

  async function submitVerification(formData: FormData) {
    "use server";

    const serverSupabase = await createClient();

    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    if (!user) redirect("/login");

    const submittedListingId = String(
      formData.get("listing_id") || ""
    );

    const details = String(formData.get("details") || "").trim();

    if (
      !isValidUUID(submittedListingId) ||
      submittedListingId !== listingId
    ) {
      redirect("/dashboard/verification?error=invalid");
    }

    if (details.length < 20 || details.length > 1000) {
      redirect(
        `/dashboard/verification/new?listing=${submittedListingId}&error=details`
      );
    }

    const db = createAdminClient();

    const { data: ownedListing, error: ownedListingError } = await db
      .from("listings")
      .select("id, title, status, is_verified")
      .eq("id", submittedListingId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (
      ownedListingError ||
      !ownedListing ||
      ownedListing.status !== "approved" ||
      ownedListing.is_verified
    ) {
      redirect("/dashboard/verification?error=listing");
    }

    const { data: existing, error: checkError } = await db
      .from("verification_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("listing_id", submittedListingId)
      .eq("status", "pending")
      .limit(1)
      .maybeSingle();

    if (checkError) {
      console.error(
        "Verification duplicate check failed:",
        checkError.message
      );

      redirect(
        `/dashboard/verification/new?listing=${submittedListingId}&error=submit`
      );
    }

    if (existing) {
      redirect("/dashboard/verification");
    }

    const { error: insertError } = await db
      .from("verification_requests")
      .insert({
        user_id: user.id,
        listing_id: submittedListingId,
        request_type: "listing_verification",
        details,
        status: "pending",
      });

    if (insertError) {
      console.error(
        "Verification submission failed:",
        insertError.message
      );

      if (insertError.code === "23505") {
        redirect("/dashboard/verification");
      }

      redirect(
        `/dashboard/verification/new?listing=${submittedListingId}&error=submit`
      );
    }

    // Notify the user after successful request submission.
    try {
      const { error: notificationError } = await db
        .from("notifications")
        .insert({
          user_id: user.id,
          title: "Verification Request Submitted",
          message: `Your verification request for "${ownedListing.title || "your listing"}" has been submitted and is waiting for admin review.`,
          is_read: false,
        });

      if (notificationError) {
        console.error(
          "Verification notification failed:",
          notificationError.message
        );
      }
    } catch (notificationError) {
      console.error("Verification notification failed:", notificationError);
    }

    redirect("/dashboard/verification?submitted=1");
  }

  const errorMessages: Record<string, string> = {
    details: "Details must be between 20 and 1000 characters.",
    submit: "Request could not be submitted. Please try again.",
    invalid: "Invalid listing. Please select your own listing.",
    listing: "Only approved and unverified listings can request a badge.",
  };

  return (
    <main className="min-h-screen bg-[#080812] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/dashboard/verification"
          className="inline-flex items-center gap-2 text-sm text-purple-300"
        >
          <ArrowLeft size={16} />
          Back to Verification Center
        </Link>

        <div className="mt-7 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15">
            <ShieldCheck size={30} className="text-blue-400" />
          </div>

          <h1 className="text-2xl font-bold">
            Apply for Verified Badge
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-400">
            Provide accurate information so our team can review your
            ownership and the authenticity of your listing.
          </p>

          <div className="mt-6 rounded-xl border border-white/10 bg-black/20 p-4">
            <p className="text-xs text-gray-500">Selected listing</p>
            <p className="mt-1 font-semibold">{listing.title}</p>
            <p className="mt-2 text-xs capitalize text-gray-400">
              Status: {listing.status}
            </p>
          </div>

          {params.error && (
            <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              {errorMessages[params.error] || "Something went wrong."}
            </p>
          )}

          <form action={submitVerification} className="mt-7 space-y-5">
            <input
              type="hidden"
              name="listing_id"
              value={listing.id}
            />

            <div>
              <label
                htmlFor="details"
                className="mb-2 block text-sm font-medium"
              >
                Why should this listing be verified?
              </label>

              <textarea
                id="details"
                name="details"
                required
                minLength={20}
                maxLength={1000}
                rows={7}
                placeholder="Explain who owns this community, how users can verify its authenticity, and provide relevant public evidence or official links..."
                className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-sm text-white outline-none transition focus:border-purple-400"
              />

              <p className="mt-2 text-xs text-gray-500">
                20–1000 characters. Do not include passwords or private information.
              </p>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-purple-500"
            >
              Submit Verification Request
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
