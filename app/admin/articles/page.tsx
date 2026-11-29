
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

/* =========================================================
   SEO METADATA
========================================================= */

export const metadata: Metadata = {
  title: "Articles | The Next Angle Admin",
  description:
    "Manage, organise, edit and publish articles from The Next Angle editorial content desk.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
  },
};

/* =========================================================
   PAGE CONFIG
========================================================= */

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
   PAGE
========================================================= */

export default async function AdminArticlesPage() {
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

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto w-full max-w-[1340px] min-w-0 px-3 py-3 sm:px-6 sm:py-4 lg:px-8">

        {/* PAGE HEADER */}

        <header className="mb-4 flex items-center justify-between gap-3 border-b border-[#E7E4DC] pb-3 sm:mb-5">
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              THE NEXT ANGLE
            </p>

            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#8A887F]">
              Content Desk
            </p>
          </div>

          <Link
            href="/admin"
            className="inline-flex min-h-9 shrink-0 items-center gap-2 border border-[#E7E4DC] bg-white px-3 text-[9px] font-black uppercase tracking-[0.08em] text-[#77766F] transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
        </header>

        {/* COMPACT HERO */}

        <section className="relative mb-5 overflow-hidden bg-[#101114] px-4 py-5 text-white sm:mb-6 sm:px-7 sm:py-6 lg:px-8">
          <div className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-[#D52B2B]/[0.07]" />

          <div className="relative z-10">

            <div className="mb-2.5 flex items-center gap-2">
              <span className="h-[2px] w-5 bg-[#D52B2B]" />

              <span className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F07878]">
                Content Management
              </span>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="min-w-0">
                <h1 className="text-[34px] font-black leading-none tracking-[-0.055em] min-[390px]:text-[38px] sm:text-[46px]">
                  Articles<span className="text-[#D52B2B]">.</span>
                </h1>

                <p className="mt-2 max-w-xl text-[11px] leading-5 text-white/55 sm:text-xs">
                  Create, organise and manage every story in your newsroom.
                </p>
              </div>

              <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-3">

                {/* AI STUDIO */}

                <Link
                  href="/admin/articles/ai-studio"
                  className="group inline-flex min-h-10 items-center justify-center gap-2 border border-white/25 bg-white/10 px-3 py-2 text-[9px] font-black uppercase tracking-[0.08em] text-white transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] sm:px-4"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#F07878] group-hover:text-white" />
                  AI Newsroom Studio
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

                {/* BULK IMPORT */}

                <Link
                  href="/admin/articles/bulk-import"
                  className="inline-flex min-h-10 items-center justify-center gap-2 border border-white/25 bg-white/10 px-3 py-2 text-[9px] font-black uppercase tracking-[0.08em] text-white transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] sm:px-4"
                >
                  <Database className="h-3.5 w-3.5 text-[#F07878]" />
                  Bulk Import
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

                {/* CREATE ARTICLE */}

                <Link
                  href="/admin/articles/new"
                  className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#D52B2B] px-3 py-2 text-[9px] font-black uppercase tracking-[0.08em] text-white transition-colors hover:bg-white hover:text-[#101114] sm:px-4"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create New Article
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 text-[8px] font-bold uppercase tracking-[0.12em] text-white/35">
              <span>Editorial Inventory</span>

              <span className="tabular-nums">
                {totalArticles.toLocaleString("en-IN")} Stories
              </span>
            </div>

          </div>
        </section>

        {/* CONTENT OVERVIEW */}

        <section className="mb-6 sm:mb-7">

          <SectionHeading
            eyebrow="Editorial Performance"
            title="Content Overview"
            subtitle="Your article inventory and publishing workflow."
          />

          <div className="mt-3 grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 sm:gap-2.5 xl:grid-cols-5">

            <StatCard
              label="Total Stories"
              value={totalArticles}
              icon={FileText}
              accent
            />

            <StatCard
              label="Published"
              value={publishedCount}
              icon={CheckCircle2}
            />

            <StatCard
              label="Drafts"
              value={draftCount}
              icon={PenLine}
            />

            <StatCard
              label="Scheduled"
              value={scheduledCount}
              icon={CalendarDays}
            />

            <StatCard
              label="Archived"
              value={archivedCount}
              icon={Archive}
            />

          </div>
        </section>

        {/* STORY MANAGEMENT */}

        <section className="mb-7">

          <div className="flex flex-col justify-between gap-3 border-b border-black/15 pb-3 sm:flex-row sm:items-end">

            <div>
              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                Newsroom / Content Management
              </p>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.04em] sm:text-2xl">
                Story Management
              </h2>

              <p className="mt-1 text-[11px] leading-5 text-[#888]">
                Manage every article from one central workspace.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#888]">
              <span className="h-1.5 w-1.5 bg-[#F22B2B]" />
              {totalArticles.toLocaleString("en-IN")} Total Stories
            </div>

          </div>

          {/* ARTICLE TABLE */}

          <div className="mt-3 min-w-0 overflow-hidden border border-[#E7E4DC] bg-white">

            <div className="flex flex-col justify-between gap-2 border-b border-[#E7E4DC] bg-[#F7F6F2] px-3 py-2.5 sm:flex-row sm:items-center sm:px-5">

              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#999]">
                  Editorial Inventory
                </p>

                <p className="mt-0.5 text-[11px] font-semibold text-[#555]">
                  Search, filter and manage your stories.
                </p>
              </div>

              <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.12em] text-[#888]">
                <span className="h-1.5 w-1.5 bg-[#F22B2B]" />
                Content Management System
              </div>

            </div>

            <div className="min-w-0">
              <ArticleTable articles={articles} />
            </div>

          </div>
        </section>

        {/* FOOTER */}

        <footer className="flex flex-wrap justify-between gap-2 border-t border-[#E7E4DC] pt-3 text-[8px] font-bold uppercase tracking-[0.13em] text-[#AAA]">
          <span>The Next Angle</span>
          <span>Editorial Content Desk</span>
        </footer>

      </div>
    </main>
  );
}

/* =========================================================
   SECTION HEADING
========================================================= */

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
      <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
        {eyebrow}
      </p>

      <h2 className="mt-1 text-lg font-black tracking-[-0.04em] sm:text-xl">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-1 text-[11px] leading-4 text-[#888]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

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
        <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
      )}

      <div className="flex items-center justify-between gap-2">

        <p className="truncate text-[8px] font-black uppercase tracking-[0.08em] text-[#8A887F] sm:text-[9px] sm:tracking-[0.1em]">
          {label}
        </p>

        <Icon
          className={`h-4 w-4 shrink-0 ${
            accent ? "text-[#F22B2B]" : "text-[#999]"
          }`}
        />

      </div>

      <p className="mt-2 text-2xl font-black tracking-[-0.06em] sm:text-3xl">
        {value.toLocaleString("en-IN")}
      </p>

    </div>
  );
}
