
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditArticleForm from "@/app/admin/EditArticleForm";

type EditArticlePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: EditArticlePageProps) {
  const { id } = await params;

  const supabase = await createClient();

  // Fetch article
  const { data: article, error: articleError } = await supabase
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

  if (articleError || !article) {
    console.error("Edit article fetch error:", {
      message: articleError?.message,
      code: articleError?.code,
      details: articleError?.details,
      hint: articleError?.hint,
    });

    notFound();
  }

  // Fetch categories
  const { data: categories, error: categoriesError } =
    await supabase
      .from("categories")
      .select("id, name, slug, parent_id")
      .order("name", { ascending: true });

  // Fetch authors
  // Authors table has id, name, slug.
  // Do not request parent_id.
  const { data: authors, error: authorsError } =
    await supabase
      .from("authors")
      .select("id, name")
      .order("name", { ascending: true });

  if (categoriesError) {
    console.error("Edit article categories fetch error:", {
      message: categoriesError.message,
      code: categoriesError.code,
      details: categoriesError.details,
      hint: categoriesError.hint,
    });
  }

  if (authorsError) {
    console.error("Edit article authors fetch error:", {
      message: authorsError.message,
      code: authorsError.code,
      details: authorsError.details,
      hint: authorsError.hint,
    });
  }

  // Fetch existing category assignments
  const {
    data: articleCategories,
    error: articleCategoriesError,
  } = await supabase
    .from("article_categories")
    .select("category_id, is_primary")
    .eq("article_id", id);

  if (articleCategoriesError) {
    console.error("Edit article category assignments fetch error:", {
      message: articleCategoriesError.message,
      code: articleCategoriesError.code,
      details: articleCategoriesError.details,
      hint: articleCategoriesError.hint,
    });
  }

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-5xl">

        <header className="border-b-2 border-[#0A0A0A] pb-7">
          <div className="mb-3 flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 bg-[#F22B2B]"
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

        <section className="mt-8">
          <EditArticleForm
            article={article}
            categories={categories ?? []}
            authors={authors ?? []}
            articleCategories={articleCategories ?? []}
          />
        </section>

      </div>
    </main>
  );
}
