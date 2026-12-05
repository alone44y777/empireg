
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";

import { approveListing, rejectListing } from "./actions";

type Props = {
  listingId: string;
};

export default function ListingActions({ listingId }: Props) {
  const router = useRouter();

  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleApprove() {
    if (!window.confirm("Approve this listing?")) return;

    const formData = new FormData();
    formData.set("listing_id", listingId);

    startTransition(async () => {
      try {
        const result = await approveListing(formData);
        setMessage(result.message);
        router.refresh();
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Approval failed."
        );
      }
    });
  }

  function handleReject() {
    if (reason.trim().length < 3) {
      setMessage("Please enter a rejection reason.");
      return;
    }

    if (!window.confirm("Reject this listing?")) return;

    const formData = new FormData();
    formData.set("listing_id", listingId);
    formData.set("reason", reason);

    startTransition(async () => {
      try {
        const result = await rejectListing(formData);
        setMessage(result.message);
        router.refresh();
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Rejection failed."
        );
      }
    });
  }

  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <label className="mb-2 block text-xs text-gray-400">
        Rejection reason
      </label>

      <textarea
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="Explain why this listing is rejected..."
        className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white outline-none focus:border-purple-400"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleApprove}
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-50"
        >
          <CheckCircle size={16} />
          {isPending ? "Please wait..." : "Approve"}
        </button>

        <button
          type="button"
          onClick={handleReject}
          disabled={isPending || reason.trim().length < 3}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
        >
          <XCircle size={16} />
          {isPending ? "Please wait..." : "Reject"}
        </button>
      </div>

      {message && (
        <p role="status" className="mt-3 break-words text-sm text-gray-300">
          {message}
        </p>
      )}
    </div>
  );
}
