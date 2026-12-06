
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  Plus,
  FileText,
  CheckCircle2,
  Archive,
  CalendarDays,
  PenLine,
  Sparkles,
  Database,
  type LucideIcon,
} from "lucide-react";

import ArticleTable from "@/app/admin/ArticleTable";
import { getAdminArticles } from "@/lib/articles";

/* SEO */

export const metadata: Metadata = {
  title: "Articles | TNA Admin",
  description:
    "Manage, organise, edit and publish articles from The Next Angle editorial content desk.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* PAGE */

export default function AdminArticlesPage() {
  return (
    <Suspense fallback={<ArticlesSkeleton />}>
      <ArticlesContent />
    </Suspense>
  );
}

/* ARTICLE DATA */

async function ArticlesContent() {
  const articles = await getAdminArticles();

  const draftCount = articles.filter(
    (article) => article.status === "draft"
  ).length;

  const scheduledCount = articles.filter(
    (article) => article.status === "scheduled"
  ).length;

  const publishedCount = articles.filter(
    (article) => article.status === "published"
  ).length;

  const archivedCount = articles.filter(
    (article) => article.status === "archived"
  ).length;

  const totalArticles = articles.length;

  const stats = [
    {
      label: "Total Stories",
      value: totalArticles,
      icon: FileText,
      accent: true,
    },
    {
      label: "Published",
      value: publishedCount,
      icon: CheckCircle2,
    },
    {
      label: "Drafts",
      value: draftCount,
      icon: PenLine,
    },
    {
      label: "Scheduled",
      value: scheduledCount,
      icon: CalendarDays,
    },
    {
      label: "Archived",
      value: archivedCount,
      icon: Archive,
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto w-full max-w-[1340px] min-w-0 px-3 py-3 sm:px-6 sm:py-4 lg:px-8">

      

        

        {/* PAGE TITLE AND ACTIONS */}

        <section className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Articles
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex">
            <ActionLink
              href="/admin/articles/ai-studio"
              icon={Sparkles}
              label="AI Studio"
              secondary
            />

            <ActionLink
              href="/admin/articles/bulk-import"
              icon={Database}
              label="Bulk Import"
              secondary
            />

            <ActionLink
              href="/admin/articles/new"
              icon={Plus}
              label="New Article"
            />
          </div>
        </section>

        {/* STATISTICS */}

        <section className="mb-6 grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 sm:gap-3 xl:grid-cols-5">
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              accent={stat.accent}
            />
          ))}
        </section>

        {/* ARTICLE TABLE */}

        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">All Articles</h2>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Search, filter and manage your stories.
              </p>
            </div>

            <span className="text-[10px] font-semibold text-slate-500">
              {totalArticles.toLocaleString("en-IN")} stories
            </span>
          </div>

          <div className="min-w-0 overflow-hidden border border-[#E7E4DC] bg-white">
            <ArticleTable articles={articles} />
          </div>
        </section>

        {/* FOOTER */}

        <footer className="mt-6 flex justify-between gap-2 border-t border-[#E7E4DC] pt-3 text-[8px] font-bold uppercase tracking-[0.13em] text-[#AAA]">
          <span>The Next Angle</span>
          <span>Content Desk</span>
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

function ArticlesSkeleton() {
  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-3 sm:px-6 sm:py-4 lg:px-8">

        {/* HEADER */}

        <header className="mb-5 flex items-center justify-between border-b border-[#E7E4DC] pb-3">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              THE NEXT ANGLE
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#8A887F]">
              Content Desk
            </p>
          </div>

          <Skeleton className="h-9 w-24" />
        </header>

        {/* TITLE */}

        <section className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Skeleton className="h-8 w-36" />
            <Skeleton className="mt-2 h-3 w-48" />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Skeleton className="h-10 w-full sm:w-28" />
            <Skeleton className="h-10 w-full sm:w-28" />
            <Skeleton className="col-span-2 h-10 w-full sm:col-span-1 sm:w-32" />
          </div>
        </section>

        {/* STATISTICS */}

        <section className="mb-6 grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 sm:gap-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="border border-[#E7E4DC] bg-white p-3 sm:p-4"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-4 h-7 w-14" />
            </div>
          ))}
        </section>

        {/* TABLE HEADER */}

        <section>
          <div className="mb-3 flex justify-between">
            <div>
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mt-2 h-3 w-48" />
            </div>
            <Skeleton className="h-3 w-20" />
          </div>

          {/* COMPACT FILTER SKELETON */}
          <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(130px,1fr))]">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>

          {/* TABLE SKELETON */}
          <div className="overflow-hidden border border-[#E7E4DC] bg-white">
            <div className="flex items-center justify-between border-b border-[#E7E4DC] bg-[#F7F6F2] p-3 sm:px-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
            </div>

            {/* Desktop table headings */}
            <div className="hidden grid-cols-5 gap-4 border-b border-[#E7E4DC] bg-[#FAFAF8] px-5 py-3 sm:grid">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-3 w-16" />
              ))}
            </div>

            {Array.from({ length: 7 }).map((_, index) => (
              <div
                key={index}
                className="grid gap-3 border-b border-[#E7E4DC] p-3 last:border-0 sm:grid-cols-5 sm:items-center sm:px-5 sm:py-4"
              >
                <div className="sm:col-span-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="mt-2 h-2.5 w-28" />
                </div>

                <div className="hidden sm:block">
                  <Skeleton className="h-3 w-20" />
                </div>

                <div className="hidden sm:block">
                  <Skeleton className="h-5 w-16" />
                </div>

                <div className="flex justify-between sm:justify-end">
                  <Skeleton className="h-5 w-16 sm:hidden" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

/* COMPONENTS */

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
        <p className="truncate text-[9px] font-bold text-slate-500">
          {label}
        </p>

        <Icon
          className={`h-4 w-4 shrink-0 ${
            accent ? "text-[#D52B2B]" : "text-slate-400"
          }`}
        />
      </div>

      <p className="mt-3 text-2xl font-black tracking-tight tabular-nums">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function ActionLink({
  href,
  icon: Icon,
  label,
  secondary = false,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  secondary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-10 items-center justify-center gap-2 px-3 text-[9px] font-black uppercase tracking-[0.06em] transition ${
        secondary
          ? "border border-[#E7E4DC] bg-white text-[#555] hover:border-[#D52B2B] hover:text-[#D52B2B]"
          : "bg-[#D52B2B] text-white hover:bg-[#B91C1C]"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
      <ArrowUpRight className="h-3 w-3" />
    </Link>
  );
}
