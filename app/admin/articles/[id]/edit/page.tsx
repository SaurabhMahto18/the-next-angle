
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditArticleForm from "@/app/admin/EditArticleForm";

type EditArticlePageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function EditArticlePage({
  params,
}: EditArticlePageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [
    { data: article, error: articleError },
    { data: categories, error: categoriesError },
    { data: subcategories, error: subcategoriesError },
    { data: authors, error: authorsError },
    { data: articleCategories, error: articleCategoriesError },
    { data: articleSubcategories, error: articleSubcategoriesError },
  ] = await Promise.all([
    supabase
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
      .single(),

    // Main categories only
    supabase
      .from("categories")
      .select("id, name, slug")
      .is("parent_id", null)
      .order("name", { ascending: true }),

    // Separate subcategories table
    supabase
      .from("subcategories")
      .select("id, category_id, name, slug")
      .order("name", { ascending: true }),

    supabase
      .from("authors")
      .select("id, name")
      .order("name", { ascending: true }),

    // Main category assignments only
    supabase
      .from("article_categories")
      .select("category_id, is_primary")
      .eq("article_id", id),

    // Subcategory assignments
    supabase
      .from("article_subcategories")
      .select("subcategory_id")
      .eq("article_id", id),
  ]);

  if (articleError || !article) {
    console.error("[Edit Article] Article fetch error:", articleError);
    notFound();
  }

  if (categoriesError) {
    console.error("[Edit Article] Categories fetch error:", categoriesError);
    throw new Error("Could not load main categories.");
  }

  if (subcategoriesError) {
    console.error("[Edit Article] Subcategories fetch error:", subcategoriesError);
    throw new Error("Could not load subcategories.");
  }

  if (authorsError) {
    console.error("[Edit Article] Authors fetch error:", authorsError);
    throw new Error("Could not load authors.");
  }

  if (articleCategoriesError) {
    console.error("[Edit Article] Article categories fetch error:", articleCategoriesError);
    throw new Error("Could not load article category assignments.");
  }

  if (articleSubcategoriesError) {
    console.error("[Edit Article] Article subcategories fetch error:", articleSubcategoriesError);
    throw new Error("Could not load article subcategory assignments.");
  }

  const typedCategories: Category[] = categories ?? [];
  const typedSubcategories: Subcategory[] = subcategories ?? [];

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
            categories={typedCategories}
            subcategories={typedSubcategories}
            authors={authors ?? []}
            articleCategories={articleCategories ?? []}
            articleSubcategories={articleSubcategories ?? []}
          />
        </section>
      </div>
    </main>
  );
}
