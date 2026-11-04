
import Link from "next/link";
import {
  UserRound,
  Plus,
  Pencil,
  FileText,
  ArrowUpRight,
  Users,
  BookOpen,
  ArrowRight,
  MoveUpRight,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminAuthorsPage() {
  const supabase = await createClient();

  const { data: authors, error } = await supabase
    .from("authors")
    .select(`
      id,
      name,
      slug,
      bio,
      avatar_url,
      articles (
        id
      )
    `)
    .order("name");

  if (error) {
    console.error("Authors error:", error);
  }

  const formattedAuthors =
    authors?.map((author) => ({
      ...author,
      articleCount: Array.isArray(author.articles)
        ? author.articles.length
        : 0,
    })) ?? [];

  const totalArticles = formattedAuthors.reduce(
    (total, author) => total + author.articleCount,
    0
  );

  const activeAuthors = formattedAuthors.filter(
    (author) => author.articleCount > 0
  ).length;

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">

        {/* =========================================
            PAGE HEADER
        ========================================= */}

        <header className="border-b border-[#0A0A0A]/20 pb-7 sm:pb-9">

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

            <div className="min-w-0">

              <div className="mb-4 flex items-center gap-3">

                <span className="h-2 w-2 bg-[#F22B2B]" />

                <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#F22B2B] sm:text-[10px]">
                  Editorial Management
                </p>

                <span className="h-px w-10 bg-[#0A0A0A]/20" />

                <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#888888]">
                  People & Profiles
                </span>

              </div>

              <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                Authors<span className="text-[#F22B2B]">.</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#666666] sm:text-base">
                Manage the editorial voices, contributor profiles
                and publishing identities behind The Next Angle.
              </p>

            </div>

            <Link
              href="/admin/authors/new"
              className="group inline-flex h-12 w-full items-center justify-center gap-3 bg-[#0A0A0A] px-6 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-colors duration-200 hover:bg-[#F22B2B] sm:w-fit"
            >
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
              Add New Author
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

          </div>

          {/* HEADER FOOTER */}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#0A0A0A]/10 pt-4">

            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#888888]">
              The Next Angle / Admin / Authors
            </p>

            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#888888]">
              Editorial Directory
            </p>

          </div>

        </header>

        {/* =========================================
            STATISTICS
        ========================================= */}

        <section className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

          {/* TOTAL AUTHORS */}

          <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-white p-5 sm:p-6">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#888888]">
                  Total Authors
                </p>

                <p className="mt-4 text-4xl font-black tracking-[-0.05em]">
                  {formattedAuthors.length.toString().padStart(2, "0")}
                </p>

                <p className="mt-2 text-xs text-[#888888]">
                  Registered editorial profiles
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                <Users className="h-4 w-4 text-[#F22B2B]" />
              </div>

            </div>

            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#0A0A0A]" />

          </div>

          {/* TOTAL ARTICLES */}

          <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-white p-5 sm:p-6">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#888888]">
                  Total Articles
                </p>

                <p className="mt-4 text-4xl font-black tracking-[-0.05em]">
                  {totalArticles.toString().padStart(2, "0")}
                </p>

                <p className="mt-2 text-xs text-[#888888]">
                  Articles associated with authors
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                <BookOpen className="h-4 w-4 text-[#F22B2B]" />
              </div>

            </div>

            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />

          </div>

          {/* CONTRIBUTING AUTHORS */}

          <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-white p-5 sm:col-span-2 sm:p-6 xl:col-span-1">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#888888]">
                  Contributing Authors
                </p>

                <p className="mt-4 text-4xl font-black tracking-[-0.05em]">
                  {activeAuthors.toString().padStart(2, "0")}
                </p>

                <p className="mt-2 text-xs text-[#888888]">
                  Profiles with assigned articles
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                <UserRound className="h-4 w-4 text-[#F22B2B]" />
              </div>

            </div>

            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#0A0A0A]/30" />

          </div>

        </section>

        {/* =========================================
            DIRECTORY HEADING
        ========================================= */}

        <section className="mt-10 sm:mt-12">

          <div className="flex flex-col justify-between gap-4 border-b border-[#0A0A0A]/20 pb-4 sm:flex-row sm:items-end">

            <div>

              <div className="mb-2 flex items-center gap-2">

                <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  The People Behind The Stories
                </p>

              </div>

              <h2 className="text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                Editorial Directory
              </h2>

            </div>

            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.13em] text-[#888888]">

              <span className="flex h-6 w-6 items-center justify-center border border-[#0A0A0A]/10 bg-white">
                <FileText className="h-3 w-3" />
              </span>

              {formattedAuthors.length} Profiles

            </div>

          </div>

          {/* =========================================
              AUTHOR GRID
          ========================================= */}

          {formattedAuthors.length > 0 ? (

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

              {formattedAuthors.map((author, index) => (

                <article
                  key={author.id}
                  className="group relative flex min-w-0 flex-col overflow-hidden border border-[#0A0A0A]/10 bg-white transition-all duration-200 hover:border-[#0A0A0A] hover:shadow-[5px_5px_0px_#0A0A0A]"
                >

                  {/* TOP LINE */}

                  <div className="absolute left-0 top-0 h-[3px] w-0 bg-[#F22B2B] transition-all duration-300 group-hover:w-full" />

                  {/* CARD CONTENT */}

                  <div className="flex flex-1 flex-col p-5 sm:p-6">

                    {/* INDEX + COUNT */}

                    <div className="flex items-center justify-between">

                      <span className="text-[9px] font-black tracking-[0.16em] text-[#BBBBBB]">
                        AUTHOR / {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#888888]">
                        <span className={`h-1.5 w-1.5 ${author.articleCount > 0 ? "bg-[#F22B2B]" : "bg-[#BBBBBB]"}`} />

                        {author.articleCount > 0
                          ? "Contributing"
                          : "No Articles"}
                      </span>

                    </div>

                    {/* PROFILE */}

                    <div className="mt-6 flex min-w-0 items-center gap-4">

                      <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden border border-[#0A0A0A]/10 bg-[#F7F5F0]">

                        {author.avatar_url ? (

                          <img
                            src={author.avatar_url}
                            alt={author.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />

                        ) : (

                          <div className="flex h-full w-full items-center justify-center">
                            <UserRound className="h-8 w-8 text-[#F22B2B]" />
                          </div>

                        )}

                      </div>

                      <div className="min-w-0 flex-1">

                        <h3 className="break-words text-lg font-black leading-tight tracking-[-0.03em] text-[#0A0A0A] sm:text-xl">
                          {author.name}
                        </h3>

                        <p className="mt-2 truncate text-[9px] font-semibold uppercase tracking-[0.1em] text-[#999999]">
                          /author/{author.slug}
                        </p>

                      </div>

                    </div>

                    {/* BIO */}

                    <div className="mt-6 min-h-[66px] border-t border-[#0A0A0A]/10 pt-4">

                      <p className="line-clamp-3 text-xs leading-[1.8] text-[#666666]">
                        {author.bio ||
                          "No biography has been added to this editorial profile yet."}
                      </p>

                    </div>

                    {/* ARTICLE COUNT */}

                    <div className="mt-5 flex items-center justify-between border-t border-[#0A0A0A]/10 py-4">

                      <div className="flex items-center gap-2">

                        <div className="flex h-8 w-8 items-center justify-center bg-[#F7F5F0]">
                          <FileText className="h-3.5 w-3.5 text-[#F22B2B]" />
                        </div>

                        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777777]">
                          Published Stories
                        </span>

                      </div>

                      <span className="text-2xl font-black tracking-[-0.04em]">
                        {author.articleCount.toString().padStart(2, "0")}
                      </span>

                    </div>

                    {/* ACTIONS */}

                    <div className="grid grid-cols-2 gap-2">

                      <Link
                        href={`/admin/authors/${author.id}/edit`}
                        className="group/edit flex h-10 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white text-[9px] font-bold uppercase tracking-[0.1em] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Profile
                      </Link>

                      <Link
                        href={`/author/${author.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/view flex h-10 items-center justify-center gap-2 bg-[#0A0A0A] text-[9px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#F22B2B]"
                      >
                        View Profile
                        <MoveUpRight className="h-3.5 w-3.5 transition-transform group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5" />
                      </Link>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          ) : (

            /* =========================================
               EMPTY STATE
            ========================================= */

            <div className="mt-5 flex min-h-[340px] flex-col items-center justify-center border border-[#0A0A0A]/10 bg-white px-5 py-12 text-center">

              <div className="flex h-16 w-16 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                <UserRound className="h-7 w-7 text-[#F22B2B]" />
              </div>

              <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                Editorial Directory
              </p>

              <h3 className="mt-2 text-2xl font-black tracking-[-0.04em]">
                No authors yet.
              </h3>

              <p className="mt-3 max-w-sm text-sm leading-6 text-[#777777]">
                Your editorial directory is waiting for its
                first contributor. Create an author profile
                to get started.
              </p>

              <Link
                href="/admin/authors/new"
                className="mt-7 inline-flex h-12 items-center justify-center gap-3 bg-[#0A0A0A] px-6 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#F22B2B]"
              >
                <Plus className="h-4 w-4" />
                Create First Author
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

            </div>

          )}

        </section>

        {/* =========================================
            FOOTER
        ========================================= */}

        <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-[#0A0A0A]/15 py-5 sm:flex-row sm:items-center">

          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999999]">
            The Next Angle — Editorial Management
          </p>

          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#999999]">
            See the story differently<span className="text-[#F22B2B]">.</span>
          </p>

        </footer>

      </div>

    </main>
  );
}
