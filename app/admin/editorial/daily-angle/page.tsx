"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Loader2,
  Target,
  X,
} from "lucide-react";

type Category = {
  name: string;
  slug: string;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  status: "published";
  published_at: string | null;
  is_daily: boolean | null;
  categories:
  | Category[]
  | Category
  | null;
};

export default function DailyAnglePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");

  async function loadArticles() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/admin/editorial/daily-angle",
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(
          data.error || "Failed to load Daily Angle articles."
        );
      }

      setArticles(data.articles ?? []);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load Daily Angle."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadArticles();
  }, []);

  const currentArticles = useMemo(
    () => articles.filter((article) => article.is_daily),
    [articles]
  );

  const currentArticle = currentArticles[0] ?? null;

  async function setDailyAngle(articleId: string) {
    try {
      setActionId(articleId);
      setError("");

      const response = await fetch(
        "/api/admin/editorial/daily-angle",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            articleId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(
          data.error || "Failed to set Daily Angle."
        );
      }

      await loadArticles();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to set Daily Angle."
      );
    } finally {
      setActionId(null);
    }
  }

  async function removeDailyAngle() {
    try {
      setRemoving(true);
      setError("");

      const response = await fetch(
        "/api/admin/editorial/daily-angle",
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(
          data.error || "Failed to remove Daily Angle."
        );
      }

      await loadArticles();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove Daily Angle."
      );
    } finally {
      setRemoving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#0A0A0A] sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">
        {/* HEADER */}
        <div className="border-b-2 border-[#0A0A0A] pb-7">
          <Link
            href="/admin/dashboard"
            className="mb-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#666] transition-colors hover:text-[#F22B2B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F22B2B] sm:text-xs">
                  Editorial
                </p>
              </div>

              <h1 className="text-3xl font-bold tracking-[-0.04em] sm:text-5xl">
                Daily Angle
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 font-medium text-[#666]">
                Select the one published story that represents
                The Next Angle&apos;s main editorial focus.
              </p>
            </div>

            <div className="border border-[#0A0A0A]/10 bg-white px-4 py-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#888]">
                Current Selection
              </p>

              <p className="mt-1 text-xl font-black">
                {currentArticles.length}
              </p>
            </div>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mt-6 border border-[#F22B2B]/30 bg-[#F22B2B]/5 px-4 py-4">
            <p className="text-sm font-bold text-[#C21F1F]">
              {error}
            </p>
          </div>
        )}

        {/* CURRENT DAILY ANGLE */}
        <section className="mt-8">
          <div className="mb-5 flex items-end gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                Current
              </p>

              <h2 className="mt-1 text-xl font-bold">
                Current Daily Angle
              </h2>
            </div>

            <div className="hidden h-px flex-1 bg-[#0A0A0A]/10 sm:block" />
          </div>

          {loading ? (
            <LoadingBox />
          ) : currentArticle ? (
            <div className="border-2 border-[#0A0A0A] bg-[#0A0A0A] p-5 text-white sm:p-7">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                <div className="min-w-0">
                  <div className="mb-4 flex items-center gap-2">
                    <Target className="h-4 w-4 text-[#F22B2B]" />

                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                      Active Daily Angle
                    </span>
                  </div>

                  <h3 className="max-w-4xl text-xl font-bold leading-7 sm:text-2xl">
                    {currentArticle.title}
                  </h3>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <CategoryBadge
                      article={currentArticle}
                      dark
                    />

                    <span className="text-xs text-white/40">
                      {formatDate(
                        currentArticle.published_at
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={removeDailyAngle}
                  disabled={removing}
                  className="inline-flex shrink-0 items-center justify-center gap-2 border border-white/20 px-4 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {removing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}

                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-[#0A0A0A]/10 bg-white px-5 py-10 sm:px-7">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                  <Target className="h-5 w-5 text-[#F22B2B]" />
                </div>

                <div>
                  <h3 className="font-bold">
                    No Daily Angle selected
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-[#777]">
                    Choose a published article below to make it
                    your current Daily Angle.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* DATA WARNING */}
          {currentArticles.length > 1 && (
            <div className="mt-4 border border-[#F22B2B]/30 bg-[#F22B2B]/5 px-4 py-3">
              <p className="text-xs font-bold text-[#C21F1F]">
                Multiple Daily Angle records were found in the
                database. Selecting any article below will
                automatically clean this up and leave only one
                active Daily Angle.
              </p>
            </div>
          )}
        </section>

        {/* PUBLISHED STORIES */}
        <section className="mt-10">
          <div className="mb-5 flex items-end gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                Stories
              </p>

              <h2 className="mt-1 text-xl font-bold">
                Published Stories
              </h2>
            </div>

            <div className="hidden h-px flex-1 bg-[#0A0A0A]/10 sm:block" />
          </div>

          {loading ? (
            <LoadingBox />
          ) : articles.length > 0 ? (
            <div className="overflow-hidden border border-[#0A0A0A]/10 bg-white">
              {/* TABLE HEADER */}
              <div className="hidden grid-cols-[minmax(0,1fr)_170px_160px] border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.15em] text-[#777] md:grid">
                <span>Article</span>
                <span>Published</span>
                <span>Action</span>
              </div>

              {articles.map((article, index) => {
                const isCurrent = article.id === currentArticle?.id;
                const isWorking = actionId === article.id;

                return (
                  <div
                    key={article.id}
                    className={`grid gap-4 border-b border-[#0A0A0A]/10 px-4 py-5 last:border-0 sm:px-5 md:grid-cols-[minmax(0,1fr)_170px_160px] md:items-center ${isCurrent
                        ? "bg-[#FAF9F6]"
                        : "bg-white"
                      }`}
                  >
                    {/* ARTICLE */}
                    <div className="min-w-0">
                      <div className="flex min-w-0 gap-3">
                        <span className="mt-1 shrink-0 text-[10px] font-bold text-[#F22B2B]">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#0A0A0A] sm:text-base">
                            {article.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <CategoryBadge
                              article={article}
                            />

                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 border border-[#F22B2B]/30 bg-[#F22B2B]/5 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#C21F1F]">
                                <Check className="h-3 w-3" />
                                Daily Angle
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* DATE */}
                    <div className="text-xs font-medium text-[#888]">
                      <span className="md:hidden">
                        Published{" "}
                      </span>

                      {formatDate(article.published_at)}
                    </div>

                    {/* ACTION */}
                    <div>
                      {isCurrent ? (
                        <span className="inline-flex border border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-[#555]">
                          Currently Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setDailyAngle(article.id)
                          }
                          disabled={actionId !== null}
                          className="inline-flex items-center justify-center gap-2 border border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#F22B2B] hover:border-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isWorking ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Target className="h-3.5 w-3.5" />
                          )}

                          Set as Daily Angle
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="border border-[#0A0A0A]/10 bg-white px-5 py-12 text-center">
              <p className="text-sm font-bold">
                No published articles found.
              </p>

              <Link
                href="/admin/articles/new"
                className="mt-5 inline-flex bg-[#0A0A0A] px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white hover:bg-[#F22B2B]"
              >
                Create Article
              </Link>
            </div>
          )}
        </section>

        <div className="h-10" />
      </div>
    </main>
  );
}

/* =================================
   CATEGORY
================================= */

function CategoryBadge({
  article,
  dark = false,
}: {
  article: Article;
  dark?: boolean;
}) {
  const category = Array.isArray(article.categories)
    ? article.categories[0]
    : article.categories;

  return (
    <span
      className={`inline-flex border px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] ${dark
          ? "border-white/15 bg-white/5 text-white/60"
          : "border-[#0A0A0A]/10 bg-[#F7F5F0] text-[#777]"
        }`}
    >
      {category?.name ?? "Uncategorized"}
    </span>
  );
}

/* =================================
   LOADING
================================= */

function LoadingBox() {
  return (
    <div className="flex min-h-[180px] items-center justify-center border border-[#0A0A0A]/10 bg-white">
      <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] text-[#777]">
        <Loader2 className="h-4 w-4 animate-spin text-[#F22B2B]" />
        Loading
      </div>
    </div>
  );
}

/* =================================
   DATE
================================= */

function formatDate(date: string | null) {
  if (!date) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}