
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import {
  approveVerification,
  rejectVerification,
} from "./actions";

type Props = {
  requestId: string;
};

export default function VerificationActions({ requestId }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleApprove() {
    if (
      !window.confirm(
        "Approve this verification request and activate its badge?"
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    startTransition(async () => {
      try {
        const result = await approveVerification(requestId);
        setSuccess(result.message);
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Approval failed."
        );
      }
    });
  }

  function handleReject() {
    const cleanReason = reason.trim();

    setError("");
    setSuccess("");

    if (cleanReason.length < 3 || cleanReason.length > 500) {
      setError("Reason must be 3–500 characters.");
      return;
    }

    startTransition(async () => {
      try {
        const result = await rejectVerification(
          requestId,
          cleanReason
        );

        setSuccess(result.message);
        setReason("");
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Rejection failed."
        );
      }
    });
  }

  return (
    <div className="mt-5 border-t border-white/10 pt-5">
      <label
        htmlFor={`reason-${requestId}`}
        className="mb-2 block text-sm font-medium text-gray-300"
      >
        Rejection reason
      </label>

      <textarea
        id={`reason-${requestId}`}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={500}
        rows={3}
        disabled={isPending}
        placeholder="Explain why this request is not approved..."
        className="w-full rounded-xl border border-white/10 bg-black/30 p-3 text-sm text-white outline-none focus:border-purple-400 disabled:opacity-50"
      />

      <p className="mt-1 text-xs text-gray-500">
        {reason.length}/500 characters
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleApprove}
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 size={17} />
          {isPending ? "Processing..." : "Approve & Verify"}
        </button>

        <button
          type="button"
          onClick={handleReject}
          disabled={
            isPending ||
            reason.trim().length < 3 ||
            reason.trim().length > 500
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600/15 px-5 py-3 text-sm font-semibold text-red-300 hover:bg-red-600/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XCircle size={17} />
          {isPending ? "Processing..." : "Reject Request"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="mt-3 text-sm text-green-300">
          {success}
        </p>
      )}
    </div>
  );
}
