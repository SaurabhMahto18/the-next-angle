
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import {
  ArrowRight,
  ArrowUpRight,
  Activity,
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
    console.error("Dashboard articles error:", articlesResult.error);
  }

  const articles = (articlesResult.data ?? []) as unknown as Article[];

  const mostRead =
    (mostReadResult ?? []) as unknown as AnalyticsArticle[];

  const trending =
    (trendingResult ?? []) as unknown as TrendingArticle[];

  // ARTICLE STATISTICS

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

  // RECENT ARTICLES

  const recentArticles = articles.slice(0, 6);

  // LATEST PUBLISHED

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

  // DAILY ANGLE

  const dailyAngle = articles.find(
    (article) =>
      article.is_daily && article.status === "published"
  );

  // PUBLICATION CHART DATA

  const publicationStats = [
    { label: "Published", value: published, color: "#F22B2B" },
    { label: "Drafts", value: drafts, color: "#171717" },
    { label: "Scheduled", value: scheduled, color: "#888888" },
    { label: "Archived", value: archived, color: "#D6D2CA" },
  ];

  const publicationMax = Math.max(totalArticles, 1);

  // MOST READ CHART DATA

  const maxViews = Math.max(
    ...mostRead.map((article) => article.views ?? 0),
    1
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-9 lg:py-9">

        {/* HEADER */}

        <header className="mb-9 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 bg-[#F22B2B]" />

            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">
                The Next Angle
              </p>

              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
                Editorial Command Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#777]">
            <CalendarDays className="h-4 w-4 text-[#F22B2B]" />
            {formatToday()}
          </div>
        </header>

        {/* DASHBOARD INTRODUCTION */}

        <section className="mb-10 flex flex-col gap-7 border-b border-black/10 pb-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
              Editorial Workspace / Overview
            </p>

            <h1 className="text-5xl font-black leading-[0.95] tracking-[-0.07em] sm:text-7xl">
              Dashboard<span className="text-[#F22B2B]">.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#777]">
              Your newsroom at a glance. Manage stories,
              understand your readers and keep your
              publication moving forward.
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 lg:w-auto lg:shrink-0">
            <Link
              href="/admin/articles/new"
              className="inline-flex h-12 flex-1 items-center justify-center gap-3 bg-[#F22B2B] px-5 text-[10px] font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-black sm:flex-none"
            >
              <Plus className="h-4 w-4" />
              Create New Article
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/admin/editorial/queue"
              className="inline-flex h-12 flex-1 items-center justify-center gap-3 border border-black/20 bg-white px-5 text-[10px] font-black uppercase tracking-[0.12em] transition-colors hover:bg-black hover:text-white sm:flex-none"
            >
              <Clock3 className="h-4 w-4" />
              Editorial Queue
            </Link>
          </div>
        </section>

        {/* PERFORMANCE STATISTICS */}

        <section className="mb-11">
          <SectionHeading
            eyebrow="Performance Overview"
            title="Your publication in numbers"
            subtitle="A quick look at your editorial performance."
          />

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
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

        <section className="mb-11">
          <SectionHeading
            eyebrow="Reader & Content Analytics"
            title="Publication Analytics"
            subtitle="Understand your content mix and the stories readers are opening."
          />

          <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-2">

            {/* PUBLICATION OVERVIEW */}

            <div className="min-w-0 border border-black/10 bg-white p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                    Content Breakdown
                  </p>

                  <h3 className="mt-2 text-lg font-black tracking-[-0.04em]">
                    Publication Overview
                  </h3>

                  <p className="mt-1 text-[10px] text-[#999]">
                    Current status of all articles
                  </p>
                </div>

                <BarChart3 className="h-5 w-5 shrink-0 text-[#F22B2B]" />
              </div>

              <div className="mt-7 flex items-end justify-between gap-3">
                <div>
                  <p className="text-4xl font-black tracking-[-0.06em]">
                    {totalArticles.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#999]">
                    Total Stories
                  </p>
                </div>

                <span className="text-[9px] text-[#999]">
                  All statuses
                </span>
              </div>

              <div
                className="mt-5 flex h-3 w-full overflow-hidden bg-[#F0EEE9]"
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
                      <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#999]">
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

            <div className="min-w-0 border border-black/10 bg-white p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                    Reader Activity
                  </p>

                  <h3 className="mt-2 text-lg font-black tracking-[-0.04em]">
                    Most Read Stories
                  </h3>

                  <p className="mt-1 text-[10px] text-[#999]">
                    Top five articles by recorded views
                  </p>
                </div>

                <TrendingUp className="h-5 w-5 shrink-0 text-[#F22B2B]" />
              </div>

              {mostRead.length > 0 ? (
                <div className="mt-7 space-y-5">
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
                            className="line-clamp-2 min-w-0 flex-1 text-xs font-bold leading-5 transition-colors hover:text-[#F22B2B]"
                          >
                            <span className="mr-2 text-[#F22B2B]">
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            {article.title}
                          </Link>

                          <span className="shrink-0 text-[10px] font-black tabular-nums">
                            {views.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="h-2 w-full bg-[#F0EEE9]">
                          <div
                            className="h-full bg-[#F22B2B]"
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

        <section className="mb-11">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading
              eyebrow="Content Management"
              title="Recent Articles"
              subtitle="Latest stories added to your newsroom."
            />

            <Link
              href="/admin/articles"
              className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              View All Articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 border border-black/10 bg-white">
            {recentArticles.length > 0 ? (
              recentArticles.map((article, index) => (
                <div
                  key={article.id}
                  className="group grid gap-3 border-b border-black/10 p-4 last:border-0 transition-colors hover:bg-[#FAF9F6] sm:px-5 lg:grid-cols-[35px_minmax(0,1fr)_110px_100px_90px]"
                >
                  <span className="text-[10px] font-black text-[#F22B2B]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-bold leading-5">
                      {article.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] text-[#999]">
                      <span className="font-bold uppercase tracking-[0.08em] text-[#F22B2B]">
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

                  <div className="flex items-center text-[9px] text-[#999]">
                    {formatDate(article.created_at)}
                  </div>

                  <div className="flex items-center">
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="inline-flex h-9 items-center gap-2 border border-black/15 px-3 text-[9px] font-black uppercase tracking-[0.1em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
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

        <section className="mb-11">
          <SectionHeading
            eyebrow="Editorial Overview"
            title="Your newsroom"
            subtitle="Monitor the key parts of your editorial operation."
          />

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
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

        <section className="mb-11">
          <SectionHeading
            eyebrow="Reader Intelligence"
            title="Trending Stories"
            subtitle="Stories selected by your existing smart trending system."
          />

          <div className="mt-5 border border-black/10 bg-white">
            {trending.length > 0 ? (
              trending.map((article, index) => (
                <Link
                  key={article.id}
                  href={`/story/${article.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 border-b border-black/10 p-4 last:border-0 transition-colors hover:bg-[#FAF9F6] sm:px-5"
                >
                  <span className="text-lg font-black text-[#F22B2B]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-xs font-bold leading-5 transition-colors group-hover:text-[#F22B2B] sm:text-sm">
                      {article.title}
                    </h3>

                    <p className="mt-1 text-[9px] text-[#999]">
                      {getCategoryName(article.categories)}
                      {" · "}
                      {(article.views ?? 0).toLocaleString("en-IN")} views
                    </p>
                  </div>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#AAA]" />
                </Link>
              ))
            ) : (
              <EmptyMessage message="No trending stories available yet." />
            )}
          </div>
        </section>

        {/* EDITORIAL FOCUS */}

        <section className="mb-11 grid gap-5 lg:grid-cols-2">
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

        <section className="mb-10">
          <SectionHeading
            eyebrow="Workspace"
            title="Quick Actions"
            subtitle="Direct access to your other editorial tools."
          />

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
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

        <footer className="flex flex-wrap justify-between gap-3 border-t border-black/10 pt-5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#AAA]">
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
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
        {eyebrow}
      </p>

      <h2 className="mt-1.5 text-xl font-black tracking-[-0.04em] sm:text-2xl">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-1.5 text-xs leading-5 text-[#888]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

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
    <div className="relative min-w-0 border border-black/10 bg-white p-4 sm:p-5">
      {accent && (
        <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-[8px] font-black uppercase tracking-[0.12em] text-[#999] sm:text-[9px]">
          {label}
        </p>

        <Icon
          className={`h-4 w-4 shrink-0 ${
            accent ? "text-[#F22B2B]" : "text-[#999]"
          }`}
        />
      </div>

      <p className="mt-4 text-3xl font-black tracking-[-0.06em] sm:text-4xl">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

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
    <div className="border border-black/10 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <Icon
          className={`h-4 w-4 ${
            accent ? "text-[#F22B2B]" : "text-[#999]"
          }`}
        />

        <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#BBB]">
          TNA
        </span>
      </div>

      <p className="mt-4 text-2xl font-black tracking-[-0.05em]">
        {value.toLocaleString("en-IN")}
      </p>

      <p className="mt-1 text-[8px] font-black uppercase tracking-[0.12em] text-[#999]">
        {label}
      </p>
    </div>
  );
}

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
      className="group flex min-h-[115px] flex-col justify-between border border-black/10 bg-white p-4 transition-colors hover:border-black hover:bg-[#0A0A0A] hover:text-white sm:min-h-[130px] sm:p-5"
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

function StatusBadge({
  status,
}: {
  status: Article["status"];
}) {
  const styles = {
    published: "border-red-200 bg-red-50 text-red-700",
    draft: "border-black/10 bg-[#F7F5F0] text-[#777]",
    scheduled: "border-blue-200 bg-blue-50 text-blue-700",
    archived: "border-black/10 bg-[#EEECE7] text-[#888]",
  };

  return (
    <span
      className={`inline-flex border px-2 py-1 text-[8px] font-black uppercase tracking-[0.08em] ${styles[status]}`}
    >
      {status}
    </span>
  );
}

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
      className={`flex min-h-[240px] flex-col justify-between p-6 sm:p-8 ${
        light
          ? "border border-black/10 bg-white"
          : "bg-[#0A0A0A] text-white"
      }`}
    >
      <div>
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
          {eyebrow}
        </p>

        <h3 className="mt-5 line-clamp-3 text-xl font-black leading-7 tracking-[-0.04em] sm:text-2xl">
          {title}
        </h3>

        <p
          className={`mt-3 text-[10px] leading-5 ${
            light ? "text-[#999]" : "text-white/45"
          }`}
        >
          {description}
        </p>
      </div>

      <Link
        href={href}
        className={`mt-6 inline-flex w-fit items-center gap-2 text-[9px] font-black uppercase tracking-[0.14em] transition-colors hover:text-[#F22B2B] ${
          light ? "text-black" : "text-white"
        }`}
      >
        {action}
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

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
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatToday() {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());
}
