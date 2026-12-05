
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star, Pin } from "lucide-react";

import { updateListingVisibility } from "./visibility-actions";

type Props = {
  listingId: string;
  isFeatured: boolean;
  isPinned: boolean;
  isSuperAdmin: boolean;
};

export default function VisibilityControls({
  listingId,
  isFeatured,
  isPinned,
  isSuperAdmin,
}: Props) {
  const router = useRouter();
  const [featured, setFeatured] = useState(isFeatured);
  const [pinned, setPinned] = useState(isPinned);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!isSuperAdmin) return null;

  function updateVisibility(field: "is_featured" | "is_pinned", value: boolean) {
    const formData = new FormData();
    formData.set("listing_id", listingId);
    formData.set("field", field);
    formData.set("value", String(value));

    startTransition(async () => {
      try {
        const result = await updateListingVisibility(formData);

        if (field === "is_featured") {
          setFeatured(value);
        } else {
          setPinned(value);
        }

        setMessage(result.message);
        router.refresh();
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Update failed."
        );
      }
    });
  }

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
        Super Admin Controls
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => updateVisibility("is_featured", !featured)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${
            featured
              ? "bg-purple-500/20 text-purple-300"
              : "bg-white/5 text-gray-300 hover:bg-purple-500/10"
          }`}
        >
          <Star size={16} />
          {featured ? "Remove Featured" : "Make Featured"}
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => updateVisibility("is_pinned", !pinned)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${
            pinned
              ? "bg-blue-500/20 text-blue-300"
              : "bg-white/5 text-gray-300 hover:bg-blue-500/10"
          }`}
        >
          <Pin size={16} />
          {pinned ? "Unpin Listing" : "Pin Listing"}
        </button>
      </div>

      {message && (
        <p role="status" className="mt-3 break-words text-xs text-gray-400">
          {message}
        </p>
      )}
    </div>
  );
}
