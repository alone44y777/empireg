
"use client";

import { Trash2 } from "lucide-react";

type Props = {
  action: (formData: FormData) => Promise<void>;
  categoryId: string;
};

export default function DeleteCategoryButton({
  action,
  categoryId,
}: Props) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          "Are you sure you want to delete this category? This action cannot be undone."
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={categoryId} />

      <button
        type="submit"
        className="flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"
      >
        <Trash2 size={15} />
        Delete
      </button>
    </form>
  );
    }
