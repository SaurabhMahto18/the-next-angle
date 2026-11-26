"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clock3, Newspaper } from "lucide-react";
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
        router.replace("/login?next=%2Fprofile%2Fhistory");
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

  const formatReadDate = (value: string) =>
    new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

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
              <Clock3 size={14} />
              The Next Angle <span className="text-[#aaa49a]">/</span> Reader Activity
            </p>
            <h1 className="text-4xl font-black uppercase leading-[0.92] tracking-[-0.055em] sm:text-6xl">
              Reading
              <span className="block text-[#c82026]">History.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#625f58]">
              A record of the stories you have recently explored on The Next Angle.
            </p>
          </div>
          <div className="absolute bottom-5 right-0 hidden text-right text-[9px] font-bold uppercase leading-5 tracking-[0.2em] text-[#8a857c] md:block">
            Reader activity
            <br />
            Latest 50 stories
          </div>
        </header>

        <div className="mb-3 flex items-center justify-between border-b border-[#c9c4ba] pb-2">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#777168]">
            Recently read
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#777168]">
            {loading ? "Loading" : `${items.length} stories`}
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
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="py-5">
                <div className="mb-3 h-3 w-28 bg-[#dedbd3]" />
                <div className="h-6 max-w-xl bg-[#e5e1d9]" />
                <div className="mt-3 h-3 max-w-2xl bg-[#e5e1d9]" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="border border-[#c9c4ba] bg-[#fbfaf6] px-6 py-14 text-center">
            <Newspaper className="mx-auto mb-4 text-[#c82026]" size={32} />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8a857c]">
              Your reading list starts here
            </p>
            <h2 className="mt-3 text-2xl font-black uppercase tracking-[-0.03em]">
              No reading history yet.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#625f58]">
              Articles you read will appear here once reading activity has been recorded.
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
          <div className="divide-y divide-[#d8d3c9] border-y-[3px] border-[#171717]">
            {items.map((item, index) => (
              <article
                key={item.id}
                className="group grid gap-3 py-5 sm:grid-cols-[76px_1fr] sm:gap-5 sm:py-6"
              >
                <div className="flex items-start justify-between sm:block">
                  <span className="text-2xl font-black leading-none tracking-[-0.06em] text-[#c82026]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#8a857c] sm:mt-3">
                    Read on {formatReadDate(item.readAt)}
                  </p>
                </div>

                <div>
                  <h2 className="text-lg font-black leading-tight tracking-[-0.025em] sm:text-xl">
                    <Link
                      href={`/articles/${item.slug}`}
                      className="transition-colors group-hover:text-[#c82026]"
                    >
                      {item.title}
                    </Link>
                  </h2>

                  {item.excerpt && (
                    <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-6 text-[#625f58]">
                      {item.excerpt}
                    </p>
                  )}

                  <Link
                    href={`/articles/${item.slug}`}
                    className="mt-3 inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.16em] text-[#c82026]"
                  >
                    Read story <ArrowUpRight size={12} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="mt-10 flex flex-col gap-2 border-t border-[#c9c4ba] pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a857c] sm:flex-row sm:items-center sm:justify-between">
          <span>The Next Angle / Reader Activity</span>
          <span>See the story differently.</span>
        </footer>
      </div>
    </main>
  );
}
