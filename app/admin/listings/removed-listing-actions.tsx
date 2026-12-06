
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Trash2 } from "lucide-react";

import {
  restoreListing,
  permanentlyDeleteListing,
} from "./actions";

type Props = {
  listingId: string;
  isSuperAdmin: boolean;
};

export default function RemovedListingActions({
  listingId,
  isSuperAdmin,
}: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleRestore() {
    if (!window.confirm("Restore this listing to approved listings?")) {
      return;
    }

    const formData = new FormData();
    formData.set("listing_id", listingId);

    startTransition(async () => {
      try {
        const result = await restoreListing(formData);
        setMessage(result.message);
        router.refresh();
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Restore failed."
        );
      }
    });
  }

  function handleDelete() {
    if (!isSuperAdmin) return;

    if (
      !window.confirm(
        "PERMANENT DELETE: This listing cannot be recovered. Are you sure?"
      )
    ) {
      return;
    }

    const formData = new FormData();
    formData.set("listing_id", listingId);

    startTransition(async () => {
      try {
        const result = await permanentlyDeleteListing(formData);
        setMessage(result.message);
        router.refresh();
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Delete failed."
        );
      }
    });
  }

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={handleRestore}
          className="inline-flex items-center gap-2 rounded-xl bg-green-500/15 px-4 py-2.5 text-sm font-semibold text-green-300 hover:bg-green-500/25 disabled:opacity-50"
        >
          <RotateCcw size={16} />
          Restore Listing
        </button>

        {isSuperAdmin && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-xl bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/25 disabled:opacity-50"
          >
            <Trash2 size={16} />
            Permanent Delete
          </button>
        )}
      </div>

      {isPending && (
        <p className="mt-3 text-xs text-gray-400">Please wait...</p>
      )}

      {message && (
        <p role="status" className="mt-3 break-words text-xs text-gray-300">
          {message}
        </p>
      )}
    </div>
  );
}
