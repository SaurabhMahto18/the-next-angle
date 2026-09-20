import Link from "next/link";
import {
  getMostReadArticles,
  getSmartTrendingArticles,
} from "@/lib/articles";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Article = {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "scheduled" | "published" | "archived";
  published_at: string | null;
  scheduled_at: string | null;
  created_at: string;
  views: number | null;
  is_featured: boolean | null;
  is_trending: boolean | null;
  is_daily: boolean | null;

  categories:
    | {
        name: string;
        slug: string;
      }[]
    | {
        name: string;
        slug: string;
      }
    | null;
};

type MostReadArticle = {
  id: string;
  title: string;
  slug: string;
  published_at: string | null;
  views: number | null;
  reading_time: number | null;

  categories:
    | {
        name: string;
        slug: string;
      }[]
    | {
        name: string;
        slug: string;
      }
    | null;
};

type SmartTrendingArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image_url: string | null;
  published_at: string | null;
  views: number | null;
  reading_time: number | null;
  is_featured: boolean | null;
  is_trending: boolean | null;
  trendingScore: number;

  categories:
    | {
        name: string;
        slug: string;
      }[]
    | {
        name: string;
        slug: string;
      }
    | null;

  authors:
    | {
        name: string;
        slug: string;
      }[]
    | {
        name: string;
        slug: string;
      }
    | null;
};

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    articlesResult,
    authorsResult,
    categoriesResult,
    newsletterResult,
    mostReadResult,
    smartTrendingResult,
  ] = await Promise.all([
    supabase
      .from("articles")
      .select(`
        id,
        title,
        slug,
        status,
        published_at,
        scheduled_at,
        created_at,
        views,
        is_featured,
        is_trending,
        is_daily,
        categories (
          name,
          slug
        )
      `)
      .order("created_at", { ascending: false }),

    supabase
      .from("authors")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("categories")
      .select("id", { count: "exact", head: true }),

    supabase
      .from("newsletter_subscribers")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),

    getMostReadArticles(5),

    getSmartTrendingArticles(5),
  ]);

  if (articlesResult.error) {
    console.error(
      "Failed to fetch dashboard articles:",
      articlesResult.error
    );
  }

  const articleList =
    (articlesResult.data ?? []) as unknown as Article[];

  const mostReadArticles =
    (mostReadResult ?? []) as unknown as MostReadArticle[];

  const trendingList =
    (smartTrendingResult ?? []) as unknown as SmartTrendingArticle[];

  // --------------------------------
  // ARTICLE STATS
  // --------------------------------

  const totalArticles = articleList.length;

  const publishedArticles = articleList.filter(
    (article) => article.status === "published"
  ).length;

  const draftArticles = articleList.filter(
    (article) => article.status === "draft"
  ).length;

  const archivedArticles = articleList.filter(
    (article) => article.status === "archived"
  ).length;

  const scheduledArticles = articleList.filter(
    (article) => article.status === "scheduled"
  ).length;

  const featuredArticles = articleList.filter(
    (article) => article.is_featured
  ).length;

  const trendingArticles = articleList.filter(
    (article) => article.is_trending
  ).length;

  const dailyArticles = articleList.filter(
    (article) => article.is_daily
  ).length;

  const totalViews = articleList.reduce(
    (total, article) => total + (article.views ?? 0),
    0
  );

  const recentArticles = articleList.slice(0, 6);

  const authorsCount = authorsResult.count ?? 0;
  const categoriesCount = categoriesResult.count ?? 0;
  const newsletterCount = newsletterResult.count ?? 0;

  // --------------------------------
  // EDITORIAL SNAPSHOT
  // --------------------------------

  const latestPublishedArticle = articleList
    .filter((article) => article.status === "published")
    .sort((a, b) => {
      const aDate = new Date(
        a.published_at ?? a.created_at
      ).getTime();

      const bDate = new Date(
        b.published_at ?? b.created_at
      ).getTime();

      return bDate - aDate;
    })[0];

  const dailyAngleArticle = articleList.find(
    (article) =>
      article.is_daily &&
      article.status === "published"
  );

  const topMostRead = mostReadArticles[0];
  const topTrending = trendingList[0];

  return (
    <main className="min-h-screen w-full min-w-0 overflow-x-hidden px-4 py-5 text-[#0A0A0A] sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl min-w-0">
        {/* =========================
            PAGE HEADER
        ========================== */}

        <div className="border-b-2 border-[#0A0A0A] pb-6 sm:pb-7">
          <div className="flex min-w-0 flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F22B2B]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B] sm:text-xs sm:tracking-[0.25em]">
                  The Next Angle
                </p>
              </div>

              <h1 className="break-words text-3xl font-bold tracking-[-0.04em] text-[#0A0A0A] sm:text-5xl">
                Dashboard
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 font-medium text-[#555555]">
                Your editorial workspace at a glance.
              </p>
            </div>

            <Link
              href="/admin/articles/new"
              className="inline-flex w-full items-center justify-center bg-[#0A0A0A] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#F22B2B] sm:w-fit"
            >
              + New Article
            </Link>
          </div>
        </div>

        {/* =========================
            OVERVIEW
        ========================== */}

        <section className="mt-6 sm:mt-8">
          <SectionHeading
            eyebrow="Overview"
            title="Publication Stats"
          />

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            <StatCard
              number="01"
              label="Total Articles"
              value={totalArticles.toLocaleString()}
              description="All articles"
            />

            <StatCard
              number="02"
              label="Published"
              value={publishedArticles.toLocaleString()}
              description="Live stories"
              accent
            />

            <StatCard
              number="03"
              label="Drafts"
              value={draftArticles.toLocaleString()}
              description="In progress"
            />

            <StatCard
              number="04"
              label="Scheduled"
              value={scheduledArticles.toLocaleString()}
              description="Upcoming stories"
            />

            <StatCard
              number="05"
              label="Total Views"
              value={totalViews.toLocaleString()}
              description="Article views"
              accent
            />

            <StatCard
              number="06"
              label="Authors"
              value={authorsCount.toLocaleString()}
              description="Contributors"
            />

            <StatCard
              number="07"
              label="Categories"
              value={categoriesCount.toLocaleString()}
              description="Editorial sections"
            />

            <StatCard
              number="08"
              label="Newsletter"
              value={newsletterCount.toLocaleString()}
              description="Active subscribers"
              accent
            />

            <StatCard
              number="09"
              label="Archived"
              value={archivedArticles.toLocaleString()}
              description="Archived stories"
            />
          </div>

          {/* Secondary Editorial Stats */}

          <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-4">
            <MiniStat
              label="Featured Stories"
              value={featuredArticles}
            />

            <MiniStat
              label="Trending Stories"
              value={trendingArticles}
            />

            <MiniStat
              label="Daily Angle"
              value={dailyArticles}
            />
          </div>
        </section>

        {/* =========================
            READING ANALYTICS
        ========================== */}

        <section className="mt-8 sm:mt-10">
          <SectionHeading
            eyebrow="Analytics"
            title="What Readers Are Doing"
          />

          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            {/* MOST READ */}

            <div className="min-w-0 overflow-hidden border border-[#0A0A0A]/10 bg-white">
              <div className="flex min-w-0 flex-col gap-2 border-b border-[#0A0A0A]/10 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6 sm:py-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                    Most Read
                  </p>

                  <h3 className="mt-1 break-words text-lg font-bold text-[#0A0A0A] sm:text-xl">
                    Popular Stories
                  </h3>
                </div>

                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999] sm:text-[10px]">
                  By views
                </span>
              </div>

              {mostReadArticles.length > 0 ? (
                <div>
                  {mostReadArticles.map((article, index) => {
                    const category = Array.isArray(
                      article.categories
                    )
                      ? article.categories[0]
                      : article.categories;

                    return (
                      <Link
                        key={article.id}
                        href={`/story/${article.slug}`}
                        target="_blank"
                        className="group flex min-w-0 items-center gap-3 border-b border-[#0A0A0A]/10 px-4 py-4 hover:bg-[#FAF9F6] sm:gap-4 sm:px-6"
                      >
                        <span className="w-6 shrink-0 text-base font-black tracking-[-0.05em] text-[#0A0A0A]/20 group-hover:text-[#F22B2B]/40 sm:w-7 sm:text-lg">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0 flex-1">
                          <h4 className="line-clamp-2 break-words text-sm font-bold leading-5 text-[#0A0A0A] transition-colors group-hover:text-[#F22B2B]">
                            {article.title}
                          </h4>

                          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                            <span className="max-w-full break-words text-[9px] font-bold uppercase tracking-[0.12em] text-[#F22B2B]">
                              {category?.name ?? "Story"}
                            </span>

                            <span className="text-[#CCC]">•</span>

                            <span className="shrink-0 text-[10px] text-[#999]">
                              {article.reading_time ?? 5} min
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-xs font-black text-[#0A0A0A] sm:text-sm">
                            {(article.views ?? 0).toLocaleString()}
                          </p>

                          <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#999]">
                            views
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <AnalyticsEmptyState
                  message="Views will appear here as readers discover your stories."
                />
              )}
            </div>

            {/* SMART TRENDING */}

            <div className="min-w-0 overflow-hidden border border-[#0A0A0A]/10 bg-[#0A0A0A] text-white">
              <div className="flex min-w-0 flex-col gap-2 border-b border-white/10 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6 sm:py-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                    Trending Now
                  </p>

                  <h3 className="mt-1 break-words text-lg font-bold sm:text-xl">
                    Stories Gaining Attention
                  </h3>
                </div>

                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/35 sm:text-[10px]">
                  Smart ranking
                </span>
              </div>

              {trendingList.length > 0 ? (
                <div>
                  {trendingList.map((article, index) => {
                    const category = Array.isArray(
                      article.categories
                    )
                      ? article.categories[0]
                      : article.categories;

                    return (
                      <Link
                        key={article.id}
                        href={`/story/${article.slug}`}
                        target="_blank"
                        className="group flex min-w-0 items-center gap-3 border-b border-white/10 px-4 py-4 hover:bg-white/[0.03] sm:gap-4 sm:px-6"
                      >
                        <span className="w-6 shrink-0 text-base font-black tracking-[-0.05em] text-white/20 group-hover:text-[#F22B2B]/60 sm:w-7 sm:text-lg">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0 flex-1">
                          <h4 className="line-clamp-2 break-words text-sm font-bold leading-5 text-white transition-colors group-hover:text-[#F22B2B]">
                            {article.title}
                          </h4>

                          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                            <span className="max-w-full break-words text-[9px] font-bold uppercase tracking-[0.12em] text-[#F22B2B]">
                              {category?.name ?? "Story"}
                            </span>

                            <span className="text-white/15">•</span>

                            <span className="shrink-0 text-[10px] text-white/35">
                              {(article.views ?? 0).toLocaleString()} views
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {article.is_trending ? (
                            <span className="border border-[#F22B2B]/30 px-1.5 py-1 text-[7px] font-bold uppercase tracking-[0.1em] text-[#F22B2B] sm:px-2 sm:text-[8px] sm:tracking-[0.12em]">
                              Trending
                            </span>
                          ) : (
                            <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-white/30">
                              Rising
                            </span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-10 text-center sm:px-6 sm:py-12">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                    Trending
                  </p>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/40">
                    Publish stories and collect views to build
                    your trending feed.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ANALYTICS HIGHLIGHTS */}

          {(topMostRead || topTrending) && (
            <div className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
              {topMostRead && (
                <div className="min-w-0 border border-[#0A0A0A]/10 bg-white p-4 sm:p-5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    #1 Most Read
                  </p>

                  <h4 className="mt-2 line-clamp-2 break-words text-sm font-bold leading-5 text-[#0A0A0A]">
                    {topMostRead.title}
                  </h4>

                  <p className="mt-2 text-xs text-[#888]">
                    {(topMostRead.views ?? 0).toLocaleString()} total views
                  </p>
                </div>
              )}

              {topTrending && (
                <div className="min-w-0 border border-[#0A0A0A]/10 bg-[#F7F5F0] p-4 sm:p-5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    #1 Trending
                  </p>

                  <h4 className="mt-2 line-clamp-2 break-words text-sm font-bold leading-5 text-[#0A0A0A]">
                    {topTrending.title}
                  </h4>

                  <p className="mt-2 text-xs text-[#888]">
                    {(topTrending.views ?? 0).toLocaleString()} views · smart ranked
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* =========================
            QUICK ACTIONS
        ========================== */}

        <section className="mt-8 sm:mt-10">
          <SectionHeading
            eyebrow="Workspace"
            title="Quick Actions"
          />

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ActionCard
              href="/admin/articles/new"
              number="01"
              title="New Article"
              description="Create a new story"
            />

            <ActionCard
              href="/admin/articles"
              number="02"
              title="Manage Articles"
              description="Edit and publish stories"
            />

            <ActionCard
              href="/admin/authors"
              number="03"
              title="Manage Authors"
              description="Update contributors"
            />

            <ActionCard
              href="/admin/newsletter"
              number="04"
              title="Newsletter"
              description="View subscribers"
            />
          </div>
        </section>

        {/* =========================
            RECENT ARTICLES
        ========================== */}

        <section className="mt-8 sm:mt-10">
          <div className="mb-5 flex min-w-0 flex-col gap-3 border-b border-[#0A0A0A]/15 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                Content
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#0A0A0A]">
                Recent Articles
              </h2>
            </div>

            <Link
              href="/admin/articles"
              className="w-fit text-xs font-bold text-[#0A0A0A] transition-colors hover:text-[#F22B2B] sm:text-sm"
            >
              View all →
            </Link>
          </div>

          {recentArticles.length > 0 ? (
            <div className="min-w-0 overflow-hidden border border-[#0A0A0A]/10 bg-white">
              <div className="hidden grid-cols-[minmax(0,1fr)_130px_120px_110px] border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#777777] md:grid">
                <span>Article</span>
                <span>Status</span>
                <span>Category</span>
                <span>Action</span>
              </div>

              {recentArticles.map((article, index) => {
                const category = Array.isArray(
                  article.categories
                )
                  ? article.categories[0]
                  : article.categories;

                return (
                  <div
                    key={article.id}
                    className="grid min-w-0 gap-4 border-b border-[#0A0A0A]/10 px-4 py-4 last:border-0 sm:px-5 sm:py-5 md:grid-cols-[minmax(0,1fr)_130px_120px_110px] md:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-1 shrink-0 text-[10px] font-bold text-[#F22B2B]">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 break-words text-sm font-bold leading-5 text-[#0A0A0A] sm:text-base">
                            {article.title}
                          </h3>

                          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
                            <span className="text-xs text-[#999999]">
                              {article.status === "scheduled"
                                ? `Scheduled ${formatDate(
                                    article.scheduled_at ?? article.created_at
                                  )}`
                                : formatDate(
                                    article.published_at ??
                                      article.created_at
                                  )}
                            </span>

                            <span className="text-[#CCCCCC]">•</span>

                            <span className="text-xs text-[#999999]">
                              {article.views ?? 0} views
                            </span>

                            {article.is_featured && (
                              <Flag label="Featured" />
                            )}

                            {article.is_trending && (
                              <Flag label="Trending" />
                            )}

                            {article.is_daily && (
                              <Flag label="Daily" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <StatusBadge status={article.status} />
                    </div>

                    <div className="break-words text-xs font-medium text-[#666666]">
                      {category?.name ?? "Uncategorized"}
                    </div>

                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        className="border border-[#0A0A0A]/15 px-3 py-2 text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
                      >
                        Edit
                      </Link>

                      {article.status === "published" && (
                        <Link
                          href={`/story/${article.slug}`}
                          target="_blank"
                          className="border border-[#0A0A0A]/15 px-3 py-2 text-xs font-bold text-[#666666] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                        >
                          View
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState />
          )}
        </section>

        {/* =========================
            EDITORIAL SNAPSHOT
        ========================== */}

        <section className="mt-8 sm:mt-10">
          <SectionHeading
            eyebrow="Editorial"
            title="Publication Snapshot"
          />

          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            {/* Latest Published */}

            <div className="min-w-0 border border-[#0A0A0A]/10 bg-white p-4 sm:p-6">
              <div className="flex min-w-0 items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Latest Published
                  </p>

                  <h3 className="mt-3 break-words text-lg font-bold leading-6 text-[#0A0A0A]">
                    {latestPublishedArticle?.title ??
                      "No published stories yet"}
                  </h3>

                  {latestPublishedArticle && (
                    <p className="mt-2 text-xs font-medium text-[#888888]">
                      Published{" "}
                      {formatDate(
                        latestPublishedArticle.published_at ??
                          latestPublishedArticle.created_at
                      )}
                    </p>
                  )}
                </div>

                <span className="shrink-0 border border-[#F22B2B]/30 bg-[#F22B2B]/5 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#C21F1F]">
                  Live
                </span>
              </div>

              {latestPublishedArticle && (
                <Link
                  href={`/story/${latestPublishedArticle.slug}`}
                  target="_blank"
                  className="mt-5 inline-block text-xs font-bold text-[#0A0A0A] hover:text-[#F22B2B]"
                >
                  Read story →
                </Link>
              )}
            </div>

            {/* Daily Angle */}

            <div className="min-w-0 border border-[#0A0A0A]/10 bg-[#0A0A0A] p-4 text-white sm:p-6">
              <div className="flex min-w-0 items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Daily Angle
                  </p>

                  <h3 className="mt-3 break-words text-lg font-bold leading-6">
                    {dailyAngleArticle?.title ??
                      "No Daily Angle selected"}
                  </h3>

                  <p className="mt-2 text-xs font-medium leading-5 text-white/50">
                    {dailyAngleArticle
                      ? "Your current Daily Angle story is live."
                      : "Select an article as Daily Angle from the editor."}
                  </p>
                </div>

                <span
                  className={`shrink-0 border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${
                    dailyAngleArticle
                      ? "border-[#F22B2B]/40 text-[#F22B2B]"
                      : "border-white/15 text-white/40"
                  }`}
                >
                  {dailyAngleArticle ? "Active" : "Empty"}
                </span>
              </div>

              <Link
                href="/admin/articles"
                className="mt-5 inline-block text-xs font-bold text-white hover:text-[#F22B2B]"
              >
                Manage Daily Angle →
              </Link>
            </div>
          </div>
        </section>

        <div className="h-8 sm:h-10" />
      </div>
    </main>
  );
}

/* =================================
   SECTION HEADING
================================= */

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="mb-5 flex min-w-0 items-end gap-4 sm:gap-6">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B] sm:text-xs sm:tracking-[0.2em]">
          {eyebrow}
        </p>

        <h2 className="mt-1 break-words text-lg font-bold text-[#0A0A0A] sm:text-xl">
          {title}
        </h2>
      </div>

      <div className="hidden h-px flex-1 bg-[#0A0A0A]/10 sm:block" />
    </div>
  );
}

/* =================================
   STAT CARD
================================= */

function StatCard({
  number,
  label,
  value,
  description,
  accent = false,
}: {
  number: string;
  label: string;
  value: string;
  description: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`group min-w-0 border-2 border-[#0A0A0A]/10 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 sm:p-6 ${
        accent
          ? "hover:border-[#F22B2B]/40"
          : "hover:border-[#0A0A0A]/30"
      }`}
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <p className="min-w-0 break-words text-sm font-semibold text-[#555555]">
          {label}
        </p>

        <span className="shrink-0 text-xs font-bold text-[#F22B2B]">
          {number}
        </span>
      </div>

      <p className="mt-5 break-words text-3xl font-bold tracking-tight text-[#0A0A0A] sm:mt-6 sm:text-4xl">
        {value}
      </p>

      <p className="mt-2 break-words text-xs font-medium text-[#888888]">
        {description}
      </p>
    </div>
  );
}

/* =================================
   MINI STAT
================================= */

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="min-w-0 border border-[#0A0A0A]/10 bg-white px-4 py-3 sm:px-5 sm:py-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="min-w-0 break-words text-xs font-semibold text-[#666666]">
          {label}
        </p>

        <p className="shrink-0 text-lg font-bold text-[#0A0A0A]">
          {value.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

/* =================================
   ACTION CARD
================================= */

function ActionCard({
  href,
  number,
  title,
  description,
}: {
  href: string;
  number: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group min-w-0 border border-[#0A0A0A]/10 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F22B2B]/40 sm:p-5"
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <span className="text-[10px] font-bold text-[#F22B2B]">
          {number}
        </span>

        <span className="text-lg text-[#999999] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#F22B2B]">
          →
        </span>
      </div>

      <h3 className="mt-6 break-words text-sm font-bold text-[#0A0A0A] sm:mt-7">
        {title}
      </h3>

      <p className="mt-1 break-words text-xs font-medium text-[#888888]">
        {description}
      </p>
    </Link>
  );
}

/* =================================
   STATUS BADGE
================================= */

function StatusBadge({
  status,
}: {
  status: "draft" | "scheduled" | "published" | "archived";
}) {
  const styles = {
    published:
      "border-[#F22B2B]/30 bg-[#F22B2B]/5 text-[#C21F1F]",

    scheduled:
      "border-[#0A0A0A]/20 bg-[#F7F5F0] text-[#0A0A0A]",

    draft:
      "border-[#0A0A0A]/15 bg-[#F7F5F0] text-[#555555]",

    archived:
      "border-[#888888]/20 bg-[#888888]/5 text-[#777777]",
  };

  return (
    <span
      className={`inline-flex border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${styles[status]}`}
    >
      {status}
    </span>
  );
}

/* =================================
   FLAG
================================= */

function Flag({
  label,
}: {
  label: string;
}) {
  return (
    <span className="border border-[#0A0A0A]/10 bg-[#FAF9F6] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#777777]">
      {label}
    </span>
  );
}

/* =================================
   ANALYTICS EMPTY
================================= */

function AnalyticsEmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="px-4 py-10 text-center sm:px-6 sm:py-12">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
        Analytics
      </p>

      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#888888]">
        {message}
      </p>
    </div>
  );
}

/* =================================
   EMPTY STATE
================================= */

function EmptyState() {
  return (
    <div className="min-w-0 border border-[#0A0A0A]/10 bg-white">
      <div className="flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center sm:px-6">
        <div className="mb-5 flex h-14 w-14 items-center justify-center border-2 border-[#0A0A0A]/10 bg-[#F7F5F0]">
          <span className="text-xl font-bold text-[#F22B2B]">
            +
          </span>
        </div>

        <h3 className="text-lg font-bold text-[#0A0A0A]">
          No articles yet
        </h3>

        <p className="mt-2 max-w-md text-sm font-medium leading-6 text-[#666666]">
          Your published and draft articles will appear here once
          you start creating content.
        </p>

        <Link
          href="/admin/articles/new"
          className="mt-6 bg-[#0A0A0A] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#F22B2B]"
        >
          Create your first article
        </Link>
      </div>
    </div>
  );
}

/* =================================
   DATE FORMAT
================================= */

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}