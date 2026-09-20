import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  FileText,
  Clock3,
  CheckCircle2,
  Users,
  FolderOpen,
  Mail,
  Eye,
  Flame,
  Star,
  Target,
  Plus,
  CalendarDays,
  Activity,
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

  /* =========================================================
     ARTICLE STATS
  ========================================================= */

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

  /* =========================================================
     EDITORIAL SNAPSHOT
  ========================================================= */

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

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">

        {/* =====================================================
            PREMIUM HERO
        ===================================================== */}

        <section className="border-b-2 border-[#0A0A0A] pb-6">

          {/* TOP META BAR */}

          <div className="mb-7 flex flex-col justify-between gap-3 border-b border-[#0A0A0A]/10 pb-4 sm:flex-row sm:items-center">

            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

              <span className="text-[9px] font-black uppercase tracking-[0.24em]">
                The Next Angle
              </span>

              <span className="hidden h-px w-8 bg-[#0A0A0A]/20 sm:block" />

              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.2em] text-[#999] sm:block">
                Editorial Command Center
              </span>
            </div>

            <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.12em] text-[#888]">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatToday()}
            </div>

          </div>

          {/* HERO GRID */}

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">

            {/* LEFT */}

            <div>

              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                Editorial Workspace
              </p>

              <h1 className="max-w-4xl text-6xl font-black leading-[0.88] tracking-[-0.075em] sm:text-7xl lg:text-[92px]">
                Dashboard
              </h1>

              <p className="mt-6 max-w-2xl text-sm leading-7 text-[#666] sm:text-[15px]">
                Your editorial workspace at a glance. Track
                stories, publication flow, readership and
                everything moving across The Next Angle.
              </p>

            </div>

            {/* RIGHT EDITORIAL VISUAL */}

            <div className="relative min-h-[190px] overflow-hidden bg-[#0A0A0A] p-6 text-white sm:min-h-[220px]">

              {/* RED BLOCK */}

              <div className="absolute -right-4 -top-5 h-28 w-28 bg-[#F22B2B]" />

              <div className="absolute right-0 top-0 h-20 w-20 border-l border-b border-white/10" />

              {/* PAPER / NEWSROOM SHAPES */}

              <div className="absolute bottom-5 right-7 h-24 w-[72%] rotate-[-4deg] border border-white/15 bg-[#151515]" />

              <div className="absolute bottom-8 right-10 h-24 w-[72%] rotate-[2deg] border border-white/10 bg-[#202020]" />

              <div className="relative z-10 flex h-full flex-col justify-between">

                <div className="flex items-start justify-between">

                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                      TNA
                    </p>

                    <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
                      Newsroom / Live
                    </p>
                  </div>

                  <Activity className="h-5 w-5 text-white/40" />
                </div>

                <div className="relative max-w-sm">

                  <p className="font-serif text-xl italic leading-7 text-white/90 sm:text-2xl">
                    “See the story differently.”
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 bg-[#F22B2B]" />
                    <span className="text-[8px] font-bold uppercase tracking-[0.18em] text-white/40">
                      Editorial Desk
                    </span>
                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* HERO ACTION ROW */}

          <div className="mt-7 flex flex-col justify-between gap-5 border-t border-[#0A0A0A]/10 pt-5 sm:flex-row sm:items-center">

            <div className="flex flex-col gap-2 sm:flex-row">

              <Link
                href="/admin/articles/new"
                className="group inline-flex h-11 items-center justify-center gap-2 bg-[#F22B2B] px-5 text-[9px] font-black uppercase tracking-[0.14em] text-white transition-all hover:bg-[#0A0A0A]"
              >
                <Plus className="h-4 w-4" />
                New Article
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                href="/admin/editorial/queue"
                className="inline-flex h-11 items-center justify-center gap-2 border border-[#0A0A0A]/20 bg-white px-5 text-[9px] font-black uppercase tracking-[0.14em] transition-all hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
              >
                <FileText className="h-3.5 w-3.5" />
                Editorial Queue
              </Link>

            </div>

            <div className="flex max-w-md items-start gap-3">

              <span className="mt-1 h-10 w-[2px] shrink-0 bg-[#F22B2B]" />

              <p className="font-serif text-sm italic leading-6 text-[#555]">
                Journalism is not just about publishing
                stories. It is about finding the angle
                others missed.
              </p>

              <ArrowUpRight className="mt-1 hidden h-5 w-5 shrink-0 sm:block" />

            </div>

          </div>

        </section>

        {/* =====================================================
            KPI STRIP
        ===================================================== */}

        <section className="mt-6 grid border border-[#0A0A0A]/10 bg-white sm:grid-cols-2 lg:grid-cols-5">

          <DashboardMetric
            label="Total Stories"
            value={totalArticles}
            description="Editorial inventory"
            icon={FileText}
            accent
          />

          <DashboardMetric
            label="Published"
            value={publishedArticles}
            description="Live on site"
            icon={CheckCircle2}
          />

          <DashboardMetric
            label="Drafts"
            value={draftArticles}
            description="In production"
            icon={FileText}
          />

          <DashboardMetric
            label="Scheduled"
            value={scheduledArticles}
            description="Upcoming stories"
            icon={Clock3}
            accent
          />

          <DashboardMetric
            label="Total Views"
            value={totalViews}
            description="Across all stories"
            icon={Eye}
          />

        </section>

        {/* =====================================================
            QUICK ACTIONS + EDITORIAL OVERVIEW
        ===================================================== */}

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.55fr_0.75fr]">

          {/* QUICK ACTIONS */}

          <div className="border border-[#0A0A0A]/10 bg-white">

            <div className="flex items-center justify-between border-b border-[#0A0A0A]/10 px-5 py-4 sm:px-6">

              <SectionLabel
                eyebrow="Workspace"
                title="Quick Actions"
              />

              <span className="hidden text-[8px] font-bold uppercase tracking-[0.16em] text-[#AAA] sm:block">
                Editorial tools
              </span>

            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4">

              <QuickAction
                href="/admin/articles/new"
                icon={Plus}
                title="New Article"
                description="Create a new story"
                primary
              />

              <QuickAction
                href="/admin/articles"
                icon={FileText}
                title="Articles"
                description="Manage all stories"
              />

              <QuickAction
                href="/admin/authors"
                icon={Users}
                title="Authors"
                description="Manage contributors"
              />

              <QuickAction
                href="/admin/categories"
                icon={FolderOpen}
                title="Categories"
                description="Organize sections"
              />

            </div>

          </div>

          {/* EDITORIAL OVERVIEW */}

          <div className="bg-[#0A0A0A] text-white">

            <div className="border-b border-white/10 px-5 py-4 sm:px-6">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                Editorial Overview
              </p>

              <h2 className="mt-1 text-xl font-black tracking-[-0.03em]">
                Today at a glance
              </h2>
            </div>

            <div className="grid grid-cols-2">

              <DarkMetric
                label="Featured"
                value={featuredArticles}
                icon={Star}
              />

              <DarkMetric
                label="Trending"
                value={trendingArticles}
                icon={Flame}
                accent
              />

              <DarkMetric
                label="Daily Angle"
                value={dailyArticles}
                icon={Target}
                accent
              />

              <DarkMetric
                label="Subscribers"
                value={newsletterCount}
                icon={Mail}
              />

            </div>

            <Link
              href="/admin/editorial/queue"
              className="group flex items-center justify-between border-t border-white/10 px-5 py-4 text-[8px] font-bold uppercase tracking-[0.14em] text-white/45 transition-colors hover:text-[#F22B2B] sm:px-6"
            >
              Open Editorial Queue
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>

          </div>

        </section>

        {/* =====================================================
            PUBLICATION PIPELINE
        ===================================================== */}

        <section className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">

          <div className="border border-[#0A0A0A]/10 bg-white">

            <div className="border-b border-[#0A0A0A]/10 px-5 py-5 sm:px-6">

              <SectionLabel
                eyebrow="Workflow"
                title="Publication Pipeline"
              />

            </div>

            <div className="grid sm:grid-cols-3">

              <PipelineItem
                label="Drafts"
                value={draftArticles}
                icon={Clock3}
                href="/admin/articles?status=draft"
              />

              <PipelineItem
                label="Scheduled"
                value={scheduledArticles}
                icon={Clock3}
                href="/admin/articles?status=scheduled"
                accent
              />

              <PipelineItem
                label="Published"
                value={publishedArticles}
                icon={CheckCircle2}
                href="/admin/articles?status=published"
              />

            </div>

          </div>

          <div className="border border-[#0A0A0A]/10 bg-white">

            <div className="border-b border-[#0A0A0A]/10 px-5 py-5 sm:px-6">

              <SectionLabel
                eyebrow="Audience"
                title="Publication Reach"
              />

            </div>

            <div className="grid grid-cols-2">

              <AudienceMetric
                icon={Users}
                label="Authors"
                value={authorsCount}
              />

              <AudienceMetric
                icon={FolderOpen}
                label="Categories"
                value={categoriesCount}
              />

              <AudienceMetric
                icon={Mail}
                label="Subscribers"
                value={newsletterCount}
              />

              <AudienceMetric
                icon={Eye}
                label="Views"
                value={totalViews}
              />

            </div>

          </div>

        </section>

        {/* =====================================================
            EDITORIAL SIGNALS
        ===================================================== */}

        <section className="mt-9">

          <SectionLabel
            eyebrow="Editorial Signals"
            title="What's Happening Now"
          />

          <div className="mt-5 grid gap-4 md:grid-cols-3">

            <SignalCard
              label="Featured Stories"
              value={featuredArticles}
              description="Stories selected for priority placement."
              icon={Star}
            />

            <SignalCard
              label="Trending Stories"
              value={trendingArticles}
              description="Stories currently marked as trending."
              icon={Flame}
              accent
            />

            <SignalCard
              label="Daily Angle"
              value={dailyArticles}
              description="Stories currently carrying the Daily Angle."
              icon={Target}
              accent
            />

          </div>

        </section>

        {/* =====================================================
            READER INTELLIGENCE
        ===================================================== */}

        <section className="mt-9">

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

            <SectionLabel
              eyebrow="Reader Intelligence"
              title="What Readers Are Reading"
            />

            <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
              <span className="h-1.5 w-1.5 bg-[#F22B2B]" />
              Live editorial signals
            </div>

          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">

            {/* MOST READ */}

            <ReaderPanel
              dark={false}
              eyebrow="Most Read"
              title="Popular Stories"
              meta="Ranked by views"
            >

              {mostReadArticles.length > 0 ? (
                mostReadArticles.map((article, index) => {

                  const category = Array.isArray(
                    article.categories
                  )
                    ? article.categories[0]
                    : article.categories;

                  return (
                    <ReaderRow
                      key={article.id}
                      index={index}
                      title={article.title}
                      category={category?.name ?? "Story"}
                      metric={`${(
                        article.views ?? 0
                      ).toLocaleString()} views`}
                      href={`/story/${article.slug}`}
                    />
                  );
                })
              ) : (
                <EmptyAnalytics />
              )}

            </ReaderPanel>

            {/* TRENDING */}

            <ReaderPanel
              dark
              eyebrow="Trending Now"
              title="Stories Gaining Attention"
              meta="Smart ranking"
            >

              {trendingList.length > 0 ? (
                trendingList.map((article, index) => {

                  const category = Array.isArray(
                    article.categories
                  )
                    ? article.categories[0]
                    : article.categories;

                  return (
                    <ReaderRow
                      key={article.id}
                      index={index}
                      title={article.title}
                      category={category?.name ?? "Story"}
                      metric={`${(
                        article.views ?? 0
                      ).toLocaleString()} views`}
                      href={`/story/${article.slug}`}
                      dark
                      badge={
                        article.is_trending
                          ? "Trending"
                          : "Rising"
                      }
                    />
                  );
                })
              ) : (
                <EmptyAnalytics dark />
              )}

            </ReaderPanel>

          </div>

        </section>

        {/* =====================================================
            RECENT STORIES
        ===================================================== */}

        <section className="mt-9">

          <div className="flex flex-col justify-between gap-3 border-b border-[#0A0A0A]/15 pb-4 sm:flex-row sm:items-end">

            <SectionLabel
              eyebrow="Content"
              title="Recent Stories"
            />

            <Link
              href="/admin/articles"
              className="group flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#777] hover:text-[#F22B2B]"
            >
              View all
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </Link>

          </div>

          <div className="mt-5 border border-[#0A0A0A]/10 bg-white">

            {recentArticles.length > 0 ? (
              recentArticles.map((article, index) => {

                const category = Array.isArray(
                  article.categories
                )
                  ? article.categories[0]
                  : article.categories;

                return (
                  <div
                    key={article.id}
                    className="group grid gap-4 border-b border-[#0A0A0A]/10 px-5 py-5 last:border-0 transition-colors hover:bg-[#FAF9F6] sm:px-6 lg:grid-cols-[50px_minmax(0,1fr)_140px_130px]"
                  >

                    <span className="text-[10px] font-black text-[#F22B2B]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0">

                      <h3 className="line-clamp-2 text-sm font-bold leading-5 transition-colors group-hover:text-[#F22B2B]">
                        {article.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2">

                        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#F22B2B]">
                          {category?.name ?? "Uncategorized"}
                        </span>

                        <span className="text-[#CCC]">
                          •
                        </span>

                        <span className="text-[10px] text-[#999]">
                          {(article.views ?? 0).toLocaleString()} views
                        </span>

                        {article.is_featured && (
                          <SmallTag label="Featured" />
                        )}

                        {article.is_trending && (
                          <SmallTag label="Trending" />
                        )}

                        {article.is_daily && (
                          <SmallTag label="Daily Angle" />
                        )}

                      </div>

                    </div>

                    <div className="flex items-center lg:justify-center">
                      <StatusBadge status={article.status} />
                    </div>

                    <div className="flex items-center lg:justify-end">

                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        className="inline-flex items-center gap-2 border border-[#0A0A0A]/15 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
                      >
                        Edit
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>

                    </div>

                  </div>
                );
              })
            ) : (
              <EmptyState />
            )}

          </div>

        </section>

        {/* =====================================================
            EDITORIAL FOCUS
        ===================================================== */}

        <section className="mt-9 grid gap-4 lg:grid-cols-2">

          {/* LATEST */}

          <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-white p-6 sm:p-7">

            <div className="absolute right-0 top-0 h-20 w-20 border-l border-b border-[#0A0A0A]/10" />

            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
              Latest Published
            </p>

            <h3 className="mt-4 max-w-2xl text-2xl font-black leading-8 tracking-[-0.035em]">
              {latestPublishedArticle?.title ??
                "No published stories yet"}
            </h3>

            {latestPublishedArticle && (
              <>
                <p className="mt-2 text-xs text-[#888]">
                  Published{" "}
                  {formatDate(
                    latestPublishedArticle.published_at ??
                      latestPublishedArticle.created_at
                  )}
                </p>

                <Link
                  href={`/story/${latestPublishedArticle.slug}`}
                  target="_blank"
                  className="group mt-7 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] hover:text-[#F22B2B]"
                >
                  Read Story
                  <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </>
            )}

          </div>

          {/* DAILY ANGLE */}

          <div className="relative overflow-hidden bg-[#0A0A0A] p-6 text-white sm:p-7">

            <div className="absolute right-0 top-0 h-28 w-28 border-l border-b border-white/10" />

            <div className="relative z-10 flex items-start justify-between gap-4">

              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Daily Angle
                </p>

                <h3 className="mt-4 max-w-xl text-2xl font-black leading-8 tracking-[-0.035em]">
                  {dailyAngleArticle?.title ??
                    "No Daily Angle selected"}
                </h3>

              </div>

              <Target className="h-5 w-5 shrink-0 text-[#F22B2B]" />

            </div>

            <p className="relative z-10 mt-3 max-w-xl text-xs leading-6 text-white/45">
              {dailyAngleArticle
                ? "Your current Daily Angle story is live."
                : "Select a published story as the Daily Angle."}
            </p>

            <Link
              href="/admin/editorial/daily-angle"
              className="relative z-10 mt-6 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-white hover:text-[#F22B2B]"
            >
              Manage Daily Angle
              <ArrowUpRight className="h-3 w-3" />
            </Link>

          </div>

        </section>

        <footer className="mt-12 flex flex-col justify-between gap-2 border-t border-[#0A0A0A]/10 pt-5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#AAA] sm:flex-row">
          <span>The Next Angle</span>
          <span>Editorial Command Center · v1.0</span>
        </footer>

        <div className="h-8" />

      </div>
    </main>
  );
}

/* =========================================================
   COMPONENTS
========================================================= */

function DashboardMetric({
  label,
  value,
  description,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  description: string;
  icon: typeof FileText;
  accent?: boolean;
}) {
  return (
    <div className="relative border-b border-[#0A0A0A]/10 px-5 py-5 last:border-b-0 sm:px-6 lg:border-b-0 lg:border-r lg:last:border-r-0">

      {accent && (
        <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
      )}

      <div className="flex items-start justify-between gap-4">

        <div>

          <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#999]">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
            {value.toLocaleString()}
          </p>

          <p className="mt-1.5 text-[8px] font-medium uppercase tracking-[0.1em] text-[#AAA]">
            {description}
          </p>

        </div>

        <Icon
          className={`h-4.5 w-4.5 shrink-0 ${
            accent ? "text-[#F22B2B]" : "text-[#999]"
          }`}
        />

      </div>

    </div>
  );
}

function SectionLabel({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div>
      <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
        {eyebrow}
      </p>

      <h2 className="mt-1 text-xl font-black tracking-[-0.035em]">
        {title}
      </h2>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  title,
  description,
  primary = false,
}: {
  href: string;
  icon: typeof FileText;
  title: string;
  description: string;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative border-b border-r border-[#0A0A0A]/10 px-5 py-6 transition-all last:border-r-0 sm:px-6 lg:border-b-0 ${
        primary
          ? "bg-[#F22B2B] text-white hover:bg-[#0A0A0A]"
          : "bg-white hover:bg-[#FAF9F6]"
      }`}
    >

      <div className="flex items-start justify-between">

        <Icon
          className={`h-5 w-5 ${
            primary ? "text-white" : "text-[#0A0A0A]"
          }`}
        />

        <ArrowUpRight
          className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            primary ? "text-white/70" : "text-[#999]"
          }`}
        />

      </div>

      <h3 className="mt-8 text-sm font-black">
        {title}
      </h3>

      <p
        className={`mt-1 text-[9px] leading-5 ${
          primary ? "text-white/65" : "text-[#999]"
        }`}
      >
        {description}
      </p>

    </Link>
  );
}

function DarkMetric({
  label,
  value,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  icon: typeof Star;
  accent?: boolean;
}) {
  return (
    <div className="border-b border-r border-white/10 px-5 py-5 sm:px-6">

      <div className="flex items-center justify-between">

        <Icon
          className={`h-4 w-4 ${
            accent ? "text-[#F22B2B]" : "text-white/40"
          }`}
        />

        <span className="text-[7px] font-bold uppercase tracking-[0.12em] text-white/20">
          TNA
        </span>

      </div>

      <p className="mt-4 text-2xl font-black">
        {value.toLocaleString()}
      </p>

      <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-white/35">
        {label}
      </p>

    </div>
  );
}

function PipelineItem({
  label,
  value,
  icon: Icon,
  href,
  accent = false,
}: {
  label: string;
  value: number;
  icon: typeof Clock3;
  href: string;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group border-b border-[#0A0A0A]/10 px-5 py-6 transition-colors hover:bg-[#FAF9F6] sm:px-6 sm:last:border-b-0 md:border-r md:last:border-r-0"
    >

      <div className="flex items-center justify-between">

        <div>

          <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#999]">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black tracking-[-0.04em]">
            {value.toLocaleString()}
          </p>

        </div>

        <Icon
          className={`h-5 w-5 ${
            accent ? "text-[#F22B2B]" : "text-[#999]"
          }`}
        />

      </div>

      <div className="mt-5 flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.12em] text-[#999] group-hover:text-[#F22B2B]">
        Manage
        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
      </div>

    </Link>
  );
}

function AudienceMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <div className="border-b border-r border-[#0A0A0A]/10 px-5 py-5 last:border-r-0 sm:px-6">

      <Icon className="h-4 w-4 text-[#F22B2B]" />

      <p className="mt-3 text-2xl font-black">
        {value.toLocaleString()}
      </p>

      <p className="mt-1 text-[8px] font-black uppercase tracking-[0.12em] text-[#999]">
        {label}
      </p>

    </div>
  );
}

function SignalCard({
  label,
  value,
  description,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  description: string;
  icon: typeof Star;
  accent?: boolean;
}) {
  return (
    <div className="group relative border border-[#0A0A0A]/10 bg-white p-6 transition-colors hover:bg-[#0A0A0A] hover:text-white">

      <span
        className={`absolute left-0 top-0 h-full w-[2px] ${
          accent ? "bg-[#F22B2B]" : "bg-[#0A0A0A]/10 group-hover:bg-[#F22B2B]"
        }`}
      />

      <div className="flex items-start justify-between">

        <div>

          <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#999] group-hover:text-white/40">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black">
            {value.toLocaleString()}
          </p>

        </div>

        <Icon
          className={`h-5 w-5 ${
            accent
              ? "text-[#F22B2B]"
              : "text-[#999] group-hover:text-[#F22B2B]"
          }`}
        />

      </div>

      <p className="mt-4 text-xs leading-5 text-[#888] group-hover:text-white/45">
        {description}
      </p>

    </div>
  );
}

function ReaderPanel({
  dark = false,
  eyebrow,
  title,
  meta,
  children,
}: {
  dark?: boolean;
  eyebrow: string;
  title: string;
  meta: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`overflow-hidden border ${
        dark
          ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
          : "border-[#0A0A0A]/10 bg-white"
      }`}
    >

      <div
        className={`flex items-start justify-between border-b px-5 py-5 ${
          dark
            ? "border-white/10"
            : "border-[#0A0A0A]/10"
        }`}
      >

        <div>

          <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
            {eyebrow}
          </p>

          <h3 className="mt-1 text-xl font-black tracking-[-0.03em]">
            {title}
          </h3>

        </div>

        <span
          className={`text-[8px] font-black uppercase tracking-[0.14em] ${
            dark ? "text-white/30" : "text-[#999]"
          }`}
        >
          {meta}
        </span>

      </div>

      <div>
        {children}
      </div>

    </div>
  );
}

function ReaderRow({
  index,
  title,
  category,
  metric,
  href,
  dark = false,
  badge,
}: {
  index: number;
  title: string;
  category: string;
  metric: string;
  href: string;
  dark?: boolean;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      target="_blank"
      className={`group flex items-center gap-4 border-b px-5 py-4 last:border-b-0 ${
        dark
          ? "border-white/10 hover:bg-white/[0.03]"
          : "border-[#0A0A0A]/10 hover:bg-[#FAF9F6]"
      }`}
    >

      <span
        className={`w-6 shrink-0 text-lg font-black ${
          dark
            ? "text-white/15 group-hover:text-[#F22B2B]"
            : "text-[#0A0A0A]/15 group-hover:text-[#F22B2B]"
        }`}
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="min-w-0 flex-1">

        <h4 className="line-clamp-2 text-sm font-bold leading-5 group-hover:text-[#F22B2B]">
          {title}
        </h4>

        <div className="mt-1 flex items-center gap-2">

          <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#F22B2B]">
            {category}
          </span>

          <span
            className={
              dark ? "text-white/15" : "text-[#CCC]"
            }
          >
            •
          </span>

          <span
            className={`text-[9px] ${
              dark ? "text-white/35" : "text-[#999]"
            }`}
          >
            {metric}
          </span>

        </div>

      </div>

      {badge && (
        <span
          className={`hidden shrink-0 border px-2 py-1 text-[7px] font-black uppercase tracking-[0.1em] sm:block ${
            badge === "Trending"
              ? "border-[#F22B2B]/30 text-[#F22B2B]"
              : dark
              ? "border-white/10 text-white/30"
              : "border-[#0A0A0A]/10 text-[#999]"
          }`}
        >
          {badge}
        </span>
      )}

      <ArrowRight
        className={`hidden h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1 sm:block ${
          dark ? "text-white/20" : "text-[#CCC]"
        }`}
      />

    </Link>
  );
}

function SmallTag({
  label,
}: {
  label: string;
}) {
  return (
    <span className="border border-[#0A0A0A]/10 bg-[#FAF9F6] px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.08em] text-[#777]">
      {label}
    </span>
  );
}

function StatusBadge({
  status,
}: {
  status: "draft" | "scheduled" | "published" | "archived";
}) {
  const styles = {
    published:
      "border-[#F22B2B]/30 bg-[#F22B2B]/5 text-[#C21F1F]",
    scheduled:
      "border-[#0A0A0A]/15 bg-[#F7F5F0] text-[#555]",
    draft:
      "border-[#0A0A0A]/10 bg-[#FAF9F6] text-[#777]",
    archived:
      "border-[#999]/20 bg-[#999]/5 text-[#888]",
  };

  return (
    <span
      className={`inline-flex border px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function EmptyAnalytics({
  dark = false,
}: {
  dark?: boolean;
}) {
  return (
    <div className="px-5 py-12 text-center">

      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
        Analytics
      </p>

      <p
        className={`mx-auto mt-3 max-w-sm text-sm leading-6 ${
          dark ? "text-white/35" : "text-[#888]"
        }`}
      >
        Reader activity will appear here as stories
        receive views.
      </p>

    </div>
  );
}

function EmptyState() {
  return (
    <div className="px-5 py-16 text-center">

      <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
        <Plus className="h-5 w-5 text-[#F22B2B]" />
      </div>

      <h3 className="mt-5 text-lg font-bold">
        No articles yet
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#777]">
        Start building your publication by creating
        your first story.
      </p>

      <Link
        href="/admin/articles/new"
        className="mt-6 inline-flex bg-[#0A0A0A] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#F22B2B]"
      >
        Create Article
      </Link>

    </div>
  );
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
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());
}