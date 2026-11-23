
import Link from "next/link";
import {
  Folder,
  Plus,
  Pencil,
  FileText,
  ArrowUpRight,
  Layers3,
  BookOpen,
  LayoutGrid,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const supabase = await createClient();

  const { data: categories, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      slug,
      articles (
        id
      )
    `)
    .order("name");

  if (error) {
    console.error("Categories error:", error);
  }

  const formattedCategories =
    categories?.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      articleCount: Array.isArray(category.articles)
        ? category.articles.length
        : 0,
    })) ?? [];

  const totalArticles = formattedCategories.reduce(
    (total, category) => total + category.articleCount,
    0
  );

  const activeCategories = formattedCategories.filter(
    (category) => category.articleCount > 0
  ).length;

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

        {/* HEADER */}
        <header className="border-b-2 border-[#0A0A0A] pb-8">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  Publication / Structure
                </p>
              </div>

              <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                Categories<span className="text-[#F22B2B]">.</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#666]">
                Organise stories, manage editorial sections and build
                a clear content structure for The Next Angle.
              </p>
            </div>

            <Link
              href="/admin/categories/new"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#F22B2B] px-6 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#0A0A0A]"
            >
              <Plus className="h-4 w-4" />
              Create Category
            </Link>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

          <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-white px-4 py-5 transition-colors hover:border-[#F22B2B]/40 sm:px-6 sm:py-6">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
                Total Categories
              </p>
              <Folder className="h-4 w-4 text-[#F22B2B]" />
            </div>

            <p className="mt-3 text-4xl font-black tracking-[-0.05em] tabular-nums">
              {formattedCategories.length}
            </p>

            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
            <p className="mt-3 text-[11px] text-[#888]">
              Editorial sections
            </p>
          </div>

          <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-white px-4 py-5 transition-colors hover:border-[#F22B2B]/40 sm:px-6 sm:py-6">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
                Total Articles
              </p>
              <BookOpen className="h-4 w-4 text-[#F22B2B]" />
            </div>

            <p className="mt-3 text-4xl font-black tracking-[-0.05em] tabular-nums">
              {totalArticles}
            </p>

            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#0A0A0A]/70" />
            <p className="mt-3 text-[11px] text-[#888]">
              Stories across all categories
            </p>
          </div>

          <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-white px-4 py-5 transition-colors hover:border-[#F22B2B]/40 sm:px-6 sm:py-6 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
                Active Sections
              </p>
              <Layers3 className="h-4 w-4 text-[#F22B2B]" />
            </div>

            <p className="mt-3 text-4xl font-black tracking-[-0.05em] tabular-nums">
              {activeCategories}
            </p>

            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#0A0A0A]/70" />
            <p className="mt-3 text-[11px] text-[#888]">
              Categories containing articles
            </p>
          </div>

        </section>

        {/* DIRECTORY HEADER */}
        <section className="mt-11">
          <div className="flex flex-col justify-between gap-4 border-b border-[#0A0A0A]/15 pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-3.5 w-3.5 text-[#F22B2B]" />
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Editorial Management
                </p>
              </div>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
                Category Directory
              </h2>

              <p className="mt-1 text-xs text-[#888]">
                Manage and organise your publication sections.
              </p>
            </div>

            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
              {formattedCategories.length} Categories
            </p>
          </div>

          {/* CATEGORY GRID */}
          <div className="mt-6">
            {formattedCategories.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                {formattedCategories.map((category, index) => (
                  <article
                    key={category.id}
                    className="group relative overflow-hidden border border-[#0A0A0A]/10 bg-white transition-all duration-200 hover:border-[#F22B2B]/55 hover:shadow-[0_8px_24px_rgba(10,10,10,0.06)]"
                  >
                    {/* TOP ACCENT */}
                    <div className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#F22B2B]" />

                    <div className="p-4 pl-5 sm:p-5 sm:pl-6">

                      {/* CARD TOP */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#F22B2B]/15 bg-[#F22B2B]/[0.06] transition-colors group-hover:border-[#F22B2B]/30 group-hover:bg-[#F22B2B]/[0.10]">
                            <Folder className="h-5 w-5 text-[#F22B2B]" />
                          </div>

                          <div>
                            <p className="text-[9px] font-black tracking-[0.18em] text-[#A3A3A3]">
                              SECTION {String(index + 1).padStart(2, "0")}
                            </p>

                            <h3 className="mt-1 text-lg font-black leading-tight tracking-[-0.035em] text-[#0A0A0A]">
                              {category.name}
                            </h3>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <Link
                            href={`/admin/categories/${category.id}/edit`}
                            title="Edit category"
                            aria-label={`Edit ${category.name}`}
                            className="flex h-10 w-10 items-center justify-center border border-[#0A0A0A]/10 bg-white text-[#666] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>

                          <Link
                            href={`/category/${category.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View category"
                            aria-label={`View ${category.name}`}
                            className="flex h-10 w-10 items-center justify-center border border-[#0A0A0A]/10 bg-white text-[#666] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>

                      {/* CATEGORY URL */}
                      <div className="mt-6 border-t border-[#0A0A0A]/10 pt-4">
                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#999]">
                          Category URL
                        </p>

                        <p className="mt-2 truncate bg-[#F7F5F0] px-3 py-2 text-xs font-medium text-[#666]">
                          /category/{category.slug}
                        </p>
                      </div>

                      {/* CARD FOOTER */}
                      <div className="mt-5 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#999]">
                            Articles
                          </p>

                          <div className="mt-1.5 flex items-center gap-2">
                            <FileText className="h-4 w-4 text-[#F22B2B]" />

                            <span className="text-2xl font-black tracking-[-0.04em] text-[#0A0A0A]">
                              {category.articleCount}
                            </span>
                          </div>
                        </div>

                        <Link
                          href={`/category/${category.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 border-b border-[#0A0A0A]/15 pb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
                        >
                          View Section
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>

                    </div>
                  </article>
                ))}

              </div>
            ) : (
              <div className="border border-[#0A0A0A]/10 bg-white px-5 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                  <Folder className="h-6 w-6 text-[#F22B2B]" />
                </div>

                <h2 className="mt-5 text-xl font-black tracking-tight">
                  No Categories Yet
                </h2>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#666]">
                  Your editorial directory is currently empty.
                  Create your first category to start organising stories.
                </p>

                <Link
                  href="/admin/categories/new"
                  className="mt-6 inline-flex h-11 items-center gap-2 bg-[#0A0A0A] px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
                >
                  <Plus className="h-4 w-4" />
                  Create First Category
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-[#0A0A0A]/15 pt-5 sm:flex-row sm:items-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#999]">
            The Next Angle / Editorial Command Center
          </p>

          <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-[#B0B0B0]">
            See the story differently.
          </p>
        </footer>

      </div>
    </main>
  );
}
