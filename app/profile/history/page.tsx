
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock3 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ArticleData = {
  title: string | null;
  slug: string | null;
  excerpt: string | null;
};

type HistoryRow = {
  id: string;
  read_at: string;
  article: ArticleData | ArticleData[] | null;
};

type HistoryItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  readAt: string;
};

export default function ReadingHistoryPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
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

      const { data, error: historyError } = await supabase
        .from("reading_history")
        .select(`
          id,
          read_at,
          article:articles (
            title,
            slug,
            excerpt
          )
        `)
        .eq("user_id", user.id)
        .order("read_at", { ascending: false })
        .limit(50);

      if (historyError) throw historyError;

      const rows = (data ?? []) as unknown as HistoryRow[];

      const formatted: HistoryItem[] = rows.flatMap((row) => {
        const article = Array.isArray(row.article)
          ? row.article[0]
          : row.article;

        if (!article?.title || !article.slug) return [];

        return [{
          id: row.id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          readAt: row.read_at,
        }];
      });

      setItems(formatted);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load reading history."
      );
    } finally {
      setLoading(false);
    }
  }, [router, supabase]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-black">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/profile"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold uppercase hover:text-red-600"
        >
          <ArrowLeft size={17} />
          Back to Profile
        </Link>

        <header className="mb-8 border-b-4 border-black pb-5">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600">
            <Clock3 size={14} />
            The Next Angle / Reader Activity
          </p>

          <h1 className="text-3xl font-black uppercase sm:text-4xl">
            Reading History
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Your recently read articles.
          </p>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-5 border border-red-600 p-4 text-sm"
          >
            {error}
          </p>
        )}

        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-24 bg-gray-100" />
            <div className="h-24 bg-gray-100" />
            <div className="h-24 bg-gray-100" />
          </div>
        ) : items.length === 0 ? (
          <div className="border border-gray-300 px-6 py-14 text-center">
            <Clock3 className="mx-auto mb-4" size={32} />

            <h2 className="text-xl font-black uppercase">
              No Reading History
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Articles you read will appear here once tracking is enabled.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block bg-black px-6 py-3 text-xs font-bold uppercase text-white hover:bg-red-600"
            >
              Explore Articles
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-300 border-y border-black">
            {items.map((item) => (
              <article key={item.id} className="py-6">
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-gray-500">
                  Read on{" "}
                  {new Date(item.readAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>

                <h2 className="text-xl font-black leading-tight">
                  <Link
                    href={`/articles/${item.slug}`}
                    className="hover:text-red-600"
                  >
                    {item.title}
                  </Link>
                </h2>

                {item.excerpt && (
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {item.excerpt}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
