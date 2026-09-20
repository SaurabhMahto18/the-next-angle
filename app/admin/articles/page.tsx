import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  FileText,
  Clock3,
  CheckCircle2,
  Archive,
  ArrowUpRight,
} from "lucide-react";
import ArticleTable from "@/app/admin/ArticleTable";
import { getAdminArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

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

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

        {/* =========================================================
            HEADER
        ========================================================= */}

        <header className="border-b-2 border-[#0A0A0A] pb-8">

          <div className="flex items-center justify-between">

            <Link
              href="/admin/dashboard"
              className="group inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#888] transition-colors hover:text-[#F22B2B]"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              Dashboard
            </Link>

            <p className="hidden text-[9px] font-bold uppercase tracking-[0.2em] text-[#B0B0B0] sm:block">
              The Next Angle / CMS
            </p>

          </div>

          <div className="mt-8 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

            <div>

              <div className="mb-4 flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B]">
                  Content Desk
                </p>
              </div>

              <h1 className="text-5xl font-black tracking-[-0.06em] sm:text-6xl">
                Articles
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#666]">
                The central workspace for creating, editing,
                scheduling and publishing stories across
                The Next Angle.
              </p>

            </div>

            <Link
              href="/admin/articles/new"
              className="group inline-flex h-13 items-center justify-center gap-3 bg-[#F22B2B] px-7 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-all hover:bg-[#0A0A0A]"
            >
              <Plus className="h-4 w-4" />
              New Article
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

          </div>

        </header>

        {/* =========================================================
            EDITORIAL SNAPSHOT
        ========================================================= */}

        <section className="mt-7 grid border border-[#0A0A0A]/10 bg-white lg:grid-cols-[1.35fr_1fr_1fr_1fr]">

          {/* TOTAL */}
          <div className="relative border-b border-[#0A0A0A]/10 px-6 py-7 lg:border-b-0 lg:border-r">

            <div className="absolute left-0 top-0 h-full w-1 bg-[#F22B2B]" />

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
                  Total Stories
                </p>

                <p className="mt-2 text-5xl font-black tracking-[-0.06em]">
                  {articles.length}
                </p>
              </div>

              <FileText className="h-5 w-5 text-[#F22B2B]" />

            </div>

            <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.12em] text-[#AAA]">
              Editorial inventory
            </p>

          </div>

          {/* DRAFTS */}
          <div className="border-b border-[#0A0A0A]/10 px-6 py-7 lg:border-b-0 lg:border-r">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
                  Drafts
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.05em]">
                  {draftCount}
                </p>
              </div>

              <Clock3 className="h-5 w-5 text-[#888]" />

            </div>

            <div className="mt-5 h-[2px] w-8 bg-[#0A0A0A]" />

          </div>

          {/* SCHEDULED */}
          <div className="border-b border-[#0A0A0A]/10 px-6 py-7 lg:border-b-0 lg:border-r">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
                  Scheduled
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.05em]">
                  {scheduledCount}
                </p>
              </div>

              <Clock3 className="h-5 w-5 text-[#F22B2B]" />

            </div>

            <div className="mt-5 h-[2px] w-8 bg-[#F22B2B]" />

          </div>

          {/* PUBLISHED */}
          <div className="px-6 py-7">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
                  Published
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.05em]">
                  {publishedCount}
                </p>
              </div>

              <CheckCircle2 className="h-5 w-5 text-[#0A0A0A]" />

            </div>

            <div className="mt-5 h-[2px] w-8 bg-[#0A0A0A]" />

          </div>

        </section>

        {/* =========================================================
            WORKSPACE TITLE
        ========================================================= */}

        <section className="mt-11">

          <div className="flex flex-col justify-between gap-4 border-b border-[#0A0A0A]/15 pb-5 sm:flex-row sm:items-end">

            <div>

              <div className="flex items-center gap-3">

                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Newsroom
                </span>

                <span className="h-px w-8 bg-[#F22B2B]" />

              </div>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
                Story Management
              </h2>

            </div>

            <div className="flex items-center gap-5">

              <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
                {articles.length} Stories
              </span>

              {archivedCount > 0 && (
                <span className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
                  <Archive className="h-3 w-3" />
                  {archivedCount} Archived
                </span>
              )}

            </div>

          </div>

        </section>

        {/* =========================================================
            ARTICLE WORKSPACE
        ========================================================= */}

        <section className="mt-5 overflow-hidden border border-[#0A0A0A]/10 bg-white">

          <div className="border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-4 sm:px-6">

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#999]">
                  Editorial Inventory
                </p>

                <p className="mt-1 text-xs font-semibold text-[#555]">
                  Manage every story from one workspace.
                </p>
              </div>

              <div className="flex items-center gap-2">

                <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#888]">
                  Live CMS
                </span>

              </div>

            </div>

          </div>

          <ArticleTable articles={articles} />

        </section>

        <div className="h-16" />

      </div>
    </main>
  );
}