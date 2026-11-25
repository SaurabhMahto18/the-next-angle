
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Plus,
  FileText,
  Clock3,
  CheckCircle2,
  Archive,
  BarChart3,
  CalendarDays,
  PenLine,
  Sparkles,
} from "lucide-react";

import ArticleTable from "@/app/admin/ArticleTable";
import { getAdminArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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
  const totalForChart = Math.max(totalArticles, 1);

  const statusStats = [
    {
      label: "Published",
      value: publishedCount,
      color: "#F22B2B",
    },
    {
      label: "Drafts",
      value: draftCount,
      color: "#171717",
    },
    {
      label: "Scheduled",
      value: scheduledCount,
      color: "#888888",
    },
    {
      label: "Archived",
      value: archivedCount,
      color: "#D6D2CA",
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto w-full max-w-[1340px] min-w-0 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">

        {/* MOBILE-FIRST PAGE HEADER */}
        <header className="mb-6 flex items-center justify-between gap-3 border-b border-[#E7E4DC] pb-4 sm:mb-8 sm:pb-5">
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              THE NEXT ANGLE
            </p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#8A887F]">
              Content desk
            </p>
          </div>
          <Link
            href="/admin"
            className="inline-flex min-h-10 shrink-0 items-center gap-2 border border-[#E7E4DC] bg-white px-3 text-[9px] font-black uppercase tracking-[0.08em] text-[#77766F] transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden min-[380px]:inline">Dashboard</span>
            <span className="min-[380px]:hidden">Back</span>
          </Link>
        </header>

        {/* COMPACT EDITORIAL HERO */}
        <section className="relative mb-7 overflow-hidden bg-[#101114] px-4 py-6 text-white sm:mb-9 sm:px-8 sm:py-9 lg:px-10">
          <div className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-[#D52B2B]/[0.07]" />
          <div className="relative z-10">
            <div className="mb-4 flex items-center gap-2">
              <span className="h-[2px] w-6 bg-[#D52B2B]" />
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F07878]">
                Content management
              </span>
            </div>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-[38px] font-black leading-none tracking-[-0.055em] min-[390px]:text-[44px] sm:text-6xl">
                  Articles<span className="text-[#D52B2B]">.</span>
                </h1>
                <p className="mt-3 max-w-xl text-[11px] leading-5 text-white/55 sm:mt-4 sm:text-sm sm:leading-6">
                  Create, organise and manage every story in your newsroom.
                </p>
              </div>
              <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-2">
                <Link
                  href="/admin/articles/ai-studio"
                  className="group inline-flex min-h-12 w-full items-center justify-center gap-2 border border-white/25 bg-white/10 px-4 py-3 text-[10px] font-black uppercase tracking-[0.1em] text-white transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] sm:px-5"
                >
                  <Sparkles className="h-4 w-4 text-[#F07878] group-hover:text-white" />
                  AI Newsroom Studio
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/admin/articles/new"
                  className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 bg-[#D52B2B] px-4 py-3 text-[10px] font-black uppercase tracking-[0.1em] text-white transition-colors hover:bg-white hover:text-[#101114] sm:px-5"
                >
                  <Plus className="h-4 w-4" />
                  Create new article
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-3 text-[9px] font-bold uppercase tracking-[0.12em] text-white/35 sm:mt-8">
              <span>Editorial inventory</span>
              <span className="tabular-nums">{totalArticles.toLocaleString("en-IN")} stories</span>
            </div>
          </div>
        </section>

        {/* ARTICLE STATISTICS */}

        <section className="mb-8 sm:mb-10">
          <SectionHeading
            eyebrow="Editorial Performance"
            title="Content Overview"
            subtitle="A snapshot of your complete article inventory and publishing workflow."
          />

          <div className="mt-4 grid grid-cols-2 gap-2.5 min-[520px]:grid-cols-3 sm:mt-5 sm:gap-3 xl:grid-cols-5">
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

        <section className="mb-10">
          <div className="flex flex-col justify-between gap-4 border-b border-black/15 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Newsroom / Content Management
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                Story Management
              </h2>

              <p className="mt-2 text-xs leading-5 text-[#888]">
                Manage every article from one central workspace.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.13em] text-[#888]">
              <span className="h-2 w-2 bg-[#F22B2B]" />
              {totalArticles.toLocaleString("en-IN")} Total Stories
            </div>
          </div>

          {/* ARTICLE TABLE */}

          <div className="mt-4 min-w-0 overflow-hidden border border-[#E7E4DC] bg-white sm:mt-5">
            <div className="flex flex-col justify-between gap-2.5 border-b border-[#E7E4DC] bg-[#F7F6F2] px-3 py-3.5 sm:flex-row sm:items-center sm:px-6 sm:py-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#999]">
                  Editorial Inventory
                </p>

                <p className="mt-1 text-xs font-semibold text-[#555]">
                  Search, filter and manage your stories.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#888]">
                  Content Management System
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <ArticleTable articles={articles} />
            </div>
          </div>
        </section>

        {/* FOOTER */}

        <footer className="flex flex-wrap justify-between gap-3 border-t border-[#E7E4DC] pt-4 sm:pt-5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#AAA]">
          <span>The Next Angle</span>
          <span>Editorial Content Desk</span>
        </footer>
      </div>
    </main>
  );
}

/* =====================================================
   COMPONENTS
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
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div className="relative min-w-0 border border-[#E7E4DC] bg-white p-3.5 sm:p-5">
      {accent && (
        <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-[8px] font-black uppercase tracking-[0.08em] text-[#8A887F] sm:text-[9px] sm:tracking-[0.12em]">
          {label}
        </p>

        <Icon
          className={`h-4 w-4 shrink-0 ${
            accent ? "text-[#F22B2B]" : "text-[#999]"
          }`}
        />
      </div>

      <p className="mt-4 text-[27px] font-black tracking-[-0.06em] sm:text-4xl">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function WorkflowRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 last:border-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-3">
        <Icon className="h-4 w-4 shrink-0 text-[#F22B2B]" />

        <span className="text-[10px] font-bold text-white/65">
          {label}
        </span>
      </div>

      <span className="text-lg font-black tabular-nums">
        {value.toLocaleString("en-IN")}
      </span>
    </div>
  );
}
