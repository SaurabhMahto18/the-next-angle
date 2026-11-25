
"use client";

import Link from "next/link";
import { Bookmark, ExternalLink, Trash2 } from "lucide-react";

export type BookmarkItem = {
  id: string;
  title: string;
  excerpt?: string | null;
  href: string;
  created_at?: string | null;
};

type BookmarkListProps = {
  items: BookmarkItem[];
  onRemove: (id: string) => void;
  removingId?: string | null;
};

export default function BookmarkList({
  items,
  onRemove,
  removingId = null,
}: BookmarkListProps) {
  if (items.length === 0) {
    return (
      <div className="border border-gray-300 px-6 py-14 text-center">
        <Bookmark className="mx-auto mb-4" size={34} />
        <h2 className="text-xl font-black uppercase">
          No Saved Articles
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Articles you bookmark will appear here.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block bg-black px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-600"
        >
          Explore Stories
        </Link>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-300 border-y border-black">
      {items.map((item) => (
        <article
          key={item.id}
          className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-red-600">
              <Bookmark size={13} />
              Saved Article
            </p>

            <h2 className="text-xl font-black leading-tight">
              <Link
                href={item.href}
                className="hover:text-red-600"
              >
                {item.title}
              </Link>
            </h2>

            {item.excerpt && (
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
                {item.excerpt}
              </p>
            )}

            {item.created_at && (
              <p className="mt-3 text-xs text-gray-500">
                Saved on{" "}
                {new Date(item.created_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            )}

            <Link
              href={item.href}
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide hover:text-red-600"
            >
              Read Story <ExternalLink size={14} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            disabled={removingId === item.id}
            aria-label={`Remove ${item.title} from bookmarks`}
            className="inline-flex items-center gap-2 self-start border border-gray-300 px-4 py-2 text-xs font-bold uppercase hover:border-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50"
          >
            <Trash2 size={14} />
            {removingId === item.id ? "Removing..." : "Remove"}
          </button>
        </article>
      ))}
    </div>
  );
}
