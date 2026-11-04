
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

          <Link
            href="/admin"
            className="group inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.15em] text-[#777] transition-colors hover:text-[#F22B2B]"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
            Back to Dashboard
          </Link>
        </header>

        {/* PAGE INTRODUCTION */}

        <section className="mb-10 flex flex-col gap-7 border-b border-black/10 pb-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 flex items-center gap-3">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Content Desk / Management
              </span>

              <span className="h-px w-8 bg-[#F22B2B]" />
            </div>

            <h1 className="text-5xl font-black leading-[0.95] tracking-[-0.07em] sm:text-7xl">
              Articles<span className="text-[#F22B2B]">.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#777]">
              Your central editorial workspace. Create, edit,
              organise and manage every story published or
              prepared for The Next Angle.
            </p>
          </div>

          <Link
            href="/admin/articles/new"
            className="inline-flex h-12 w-full items-center justify-center gap-3 bg-[#F22B2B] px-6 text-[10px] font-black uppercase tracking-[0.14em] text-white transition-colors hover:bg-black sm:w-fit"
          >
            <Plus className="h-4 w-4" />
            Create New Article
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </section>

        {/* ARTICLE STATISTICS */}

        <section className="mb-11">
          <SectionHeading
            eyebrow="Editorial Performance"
            title="Content Overview"
            subtitle="A snapshot of your complete article inventory and publishing workflow."
          />

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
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

        {/* CONTENT DISTRIBUTION */}

        <section className="mb-11">
          <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">

            {/* STATUS DISTRIBUTION */}

            <div className="min-w-0 border border-black/10 bg-white p-5 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                    Publishing Workflow
                  </p>

                  <h2 className="mt-2 text-xl font-black tracking-[-0.04em]">
                    Content Distribution
                  </h2>

                  <p className="mt-1 text-[10px] text-[#999]">
                    Breakdown of stories by their current status.
                  </p>
                </div>

                <BarChart3 className="h-5 w-5 shrink-0 text-[#F22B2B]" />
              </div>

              <div className="mt-7">
                <div className="flex items-end justify-between gap-3">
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

                <div className="mt-5 flex h-3 w-full overflow-hidden bg-[#F0EEE9]">
                  {statusStats.map((item) => (
                    <div
                      key={item.label}
                      title={`${item.label}: ${item.value}`}
                      style={{
                        width: `${(item.value / totalForChart) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  ))}
                </div>

                <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-5">
                  {statusStats.map((item) => (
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
            </div>

            {/* WORKFLOW SUMMARY */}

            <div className="flex min-w-0 flex-col justify-between bg-[#0A0A0A] p-5 text-white sm:p-7">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                  Editorial Desk
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.04em]">
                  Publishing Workflow
                </h2>

                <p className="mt-3 max-w-sm text-xs leading-6 text-white/45">
                  Keep track of stories at every stage, from
                  initial drafts to scheduled and published content.
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <WorkflowRow
                  label="Ready to publish"
                  value={draftCount}
                  icon={PenLine}
                />

                <WorkflowRow
                  label="Upcoming publications"
                  value={scheduledCount}
                  icon={Clock3}
                />

                <WorkflowRow
                  label="Live stories"
                  value={publishedCount}
                  icon={CheckCircle2}
                />
              </div>

              <div className="mt-7 border-t border-white/15 pt-5">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">
                  The Next Angle
                </p>

                <p className="mt-2 font-serif text-xl italic">
                  See the story differently.
                </p>
              </div>
            </div>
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

          <div className="mt-5 overflow-hidden border border-black/10 bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-black/10 bg-[#FAF9F6] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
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

        <footer className="flex flex-wrap justify-between gap-3 border-t border-black/10 pt-5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#AAA]">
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
