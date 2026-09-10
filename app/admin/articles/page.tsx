import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ArticleTable from "@/app/admin/ArticleTable";
import { getAdminArticles } from "@/lib/articles";

export default async function AdminArticlesPage() {
  const articles = await getAdminArticles();

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">

        {/* Header */}
        <div className="border-b-2 border-[#0A0A0A] pb-7">

          <Link
            href="/admin/dashboard"
            className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#777777] transition-colors hover:text-[#F22B2B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F22B2B]" />

                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  Content
                </p>
              </div>

              <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
                Articles
              </h1>

              <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-[#555555]">
                Create, edit and manage everything published on The Next Angle.
              </p>
            </div>

            <Link
              href="/admin/articles/new"
              className="inline-flex h-12 items-center justify-center bg-[#F22B2B] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0A0A0A]"
            >
              + New Article
            </Link>

          </div>
        </div>

        {/* Articles */}
        <section className="mt-8">
          <ArticleTable articles={articles} />
        </section>

      </div>
    </main>
  );
}