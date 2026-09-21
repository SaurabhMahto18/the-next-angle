"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Search,
  Link2,
  Loader2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Article = {
  id: string;
  title: string;
  slug: string;
};

type InternalLinkPickerProps = {
  currentArticleId?: string;
  onInsert: (markdown: string) => void;
};

export default function InternalLinkPicker({
  currentArticleId,
  onInsert,
}: InternalLinkPickerProps) {
  const [query, setQuery] =
    useState("");

  const [articles, setArticles] =
    useState<Article[]>([]);

  const [loading, setLoading] =
    useState(false);

  useEffect(() => {
    let cancelled = false;

    const supabase =
      createClient();

    async function loadArticles() {
      setLoading(true);

      let request = supabase
        .from("articles")
        .select(
          "id, title, slug"
        )
        .eq(
          "status",
          "published"
        )
        .order(
          "published_at",
          {
            ascending: false,
          }
        )
        .limit(20);

      /*
       * Exclude the article currently
       * being edited.
       */
      if (currentArticleId) {
        request =
          request.neq(
            "id",
            currentArticleId
          );
      }

      /*
       * Real database search.
       *
       * When the user types something,
       * Supabase searches the title
       * directly instead of loading only
       * the latest 20 articles and filtering
       * them in the browser.
       */
      const trimmedQuery =
        query.trim();

      if (trimmedQuery) {
        request =
          request.ilike(
            "title",
            `%${trimmedQuery}%`
          );
      }

      const {
        data,
        error,
      } = await request;

      if (cancelled) {
        return;
      }

      if (error) {
        console.error(
          "Internal link articles error:",
          error
        );

        setArticles([]);
        setLoading(false);

        return;
      }

      setArticles(
        data ?? []
      );

      setLoading(false);
    }

    loadArticles();

    return () => {
      cancelled = true;
    };
  }, [
    query,
    currentArticleId,
  ]);

  function handleInsert(
    article: Article
  ) {
    const markdown =
      `[${article.title}](/story/${article.slug})`;

    onInsert(markdown);
  }

  return (
    <section className="mt-6 border border-[#0A0A0A]/10 bg-[#F7F5F0]">

      {/* =========================================
          HEADER
      ========================================== */}

      <div className="border-b border-[#0A0A0A]/10 p-5">

        <div className="flex items-start gap-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#0A0A0A] text-white">
            <Link2 className="h-4 w-4" />
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#0A0A0A]">
              Internal Links
            </h3>

            <p className="mt-1 text-xs leading-5 text-[#666666]">
              Search published stories
              and add relevant links
              directly into your article.
            </p>
          </div>

        </div>


        {/* =====================================
            SEARCH
        ====================================== */}

        <div className="relative mt-5">

          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888888]"
          />

          <input
            type="text"
            value={query}
            onChange={(e) =>
              setQuery(
                e.target.value
              )
            }
            placeholder="Search published stories..."
            className="w-full border border-[#0A0A0A]/15 bg-white py-3 pl-10 pr-10 text-sm outline-none transition focus:border-[#F22B2B]"
          />

          {loading && (
            <Loader2
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#F22B2B]"
            />
          )}

        </div>


        {/* SEARCH STATUS */}

        <div className="mt-3 flex items-center justify-between">

          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#999999]">
            {query.trim()
              ? `Search results for "${query.trim()}"`
              : "Latest published stories"}
          </p>

          <span className="text-[10px] font-medium text-[#999999]">
            {articles.length}{" "}
            {articles.length === 1
              ? "story"
              : "stories"}
          </span>

        </div>

      </div>


      {/* =========================================
          RESULTS
      ========================================== */}

      <div className="max-h-[360px] overflow-y-auto">

        {loading ? (
          <div className="flex items-center gap-2 p-5 text-sm text-[#777777]">

            <Loader2 className="h-4 w-4 animate-spin" />

            Searching published stories...

          </div>
        ) : articles.length === 0 ? (
          <div className="p-5">

            <p className="text-sm font-medium text-[#0A0A0A]">
              {query.trim()
                ? "No published stories found."
                : "No published stories available."}
            </p>

            {query.trim() && (
              <p className="mt-1 text-xs leading-5 text-[#888888]">
                Try a different keyword
                or search phrase.
              </p>
            )}

          </div>
        ) : (
          <div className="divide-y divide-[#0A0A0A]/10">

            {articles.map(
              (article) => (
                <div
                  key={article.id}
                  className="group flex items-center justify-between gap-4 p-4 transition-colors hover:bg-white"
                >

                  {/* STORY INFO */}

                  <div className="min-w-0">

                    <p className="line-clamp-2 text-sm font-semibold leading-5 text-[#0A0A0A]">
                      {article.title}
                    </p>

                    <p className="mt-1 truncate font-mono text-[10px] text-[#999999]">
                      /story/
                      {article.slug}
                    </p>

                  </div>


                  {/* INSERT BUTTON */}

                  <button
                    type="button"
                    onMouseDown={(event) => {
                      /*
                       * Prevent the button from
                       * stealing focus from the
                       * editor before insertion.
                       */
                      event.preventDefault();
                    }}
                    onClick={() =>
                      handleInsert(
                        article
                      )
                    }
                    className="shrink-0 border border-[#0A0A0A]/15 bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#0A0A0A] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
                  >
                    Insert Link
                  </button>

                </div>
              )
            )}

          </div>
        )}

      </div>

    </section>
  );
}