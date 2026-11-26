"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkX,
  LibraryBig,
} from "lucide-react";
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
        router.replace("/login?next=%2Fprofile%2Fbookmarks");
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
    if (removingId) return;

    setRemovingId(bookmarkId);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login?next=%2Fprofile%2Fbookmarks");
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
    <main className="min-h-[calc(100svh-4rem)] bg-[#f4f1e9] px-4 py-7 pb-12 text-[#171717] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/profile"
          className="mb-7 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] transition-colors hover:text-[#c82026]"
        >
          <ArrowLeft size={15} strokeWidth={2.5} />
          Back to Profile
        </Link>

        <header className="relative mb-7 border-y-[5px] border-[#171717] py-6 sm:py-8">
          <div className="max-w-3xl">
            <p className="mb-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#c82026]">
              <Bookmark size={14} />
              The Next Angle <span className="text-[#aaa49a]">/</span> Your Library
            </p>
            <h1 className="text-4xl font-black uppercase leading-[0.92] tracking-[-0.055em] sm:text-6xl">
              Saved
              <span className="block text-[#c82026]">Articles.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#625f58]">
              The stories you have bookmarked, collected in one place for whenever you want to return.
            </p>
          </div>
          <div className="absolute bottom-5 right-0 hidden text-right text-[9px] font-bold uppercase leading-5 tracking-[0.2em] text-[#8a857c] md:block">
            Your library
            <br />
            Saved stories
          </div>
        </header>

        <div className="mb-3 flex items-center justify-between border-b border-[#c9c4ba] pb-2">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#777168]">
            Your collection
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#777168]">
            {loading ? "Loading" : `${items.length} saved`}
          </span>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-5 border-l-4 border-[#c82026] bg-[#fff4f2] px-4 py-3 text-sm text-[#a51d22]"
          >
            {error}
          </p>
        )}

        {loading ? (
          <div className="animate-pulse divide-y divide-[#d8d3c9] border-y border-[#171717]">
            {[0, 1, 2].map((item) => (
              <div key={item} className="py-5">
                <div className="mb-3 h-3 w-28 bg-[#dedbd3]" />
                <div className="h-6 max-w-xl bg-[#e5e1d9]" />
                <div className="mt-3 h-3 max-w-2xl bg-[#e5e1d9]" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="border border-[#c9c4ba] bg-[#fbfaf6] px-6 py-14 text-center">
            <LibraryBig className="mx-auto mb-4 text-[#c82026]" size={34} />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8a857c]">
              Your personal reading library
            </p>
            <h2 className="mt-3 text-2xl font-black uppercase tracking-[-0.03em]">
              Nothing saved yet.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#625f58]">
              Save an article while reading and it will be collected here for easy access.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-3 bg-[#171717] px-6 py-3 text-[10px] font-black uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#c82026]"
            >
              Explore articles
              <ArrowUpRight size={14} />
            </Link>
          </div>
        ) : (
          <section className="border-y-[3px] border-[#171717]">
            <div className="divide-y divide-[#d8d3c9]">
              <BookmarkList
                items={items}
                onRemove={removeBookmark}
                removingId={removingId}
              />
            </div>
          </section>
        )}

        <footer className="mt-10 flex flex-col gap-2 border-t border-[#c9c4ba] pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a857c] sm:flex-row sm:items-center sm:justify-between">
          <span>The Next Angle / Your Library</span>
          <span>See the story differently.</span>
        </footer>
      </div>
    </main>
  );
}
