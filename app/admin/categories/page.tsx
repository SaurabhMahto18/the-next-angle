import Link from "next/link";
import {
  Folder,
  Plus,
  Pencil,
  FileText,
  ArrowUpRight,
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
                  Publication
                </p>
              </div>

              <h1 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">
                Categories
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#666]">
                Manage the editorial sections that shape the
                publication structure of The Next Angle.
              </p>
            </div>

            <Link
              href="/admin/categories/new"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#F22B2B] px-6 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#0A0A0A]"
            >
              <Plus className="h-4 w-4" />
              New Category
            </Link>

          </div>
        </header>

        {/* TOP STATS */}
        <section className="mt-7 grid gap-px bg-[#0A0A0A]/10 sm:grid-cols-3">

          <div className="bg-white px-6 py-6">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
              Total Sections
            </p>

            <p className="mt-2 text-4xl font-black tracking-[-0.04em]">
              {formattedCategories.length}
            </p>

            <div className="mt-3 h-[2px] w-12 bg-[#F22B2B]" />
          </div>

          <div className="bg-white px-6 py-6">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
              Stories Organized
            </p>

            <p className="mt-2 text-4xl font-black tracking-[-0.04em]">
              {totalArticles}
            </p>

            <div className="mt-3 h-[2px] w-12 bg-[#0A0A0A]" />
          </div>

          <div className="bg-white px-6 py-6">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
              Management
            </p>

            <p className="mt-3 text-sm font-bold">
              Editorial Sections
            </p>

            <p className="mt-1 text-xs text-[#888]">
              Structure your publication
            </p>
          </div>

        </section>

        {/* SECTION HEADER */}
        <div className="mt-10 flex items-end justify-between border-b border-[#0A0A0A]/15 pb-4">

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
              Directory
            </p>

            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em]">
              Story Sections
            </h2>
          </div>

          <span className="hidden text-[9px] font-bold uppercase tracking-[0.15em] text-[#999] sm:block">
            {formattedCategories.length} sections
          </span>

        </div>

        {/* CATEGORY GRID */}
        <section className="mt-6">

          {formattedCategories.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-3">

              {formattedCategories.map((category, index) => (

                <article
                  key={category.id}
                  className="group relative overflow-hidden border border-[#0A0A0A]/10 bg-white transition-all duration-300 hover:bg-[#0A0A0A]"
                >

                  {/* TOP ACCENT */}
                  <div className="absolute left-0 top-0 h-1 w-0 bg-[#F22B2B] transition-all duration-300 group-hover:w-full" />

                  <div className="p-6 sm:p-7">

                    {/* TOP ROW */}
                    <div className="flex items-start justify-between">

                      <div className="flex items-center gap-4">

                        <div className="flex h-12 w-12 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0] transition-colors group-hover:border-white/10 group-hover:bg-white/10">
                          <Folder className="h-5 w-5 text-[#F22B2B]" />
                        </div>

                        <div>
                          <p className="text-[9px] font-black tracking-[0.18em] text-[#C5C5C5] group-hover:text-white/30">
                            {String(index + 1).padStart(2, "0")}
                          </p>

                          <h3 className="mt-1 text-xl font-black tracking-[-0.03em] group-hover:text-white">
                            {category.name}
                          </h3>
                        </div>

                      </div>

                      <div className="flex items-center gap-2">

                        <Link
                          href={`/admin/categories/${category.id}/edit`}
                          className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 text-[#666] transition-colors hover:bg-[#F22B2B] hover:text-white group-hover:border-white/15 group-hover:text-white"
                          title="Edit category"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>

                        <Link
                          href={`/category/${category.slug}`}
                          target="_blank"
                          className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 text-[#666] transition-colors hover:bg-white hover:text-[#0A0A0A] group-hover:border-white/15 group-hover:text-white"
                          title="View category"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>

                      </div>

                    </div>

                    {/* SLUG */}
                    <div className="mt-7 border-t border-[#0A0A0A]/10 pt-4 group-hover:border-white/10">
                      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999] group-hover:text-white/35">
                        Section URL
                      </p>

                      <p className="mt-1 truncate text-xs font-medium text-[#666] group-hover:text-white/60">
                        /category/{category.slug}
                      </p>
                    </div>

                    {/* FOOTER */}
                    <div className="mt-6 flex items-end justify-between">

                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999] group-hover:text-white/35">
                          Published Stories
                        </p>

                        <div className="mt-1 flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#F22B2B]" />

                          <span className="text-2xl font-black group-hover:text-white">
                            {category.articleCount}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/category/${category.slug}`}
                        target="_blank"
                        className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#777] transition-colors hover:text-[#F22B2B] group-hover:text-white/50"
                      >
                        View Section →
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

              <h2 className="mt-5 text-xl font-bold">
                No categories yet
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#666]">
                Create your first editorial category to
                start organizing stories.
              </p>

              <Link
                href="/admin/categories/new"
                className="mt-6 inline-flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
              >
                <Plus className="h-4 w-4" />
                Create Category
              </Link>

            </div>
          )}

        </section>

        <div className="h-12" />

      </div>
    </main>
  );
}