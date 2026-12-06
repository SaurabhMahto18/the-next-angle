
import { Suspense } from "react";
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

/* SEO */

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

/* TYPES */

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

/* PAGE */

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

/* DASHBOARD DATA */

async function DashboardContent() {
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
    console.error("[Dashboard articles error]", articlesResult.error);
  }

  const articles = (articlesResult.data ?? []) as unknown as Article[];
  const mostRead = (mostReadResult ?? []) as unknown as AnalyticsArticle[];
  const trending = (trendingResult ?? []) as unknown as TrendingArticle[];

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

  const recentArticles = articles.slice(0, 6);

  const latestPublished = articles
    .filter((article) => article.status === "published")
    .sort(
      (a, b) =>
        new Date(b.published_at ?? b.created_at).getTime() -
        new Date(a.published_at ?? a.created_at).getTime()
    )[0];

  const dailyAngle = articles.find(
    (article) => article.is_daily && article.status === "published"
  );

  const publicationStats = [
    { label: "Published", value: published, color: "#D52B2B" },
    { label: "Drafts", value: drafts, color: "#D69A35" },
    { label: "Scheduled", value: scheduled, color: "#64748B" },
    { label: "Archived", value: archived, color: "#CBD5E1" },
  ];

  const maxViews = Math.max(
    ...mostRead.map((article) => article.views ?? 0),
    1
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-3 sm:px-5 sm:py-4 lg:px-7">

        {/* ORIGINAL HEADER - PRESERVED */}

        <header className="mb-5 flex items-center justify-between gap-3 border-b border-[#E7E4DC] pb-3 sm:mb-6">
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              THE NEXT ANGLE
            </p>
            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#77766F]">
              Editorial Workspace
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="flex items-center gap-2 border border-[#E7E4DC] bg-white px-2.5 py-2 text-[9px] font-bold text-[#77766F] sm:px-3">
              <CalendarDays className="h-3.5 w-3.5 text-[#D52B2B]" />
              {formatToday()}
            </span>

            <Link
              href="/admin/articles/new"
              aria-label="Create new article"
              className="flex h-9 w-9 items-center justify-center bg-[#D52B2B] text-white transition hover:bg-[#B91C1C] sm:h-10 sm:w-10"
            >
              <Plus className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* TITLE */}

        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Dashboard<span className="text-[#D52B2B]">.</span>
            </h1>
            <p className="mt-1 text-[11px] text-slate-500">
              Your newsroom at a glance.
            </p>
          </div>

          <Link
            href="/admin/articles"
            className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#D52B2B] hover:underline"
          >
            All Articles
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* MAIN STATISTICS */}

        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Articles" value={totalArticles} icon={FileText} />
          <StatCard label="Published" value={published} icon={CheckCircle2} accent />
          <StatCard label="Drafts" value={drafts} icon={PenLine} />
          <StatCard label="Scheduled" value={scheduled} icon={Clock3} />
          <StatCard label="Total Views" value={totalViews} icon={Eye} accent />
          <StatCard label="Subscribers" value={newsletterCount} icon={Mail} />
        </section>

        {/* ANALYTICS */}

        <section className="mt-6 grid min-w-0 gap-3 lg:grid-cols-2">

          {/* ARTICLE STATUS */}

          <div className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Article Overview</h2>
                <p className="mt-1 text-[10px] text-slate-500">
                  Content distribution by status
                </p>
              </div>
              <BarChart3 className="h-4 w-4 text-[#D52B2B]" />
            </div>

            <div className="mt-5 flex h-2.5 w-full overflow-hidden bg-slate-100">
              {publicationStats.map((item) => (
                <div
                  key={item.label}
                  title={`${item.label}: ${item.value}`}
                  style={{
                    width: `${
                      totalArticles
                        ? (item.value / totalArticles) * 100
                        : 0
                    }%`,
                    backgroundColor: item.color,
                  }}
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {publicationStats.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2"
                      style={{ backgroundColor: item.color }}
                    />
                    <p className="text-[9px] text-slate-500">{item.label}</p>
                  </div>
                  <p className="mt-1 text-xl font-bold tabular-nums">
                    {item.value.toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* MOST READ */}

          <div className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Most Read Stories</h2>
                <p className="mt-1 text-[10px] text-slate-500">
                  Top articles by views
                </p>
              </div>
              <TrendingUp className="h-4 w-4 text-[#D52B2B]" />
            </div>

            {mostRead.length ? (
              <div className="mt-5 space-y-4">
                {mostRead.map((article, index) => {
                  const views = article.views ?? 0;

                  return (
                    <div key={article.id}>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <Link
                          href={`/story/${article.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="line-clamp-1 min-w-0 text-xs font-semibold hover:text-[#D52B2B]"
                        >
                          <span className="mr-2 text-[#D52B2B]">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          {article.title}
                        </Link>

                        <span className="shrink-0 text-[10px] text-slate-500">
                          {views.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="h-1.5 bg-slate-100">
                        <div
                          className="h-full bg-[#D52B2B]"
                          style={{ width: `${(views / maxViews) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyMessage message="No reading data available." />
            )}
          </div>
        </section>

        {/* RECENT ARTICLES */}

        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold">Recent Articles</h2>
            <Link
              href="/admin/articles"
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#D52B2B] hover:underline"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="border border-[#E7E4DC] bg-white">
            {recentArticles.length ? (
              recentArticles.map((article, index) => (
                <div
                  key={article.id}
                  className="grid gap-2 border-b border-[#E7E4DC] p-3 last:border-0 hover:bg-[#FAFAF8] sm:grid-cols-[30px_minmax(0,1fr)_100px_90px] sm:items-center sm:gap-3 sm:px-4"
                >
                  <span className="text-[10px] font-bold text-[#D52B2B]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-xs font-semibold">
                      {article.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
                      <span className="text-[#D52B2B]">
                        {getCategoryName(article.categories)}
                      </span>
                      <span>·</span>
                      <span>
                        {(article.views ?? 0).toLocaleString("en-IN")} views
                      </span>
                      {article.is_featured && <span>· Featured</span>}
                      {article.is_trending && <span>· Trending</span>}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:contents">
                    <StatusBadge status={article.status} />

                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="inline-flex h-8 items-center gap-1.5 border border-slate-200 px-3 text-[9px] font-semibold hover:border-[#D52B2B] hover:text-[#D52B2B]"
                    >
                      Edit
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <EmptyMessage message="No articles created yet." />
            )}
          </div>
        </section>

        {/* EDITORIAL OVERVIEW */}

        <section className="mt-7">
          <h2 className="mb-3 text-base font-bold">Editorial Overview</h2>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            <SmallMetric label="Featured" value={featured} icon={Star} />
            <SmallMetric label="Trending" value={trendingCount} icon={Flame} />
            <SmallMetric label="Daily Angle" value={dailyAngleCount} icon={Target} />
            <SmallMetric label="Authors" value={authorsCount} icon={Users} />
            <SmallMetric label="Categories" value={categoriesCount} icon={FolderOpen} />
          </div>
        </section>

        {/* TRENDING STORIES */}

        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">Trending Stories</h2>
            <Flame className="h-4 w-4 text-[#D52B2B]" />
          </div>

          <div className="border border-[#E7E4DC] bg-white">
            {trending.length ? (
              trending.map((article, index) => (
                <Link
                  key={article.id}
                  href={`/story/${article.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 border-b border-[#E7E4DC] p-3 last:border-0 hover:bg-[#FAFAF8] sm:px-4"
                >
                  <span className="text-sm font-bold text-[#D52B2B]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold">
                      {article.title}
                    </p>
                    <p className="mt-1 text-[9px] text-slate-500">
                      {getCategoryName(article.categories)} ·{" "}
                      {(article.views ?? 0).toLocaleString("en-IN")} views
                    </p>
                  </div>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))
            ) : (
              <EmptyMessage message="No trending stories available." />
            )}
          </div>
        </section>

        {/* EDITORIAL FOCUS */}

        <section className="mt-7 grid gap-3 sm:grid-cols-2">
          <FocusCard
            label="Latest Published"
            title={latestPublished?.title ?? "No published story yet"}
            href={
              latestPublished
                ? `/story/${latestPublished.slug}`
                : "/admin/articles"
            }
            action="Open Story"
            light
          />

          <FocusCard
            label="Daily Angle"
            title={dailyAngle?.title ?? "No Daily Angle selected"}
            href="/admin/editorial/daily-angle"
            action="Manage Daily Angle"
          />
        </section>

        {/* QUICK ACCESS */}

        <section className="mt-7">
          <h2 className="mb-3 text-base font-bold">Quick Access</h2>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <QuickLink href="/admin/authors" label="Authors" icon={Users} />
            <QuickLink href="/admin/categories" label="Categories" icon={FolderOpen} />
            <QuickLink href="/admin/visual-stories" label="Visual Stories" icon={Eye} />
            <QuickLink href="/admin/editorial/queue" label="Editorial Queue" icon={Clock3} />
            <QuickLink href="/admin/epaper" label="E-Paper" icon={FileText} />
            <QuickLink href="/admin/newsletter" label="Newsletter" icon={Mail} />
          </div>
        </section>

        <footer className="mt-7 flex justify-between gap-3 border-t border-[#E7E4DC] pt-4 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          <span>The Next Angle</span>
          <span>Editorial Workspace</span>
        </footer>
      </div>
    </main>
  );
}

/* LOADING SKELETON */

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200/70 ${className}`} />
  );
}

function DashboardSkeleton() {
  return (
    <main className="min-h-screen bg-[#F7F6F2]">
      <div className="mx-auto max-w-[1340px] px-3 py-3 sm:px-5 sm:py-4 lg:px-7">

        {/* SAME HEADER */}

        <header className="mb-5 flex items-center justify-between gap-3 border-b border-[#E7E4DC] pb-3 sm:mb-6">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              THE NEXT ANGLE
            </p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#77766F]">
              Editorial Workspace
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-28 sm:h-10 sm:w-32" />
            <Skeleton className="h-9 w-9 sm:h-10 sm:w-10" />
          </div>
        </header>

        {/* TITLE */}

        <div className="mb-5">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-2 h-3 w-48" />
        </div>

        {/* STATS */}

        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="border border-[#E7E4DC] bg-white p-3 sm:p-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-4 h-7 w-16" />
            </div>
          ))}
        </section>

        {/* ANALYTICS */}

        <section className="mt-6 grid gap-3 lg:grid-cols-2">
          {[0, 1].map((item) => (
            <div key={item} className="border border-[#E7E4DC] bg-white p-4 sm:p-5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="mt-2 h-3 w-44" />
              <Skeleton className="mt-6 h-2.5 w-full" />

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index}>
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="mt-2 h-6 w-10" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* RECENT ARTICLES */}

        <section className="mt-7">
          <Skeleton className="mb-3 h-5 w-36" />

          <div className="border border-[#E7E4DC] bg-white">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="border-b border-[#E7E4DC] p-4">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="mt-2 h-3 w-32" />
              </div>
            ))}
          </div>
        </section>

        {/* EDITORIAL METRICS */}

        <section className="mt-7">
          <Skeleton className="mb-3 h-5 w-40" />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="border border-[#E7E4DC] bg-white p-4">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="mt-4 h-6 w-12" />
                <Skeleton className="mt-2 h-3 w-20" />
              </div>
            ))}
          </div>
        </section>

        {/* TRENDING */}

        <section className="mt-7">
          <Skeleton className="mb-3 h-5 w-36" />

          <div className="border border-[#E7E4DC] bg-white">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex gap-3 border-b border-[#E7E4DC] p-4">
                <Skeleton className="h-5 w-5 shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="mt-2 h-3 w-28" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FOCUS CARDS */}

        <section className="mt-7 grid gap-3 sm:grid-cols-2">
          {[0, 1].map((item) => (
            <div key={item} className="border border-[#E7E4DC] bg-white p-5">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="mt-5 h-5 w-3/4" />
              <Skeleton className="mt-2 h-3 w-2/3" />
              <Skeleton className="mt-5 h-8 w-24" />
            </div>
          ))}
        </section>

        {/* QUICK LINKS */}

        <section className="mt-7">
          <Skeleton className="mb-3 h-5 w-28" />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

/* REUSABLE COMPONENTS */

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
        <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#D52B2B]" />
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-semibold text-slate-500">{label}</p>
        <Icon className={`h-4 w-4 shrink-0 ${accent ? "text-[#D52B2B]" : "text-slate-400"}`} />
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function SmallMetric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <div className="flex items-center gap-3 border border-[#E7E4DC] bg-white p-3 sm:p-4">
      <Icon className="h-4 w-4 shrink-0 text-[#D52B2B]" />
      <div className="min-w-0">
        <p className="text-lg font-bold tabular-nums">
          {value.toLocaleString("en-IN")}
        </p>
        <p className="text-[10px] text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Article["status"] }) {
  const styles: Record<Article["status"], string> = {
    published: "bg-emerald-50 text-emerald-700",
    draft: "bg-amber-50 text-amber-700",
    scheduled: "bg-blue-50 text-blue-700",
    archived: "bg-slate-100 text-slate-600",
  };

  return (
    <span className={`inline-flex px-2 py-1 text-[9px] font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

function FocusCard({
  label,
  title,
  href,
  action,
  light = false,
}: {
  label: string;
  title: string;
  href: string;
  action: string;
  light?: boolean;
}) {
  return (
    <div className={`flex min-h-[150px] flex-col justify-between p-4 sm:p-5 ${light ? "border border-[#E7E4DC] bg-white" : "bg-[#24262B] text-white"}`}>
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#D52B2B]">
          {label}
        </p>
        <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-5">
          {title}
        </h3>
      </div>

      <Link
        href={href}
        className={`mt-4 inline-flex w-fit items-center gap-1 text-[10px] font-semibold ${light ? "text-slate-600 hover:text-[#D52B2B]" : "text-white/70 hover:text-white"}`}
      >
        {action}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

function QuickLink({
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
      className="flex min-h-11 items-center justify-between gap-2 border border-[#E7E4DC] bg-white px-3 text-xs font-semibold transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
    </Link>
  );
}

function EmptyMessage({ message }: { message: string }) {
  return (
    <p className="px-4 py-8 text-center text-xs text-slate-400">
      {message}
    </p>
  );
}

/* HELPERS */

function getCategoryName(categories: Article["categories"]) {
  if (Array.isArray(categories)) {
    return categories[0]?.name ?? "Uncategorized";
  }

  return categories?.name ?? "Uncategorized";
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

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
