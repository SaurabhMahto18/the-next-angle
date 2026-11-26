import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditArticleForm from "@/app/admin/EditArticleForm";

type EditArticlePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditArticlePage({
  params,
}: EditArticlePageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: article, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      subtitle,
      excerpt,
      content,
      category_id,
      author_id,
      reading_time,
      is_featured,
      is_trending,
      is_daily,
      cover_image_url,
      seo_title,
      seo_description,
      status,
      published_at,
      scheduled_at
    `)
    .eq("id", id)
    .single();

  if (error || !article) {
    notFound();
  }

  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("id, name, slug, parent_id")
    .order("name", { ascending: true });

  const { data: authors, error: authorsError } = await supabase
    .from("authors")
    .select("id, name, slug, parent_id")
    .order("name", { ascending: true });

  if (categoriesError || authorsError) {
    console.error("Failed to load article editor data:", {
      categoriesError,
      authorsError,
    });
  }

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-5xl">

        {/* Page Header */}
        <header className="border-b-2 border-[#0A0A0A] pb-7">
          <div className="mb-3 flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#F22B2B]"
              aria-hidden="true"
            />

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
              Content
            </p>
          </div>

          <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
            Edit Article
          </h1>

          <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-[#555555]">
            Update the story, editorial details, publication status,
            cover image and SEO information.
          </p>
        </header>

        {/* Editor */}
        <section className="mt-8">
          <EditArticleForm
            article={article}
            categories={categories ?? []}
            authors={authors ?? []}
          />
        </section>

      </div>
    </main>
  );
}