
"use client";

import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";

type Props = {
  editionId: string;
  title: string;
  action: (formData: FormData) => Promise<void>;
};

export default function EpaperDeleteForm({
  editionId,
  title,
  action,
}: Props) {
  const [loading, setLoading] = useState(false);

  return (
    <form
      action={async (formData) => {
        const confirmed = window.confirm(
          `Permanently delete "${title}"? Its PDF will also be deleted. This cannot be undone.`
        );

        if (!confirmed) return;

        setLoading(true);

        try {
          await action(formData);
        } finally {
          setLoading(false);
        }
      }}
    >
      <input type="hidden" name="editionId" value={editionId} />

      <button
        type="submit"
        disabled={loading}
        title={`Delete ${title}`}
        className="inline-flex min-h-9 items-center justify-center gap-1.5 border border-red-200 px-2.5 text-[9px] font-black uppercase tracking-[0.1em] text-red-700 transition hover:border-red-600 hover:bg-red-50 disabled:opacity-50 sm:text-[10px]"
      >
        {loading ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          <Trash2 size={13} />
        )}
        Delete
      </button>
    </form>
  );
}
