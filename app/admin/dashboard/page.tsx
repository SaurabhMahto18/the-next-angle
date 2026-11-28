
import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Flame,
  FolderOpen,
  Mail,
  PenLine,
  Plus,
  Star,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

import {
  getMostReadArticles,
  getSmartTrendingArticles,
} from "@/lib/articles";

import { createClient } from "@/lib/supabase/server";

/* =====================================================
   SEO METADATA
===================================================== */

export const metadata: Metadata = {
  title: "Admin Dashboard | The Next Angle",
  description:
    "Manage The Next Angle newsroom, articles, editorial workflows and publication analytics.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =====================================================
   TYPES
===================================================== */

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
    | { name: string; slug: string }[]
    | { name: string; slug: string }
    | null;
};

type AnalyticsArticle = {
  id: string;
  title: string;
  slug: string;
  views: number | null;
  published_at: string | null;
  reading_time?: number | null;
  categories:
    | { name: string; slug: string }[]
    | { name: string; slug: string }
    | null;
};

type TrendingArticle = AnalyticsArticle & {
  is_featured?: boolean | null;
  is_trending?: boolean | null;
  trendingScore?: number;
};

/* =====================================================
   DASHBOARD PAGE
===================================================== */

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    articlesResult,
    authorsResult,
    categoriesResult,
    newsletterResult,
    mostReadResult,
    trendingResult,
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
        categories:categories!articles_category_id_fkey (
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
    const error = articlesResult.error;

    console.error(
      "[Dashboard articles error]",
      JSON.stringify(
        {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint,
        },
        null,
        2
      )
    );
  }

  const articles = (articlesResult.data ?? []) as unknown as Article[];

  const mostRead =
    (mostReadResult ?? []) as unknown as AnalyticsArticle[];

  const trending =
    (trendingResult ?? []) as unknown as TrendingArticle[];

  /* ARTICLE STATISTICS */

  const totalArticles = articles.length;

  const published = articles.filter(
    (article) => article.status === "published"
  ).length;

  const drafts = articles.filter(
    (article) => article.status === "draft"
  ).length;

  const scheduled = articles.filter(
    (article) => article.status === "scheduled"
  ).length;

  const archived = articles.filter(
    (article) => article.status === "archived"
  ).length;

  const totalViews = articles.reduce(
    (sum, article) => sum + (article.views ?? 0),
    0
  );

  const featured = articles.filter(
    (article) => article.is_featured
  ).length;

  const trendingCount = articles.filter(
    (article) => article.is_trending
  ).length;

  const dailyAngleCount = articles.filter(
    (article) => article.is_daily
  ).length;

  const newsletterCount = newsletterResult.count ?? 0;
  const authorsCount = authorsResult.count ?? 0;
  const categoriesCount = categoriesResult.count ?? 0;

  /* RECENT ARTICLES */

  const recentArticles = articles.slice(0, 6);

  /* LATEST PUBLISHED */

  const latestPublished = articles
    .filter((article) => article.status === "published")
    .sort((a, b) => {
      const dateA = new Date(
        a.published_at ?? a.created_at
      ).getTime();

      const dateB = new Date(
        b.published_at ?? b.created_at
      ).getTime();

      return dateB - dateA;
    })[0];

  /* DAILY ANGLE */

  const dailyAngle = articles.find(
    (article) =>
      article.is_daily && article.status === "published"
  );

  /* PUBLICATION CHART DATA */

  const publicationStats = [
    { label: "Published", value: published, color: "#D52B2B" },
    { label: "Drafts", value: drafts, color: "#171717" },
    { label: "Scheduled", value: scheduled, color: "#888888" },
    { label: "Archived", value: archived, color: "#D6D2CA" },
  ];

  const publicationMax = Math.max(totalArticles, 1);

  /* MOST READ CHART DATA */

  const maxViews = Math.max(
    ...mostRead.map((article) => article.views ?? 0),
    1
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto w-full max-w-[1340px] min-w-0 px-3 py-3 sm:px-6 sm:py-4 lg:px-8 lg:py-5">

        {/* COMPACT DASHBOARD HEADER */}

        <header className="mb-5 flex items-center justify-between gap-3 border-b border-[#E7E4DC] pb-3 sm:mb-6">
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              THE NEXT ANGLE
            </p>

            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#77766F]">
              Editorial Workspace
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 border border-[#E7E4DC] bg-white px-2.5 py-2 text-[9px] font-bold text-[#77766F] sm:px-3">
            <CalendarDays className="h-3.5 w-3.5 text-[#D52B2B]" />
            {formatToday()}
          </div>
        </header>

        {/* REDESIGNED COMMAND CENTER */}

        <section className="relative mb-6 overflow-hidden bg-[#101114] px-4 py-5 text-white sm:mb-7 sm:px-7 sm:py-6 lg:px-8">
          <div className="pointer-events-none absolute inset-y-0 right-[12%] hidden w-px bg-white/[0.08] sm:block" />

          <div className="pointer-events-none absolute inset-y-0 right-[30%] hidden w-px bg-white/[0.05] sm:block" />

          <div className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-[#D52B2B]/[0.07]" />

          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2">
                <span className="h-[2px] w-5 bg-[#D52B2B]" />

                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F07878]">
                  Editorial Command Center
                </p>
              </div>

              <h1 className="text-3xl font-black leading-none tracking-[-0.055em] sm:text-4xl lg:text-5xl">
                Newsroom<span className="text-[#D52B2B]">.</span>
              </h1>

              <p className="mt-2 text-[11px] leading-5 text-white/55 sm:text-xs">
                Manage stories, track performance and run your publication.
              </p>
            </div>

            <div className="grid w-full shrink-0 gap-2 min-[420px]:grid-cols-2 sm:w-auto">

              <Link
                href="/admin/articles/new"
                className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#D52B2B] px-4 text-[9px] font-black uppercase tracking-[0.08em] text-white transition-colors hover:bg-white hover:text-[#101114]"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Article
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href="/admin/editorial/queue"
                className="inline-flex min-h-10 items-center justify-center gap-2 border border-white/25 px-4 text-[9px] font-black uppercase tracking-[0.08em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#101114]"
              >
                <Clock3 className="h-3.5 w-3.5" />
                Editorial Queue
              </Link>

            </div>
          </div>

          <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 text-[8px] font-bold uppercase tracking-[0.12em] text-white/35">
            <span>Independent Journalism</span>
            <span>{totalArticles.toLocaleString("en-IN")} Stories</span>
          </div>
        </section>

        {/* PERFORMANCE STATISTICS */}

        <section className="mb-8">
          <SectionHeading
            eyebrow="Performance Overview"
            title="Your publication in numbers"
            subtitle="A quick look at your editorial performance."
          />

          <div className="mt-3 grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 sm:mt-4 sm:gap-3 xl:grid-cols-6">

            <StatCard
              label="Total Articles"
              value={totalArticles}
              icon={FileText}
            />

            <StatCard
              label="Published"
              value={published}
              icon={CheckCircle2}
              accent
            />

            <StatCard
              label="Drafts"
              value={drafts}
              icon={PenLine}
            />

            <StatCard
              label="Scheduled"
              value={scheduled}
              icon={Clock3}
            />

            <StatCard
              label="Total Views"
              value={totalViews}
              icon={Eye}
              accent
            />

            <StatCard
              label="Subscribers"
              value={newsletterCount}
              icon={Mail}
            />

          </div>
        </section>

        {/* PUBLICATION ANALYTICS */}

        <section className="mb-8">
          <SectionHeading
            eyebrow="Reader & Content Analytics"
            title="Publication Analytics"
            subtitle="Understand your content mix and the stories readers are opening."
          />

          <div className="mt-3 grid min-w-0 gap-3 sm:mt-4 sm:gap-5 lg:grid-cols-2">

            {/* PUBLICATION OVERVIEW */}

            <div className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#D52B2B]">
                    Content Breakdown
                  </p>

                  <h3 className="mt-2 text-lg font-black tracking-[-0.04em]">
                    Publication Overview
                  </h3>

                  <p className="mt-1 text-[10px] text-[#77766F]">
                    Current status of all articles
                  </p>
                </div>

                <BarChart3 className="h-5 w-5 shrink-0 text-[#D52B2B]" />
              </div>

              <div className="mt-6 flex items-end justify-between gap-3">
                <div>
                  <p className="text-4xl font-black tracking-[-0.06em]">
                    {totalArticles.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#77766F]">
                    Total Stories
                  </p>
                </div>

                <span className="text-[9px] text-[#77766F]">
                  All statuses
                </span>
              </div>

              <div
                className="mt-5 flex h-3 w-full overflow-hidden bg-[#EDEAE0]"
                aria-label="Publication status distribution"
              >
                {publicationStats.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      width: `${(item.value / publicationMax) * 100}%`,
                      backgroundColor: item.color,
                    }}
                    title={`${item.label}: ${item.value}`}
                  />
                ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5">
                {publicationStats.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3"
                  >
                    <span
                      className="h-3 w-3 shrink-0"
                      style={{ backgroundColor: item.color }}
                    />

                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#77766F]">
                        {item.label}
                      </p>

                      <p className="mt-1 text-xl font-black">
                        {item.value.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MOST READ STORIES */}

            <div className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#D52B2B]">
                    Reader Activity
                  </p>

                  <h3 className="mt-2 text-lg font-black tracking-[-0.04em]">
                    Most Read Stories
                  </h3>

                  <p className="mt-1 text-[10px] text-[#77766F]">
                    Top five articles by recorded views
                  </p>
                </div>

                <TrendingUp className="h-5 w-5 shrink-0 text-[#D52B2B]" />
              </div>

              {mostRead.length > 0 ? (
                <div className="mt-6 space-y-5">
                  {mostRead.map((article, index) => {
                    const views = article.views ?? 0;
                    const percentage = (views / maxViews) * 100;

                    return (
                      <div key={article.id}>
                        <div className="mb-2 flex items-start justify-between gap-3">
                          <Link
                            href={`/story/${article.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="line-clamp-2 min-w-0 flex-1 text-xs font-bold leading-5 transition-colors hover:text-[#D52B2B]"
                          >
                            <span className="mr-2 text-[#D52B2B]">
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            {article.title}
                          </Link>

                          <span className="shrink-0 text-[10px] font-black tabular-nums">
                            {views.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="h-2 w-full bg-[#EDEAE0]">
                          <div
                            className="h-full bg-[#D52B2B]"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptyMessage message="No reading data available yet." />
              )}
            </div>
          </div>
        </section>

        {/* RECENT ARTICLES */}

        <section className="mb-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading
              eyebrow="Content Management"
              title="Recent Articles"
              subtitle="Latest stories added to your newsroom."
            />

            <Link
              href="/admin/articles"
              className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#777] transition-colors hover:text-[#D52B2B]"
            >
              View All Articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-3 min-w-0 border border-[#E7E4DC] bg-white sm:mt-4">
            {recentArticles.length > 0 ? (
              recentArticles.map((article, index) => (
                <div
                  key={article.id}
                  className="group grid min-w-0 gap-2.5 border-b border-[#E7E4DC] p-3.5 last:border-0 transition-colors hover:bg-[#F7F6F2] sm:gap-3 sm:px-5 sm:py-4 lg:grid-cols-[35px_minmax(0,1fr)_110px_100px_90px]"
                >
                  <span className="text-[10px] font-black text-[#D52B2B]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-bold leading-5">
                      {article.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] text-[#77766F]">
                      <span className="font-bold uppercase tracking-[0.08em] text-[#D52B2B]">
                        {getCategoryName(article.categories)}
                      </span>

                      <span>•</span>

                      <span>
                        {(article.views ?? 0).toLocaleString("en-IN")} views
                      </span>

                      {article.is_featured && <span>• Featured</span>}
                      {article.is_trending && <span>• Trending</span>}
                    </div>
                  </div>

                  <div className="flex items-center">
                    <StatusBadge status={article.status} />
                  </div>

                  <div className="flex items-center text-[9px] text-[#77766F]">
                    {formatDate(article.created_at)}
                  </div>

                  <div className="flex items-center">
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="inline-flex h-9 items-center gap-2 border border-black/15 px-3 text-[9px] font-black uppercase tracking-[0.1em] transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
                    >
                      Edit
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <EmptyMessage message="No articles have been created yet." />
            )}
          </div>
        </section>

        {/* EDITORIAL OVERVIEW */}

        <section className="mb-8">
          <SectionHeading
            eyebrow="Editorial Overview"
            title="Your newsroom"
            subtitle="Monitor the key parts of your editorial operation."
          />

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
            <SmallMetric
              label="Featured"
              value={featured}
              icon={Star}
            />

            <SmallMetric
              label="Trending"
              value={trendingCount}
              icon={Flame}
              accent
            />

            <SmallMetric
              label="Daily Angle"
              value={dailyAngleCount}
              icon={Target}
              accent
            />

            <SmallMetric
              label="Authors"
              value={authorsCount}
              icon={Users}
            />

            <SmallMetric
              label="Categories"
              value={categoriesCount}
              icon={FolderOpen}
            />
          </div>
        </section>

        {/* TRENDING STORIES */}

        <section className="mb-8">
          <SectionHeading
            eyebrow="Reader Intelligence"
            title="Trending Stories"
            subtitle="Stories selected by your existing smart trending system."
          />

          <div className="mt-3 min-w-0 border border-[#E7E4DC] bg-white sm:mt-4">
            {trending.length > 0 ? (
              trending.map((article, index) => (
                <Link
                  key={article.id}
                  href={`/story/${article.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 border-b border-[#E7E4DC] p-4 last:border-0 transition-colors hover:bg-[#F7F6F2] sm:px-5"
                >
                  <span className="text-lg font-black text-[#D52B2B]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-xs font-bold leading-5 transition-colors group-hover:text-[#D52B2B] sm:text-sm">
                      {article.title}
                    </h3>

                    <p className="mt-1 text-[9px] text-[#77766F]">
                      {getCategoryName(article.categories)}
                      {" · "}
                      {(article.views ?? 0).toLocaleString("en-IN")} views
                    </p>
                  </div>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8A887F]" />
                </Link>
              ))
            ) : (
              <EmptyMessage message="No trending stories available yet." />
            )}
          </div>
        </section>

        {/* EDITORIAL FOCUS */}

        <section className="mb-8 grid gap-4 lg:grid-cols-2">
          <FocusCard
            eyebrow="Latest Published"
            title={latestPublished?.title ?? "No published story yet"}
            description={
              latestPublished
                ? `Published ${formatDate(
                    latestPublished.published_at ??
                      latestPublished.created_at
                  )}`
                : "Your latest published article will appear here."
            }
            href={
              latestPublished
                ? `/story/${latestPublished.slug}`
                : "/admin/articles"
            }
            action="Open Story"
            light
          />

          <FocusCard
            eyebrow="Daily Angle"
            title={dailyAngle?.title ?? "No Daily Angle selected"}
            description={
              dailyAngle
                ? "Your selected Daily Angle story is currently published."
                : "Choose a published story to feature as your Daily Angle."
            }
            href="/admin/editorial/daily-angle"
            action="Manage Daily Angle"
          />
        </section>

        {/* QUICK ACTIONS */}

        <section className="mb-8">
          <SectionHeading
            eyebrow="Workspace"
            title="Quick Actions"
            subtitle="Direct access to your other editorial tools."
          />

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:grid-cols-3 sm:gap-3">
            <ActionCard
              href="/admin/authors"
              label="Manage Authors"
              icon={Users}
            />

            <ActionCard
              href="/admin/categories"
              label="Manage Categories"
              icon={FolderOpen}
            />

            <ActionCard
              href="/admin/visual-stories"
              label="Visual Stories"
              icon={Eye}
            />
          </div>
        </section>

        {/* FOOTER */}

        <footer className="flex flex-wrap justify-between gap-3 border-t border-[#E7E4DC] pt-4 text-[9px] font-bold uppercase tracking-[0.14em] text-[#8A887F]">
          <span>The Next Angle</span>
          <span>Editorial Command Center</span>
        </footer>

      </div>
    </main>
  );
}

/* =====================================================
   REUSABLE COMPONENTS
===================================================== */

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
        {eyebrow}
      </p>

      <h2 className="mt-1.5 text-xl font-black tracking-[-0.04em] sm:text-2xl">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-1.5 text-xs leading-5 text-[#77766F]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* =====================================================
   STAT CARD
===================================================== */

function StatCard({
  label,
  value,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <div className="relative min-w-0 border border-[#E7E4DC] bg-white p-3 sm:p-4">
      {accent && (
        <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#D52B2B]" />
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-[8px] font-black uppercase tracking-[0.1em] text-[#77766F] sm:text-[9px]">
          {label}
        </p>

        <Icon
          className={`h-4 w-4 shrink-0 ${
            accent ? "text-[#D52B2B]" : "text-[#77766F]"
          }`}
        />
      </div>

      <p className="mt-3 text-2xl font-black tracking-[-0.06em] sm:mt-4 sm:text-3xl">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

/* =====================================================
   SMALL METRIC
===================================================== */

function SmallMetric({
  label,
  value,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <div className="border border-[#E7E4DC] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <Icon
          className={`h-4 w-4 ${
            accent ? "text-[#D52B2B]" : "text-[#77766F]"
          }`}
        />

        <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#9A988F]">
          TNA
        </span>
      </div>

      <p className="mt-4 text-2xl font-black tracking-[-0.05em]">
        {value.toLocaleString("en-IN")}
      </p>

      <p className="mt-1 text-[8px] font-black uppercase tracking-[0.12em] text-[#77766F]">
        {label}
      </p>
    </div>
  );
}

/* =====================================================
   ACTION CARD
===================================================== */

function ActionCard({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-[105px] flex-col justify-between border border-[#E7E4DC] bg-white p-4 transition-colors hover:border-black hover:bg-[#24262B] hover:text-white sm:min-h-[120px] sm:p-5"
    >
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5" />

        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>

      <p className="text-[9px] font-black uppercase tracking-[0.1em] sm:text-[10px]">
        {label}
      </p>
    </Link>
  );
}

/* =====================================================
   STATUS BADGE
===================================================== */

function StatusBadge({
  status,
}: {
  status: Article["status"];
}) {
  const styles = {
    published: "border-red-200 bg-red-50 text-red-700",
    draft: "border-[#E7E4DC] bg-[#F7F6F2] text-[#777]",
    scheduled: "border-blue-200 bg-blue-50 text-blue-700",
    archived: "border-[#E7E4DC] bg-[#EEECE7] text-[#77766F]",
  };

  return (
    <span
      className={`inline-flex border px-2 py-1 text-[8px] font-black uppercase tracking-[0.08em] ${styles[status]}`}
    >
      {status}
    </span>
  );
}

/* =====================================================
   FOCUS CARD
===================================================== */

function FocusCard({
  eyebrow,
  title,
  description,
  href,
  action,
  light = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  action: string;
  light?: boolean;
}) {
  return (
    <div
      className={`flex min-h-[210px] flex-col justify-between p-5 sm:p-7 ${
        light
          ? "border border-[#E7E4DC] bg-white"
          : "bg-[#24262B] text-white"
      }`}
    >
      <div>
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
          {eyebrow}
        </p>

        <h3 className="mt-4 line-clamp-3 text-xl font-black leading-7 tracking-[-0.04em] sm:text-2xl">
          {title}
        </h3>

        <p
          className={`mt-3 text-[10px] leading-5 ${
            light ? "text-[#77766F]" : "text-white/45"
          }`}
        >
          {description}
        </p>
      </div>

      <Link
        href={href}
        className={`mt-5 inline-flex w-fit items-center gap-2 text-[9px] font-black uppercase tracking-[0.14em] transition-colors hover:text-[#D52B2B] ${
          light ? "text-black" : "text-white"
        }`}
      >
        {action}
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

/* =====================================================
   EMPTY MESSAGE
===================================================== */

function EmptyMessage({ message }: { message: string }) {
  return (
    <div className="flex min-h-[130px] flex-col items-center justify-center px-5 py-8 text-center">
      <BarChart3 className="h-5 w-5 text-[#CCC]" />

      <p className="mt-3 text-xs font-bold">{message}</p>
    </div>
  );
}

/* =====================================================
   HELPERS
===================================================== */

function getCategoryName(
  categories: Article["categories"]
) {
  if (Array.isArray(categories)) {
    return categories[0]?.name ?? "Uncategorized";
  }

  return categories?.name ?? "Uncategorized";
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(parsed);
}

function formatToday() {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}
