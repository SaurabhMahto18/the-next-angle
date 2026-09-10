import Link from "next/link";
import {
  Folder,
  Plus,
  Pencil,
  FileText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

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

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">

        {/* Header */}
        <div className="border-b-2 border-[#0A0A0A] pb-7">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F22B2B]" />

                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  Organization
                </p>
              </div>

              <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
                Categories
              </h1>

              <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-[#555555]">
                Organize stories into the editorial sections of The Next Angle.
              </p>
            </div>

            <Link
              href="/admin/categories/new"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#F22B2B] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0A0A0A]"
            >
              <Plus className="h-4 w-4" />
              New Category
            </Link>

          </div>
        </div>

        {/* Summary */}
        <div className="mt-8 flex items-center justify-between border-b border-[#0A0A0A]/10 pb-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#777777]">
            {formattedCategories.length}{" "}
            {formattedCategories.length === 1
              ? "Category"
              : "Categories"}
          </p>
        </div>

        {/* Categories */}
        <section className="mt-6">

          {formattedCategories.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {formattedCategories.map((category) => (
                <article
                  key={category.id}
                  className="group border border-[#0A0A0A]/10 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0A0A0A]/25"
                >

                  {/* Top */}
                  <div className="flex items-start justify-between">

                    <div className="flex h-12 w-12 items-center justify-center bg-[#F7F5F0]">
                      <Folder className="h-5 w-5 text-[#F22B2B]" />
                    </div>

                    <Link
                      href={`/admin/categories/${category.id}/edit`}
                      className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 text-[#666666] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
                      title="Edit category"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>

                  </div>

                  {/* Name */}
                  <h2 className="mt-5 text-lg font-bold text-[#0A0A0A]">
                    {category.name}
                  </h2>

                  <p className="mt-1 text-xs font-medium text-[#888888]">
                    /category/{category.slug}
                  </p>

                  {/* Footer */}
                  <div className="mt-6 flex items-center justify-between border-t border-[#0A0A0A]/10 pt-4">

                    <div className="flex items-center gap-2 text-xs font-semibold text-[#777777]">
                      <FileText className="h-3.5 w-3.5" />

                      {category.articleCount}{" "}
                      {category.articleCount === 1
                        ? "article"
                        : "articles"}
                    </div>

                    <Link
                      href={`/category/${category.slug}`}
                      target="_blank"
                      className="text-xs font-bold uppercase tracking-[0.12em] text-[#777777] transition-colors hover:text-[#F22B2B]"
                    >
                      View Section →
                    </Link>

                  </div>

                </article>
              ))}

            </div>
          ) : (
            <div className="border border-[#0A0A0A]/10 bg-white p-12 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#F7F5F0]">
                <Folder className="h-6 w-6 text-[#F22B2B]" />
              </div>

              <h2 className="mt-5 text-lg font-bold text-[#0A0A0A]">
                No categories yet
              </h2>

              <p className="mt-2 text-sm text-[#666666]">
                Create your first editorial category.
              </p>

              <Link
                href="/admin/categories/new"
                className="mt-5 inline-flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#F22B2B]"
              >
                <Plus className="h-4 w-4" />
                Create Category
              </Link>

            </div>
          )}

        </section>

      </div>
    </main>
  );
}