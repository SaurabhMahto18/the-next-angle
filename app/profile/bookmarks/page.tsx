
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bookmark } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import BookmarkList, {
  type BookmarkItem,
} from "@/components/profile/BookmarkList";

type ArticleData = {
  title: string | null;
  slug: string | null;
  excerpt: string | null;
};

type BookmarkRow = {
  id: string;
  created_at: string | null;
  article: ArticleData | ArticleData[] | null;
};

export default function BookmarksPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [items, setItems] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data, error: bookmarkError } = await supabase
        .from("bookmarks")
        .select(`
          id,
          created_at,
          article:articles (
            title,
            slug,
            excerpt
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (bookmarkError) throw bookmarkError;

      const rows = (data ?? []) as unknown as BookmarkRow[];

      const formattedItems: BookmarkItem[] = rows.flatMap((row) => {
        const article = Array.isArray(row.article)
          ? row.article[0]
          : row.article;

        if (!article?.title || !article.slug) return [];

        return [{
          id: row.id,
          title: article.title,
          excerpt: article.excerpt,
          href: `/articles/${article.slug}`,
          created_at: row.created_at,
        }];
      });

      setItems(formattedItems);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load saved articles."
      );
    } finally {
      setLoading(false);
    }
  }, [router, supabase]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  async function removeBookmark(bookmarkId: string) {
    setRemovingId(bookmarkId);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { error: deleteError } = await supabase
        .from("bookmarks")
        .delete()
        .eq("id", bookmarkId)
        .eq("user_id", user.id);

      if (deleteError) throw deleteError;

      setItems((current) =>
        current.filter((item) => item.id !== bookmarkId)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove bookmark."
      );
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-black">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/profile"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide hover:text-red-600"
        >
          <ArrowLeft size={17} />
          Back to Profile
        </Link>

        <header className="mb-8 border-b-4 border-black pb-5">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            <Bookmark size={14} />
            The Next Angle / Your Library
          </p>

          <h1 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
            Saved Articles
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Your bookmarked articles, all in one place.
          </p>
        </header>

        {error && (
          <p role="alert" className="mb-6 border border-red-600 p-4 text-sm">
            {error}
          </p>
        )}

        {loading ? (
          <div className="animate-pulse space-y-5">
            <div className="h-28 bg-gray-100" />
            <div className="h-28 bg-gray-100" />
            <div className="h-28 bg-gray-100" />
          </div>
        ) : (
          <BookmarkList
            items={items}
            onRemove={removeBookmark}
            removingId={removingId}
          />
        )}
      </div>
    </main>
  );
}
