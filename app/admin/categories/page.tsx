import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import CategoryManager from "./CategoryManager";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Category Management | TNA Admin",
  description:
    "Manage main categories, subcategories and editorial content structure for The Next Angle.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  name: string;
  slug: string;
  category_id: string;
};

function CategoriesLoading() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-slate-900">
      <div className="mx-auto w-full max-w-[1500px] px-3 py-4 sm:px-5 lg:px-7">
        {/* Header and summary skeleton */}
        <header className="mb-4 border-b border-slate-200 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="h-9 w-48 animate-pulse bg-slate-200" />

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-5 w-24 animate-pulse bg-slate-200" />
                <div className="h-5 w-28 animate-pulse bg-slate-200" />
                <div className="h-5 w-20 animate-pulse bg-slate-200" />
              </div>
              <div className="h-10 w-40 animate-pulse bg-slate-300" />
            </div>
          </div>
        </header>

        {/* Tabs skeleton */}
        <div className="mb-4 flex gap-8 border-b border-slate-200">
          <div className="h-10 w-32 animate-pulse border-b-2 border-slate-300">
            <div className="mx-2 mt-3 h-4 w-28 animate-pulse bg-slate-200" />
          </div>
          <div className="h-10 w-28 animate-pulse">
            <div className="mx-2 mt-3 h-4 w-24 animate-pulse bg-slate-100" />
          </div>
        </div>

        {/* Search skeleton */}
        <div className="mb-4 h-[50px] w-full max-w-[560px] animate-pulse border border-slate-200 bg-white" />

        {/* Select-all row */}
        <div className="mb-0 flex h-14 items-center justify-between border border-slate-200 bg-white px-4">
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 animate-pulse border border-slate-300 bg-slate-100" />
            <div className="h-4 w-20 animate-pulse bg-slate-200" />
          </div>
          <div className="h-4 w-16 animate-pulse bg-slate-100" />
        </div>

        {/* Category cards: same two-column layout, independent card heights,
            square edges and subtle shadows as the loaded category directory. */}
        <div className="grid grid-cols-1 items-start gap-3 border-x border-b border-slate-200 bg-white/50 p-3 md:grid-cols-2">
          {Array.from({ length: 12 }).map((_, index) => (
            <article
              key={index}
              className="flex min-w-0 self-start items-center gap-3 border border-slate-200 bg-white px-3 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
            >
              <div className="h-5 w-5 shrink-0 animate-pulse border border-slate-300 bg-slate-100" />
              <div className="h-4 w-3 shrink-0 animate-pulse bg-slate-200" />
              <div className="h-6 w-6 shrink-0 animate-pulse border border-slate-200 bg-slate-100" />
              <div className="h-4 min-w-0 max-w-40 flex-1 animate-pulse bg-slate-200" />
              <div className="ml-auto hidden h-4 w-20 animate-pulse bg-slate-100 sm:block" />
              <div className="h-7 w-14 shrink-0 animate-pulse bg-slate-100" />
              <div className="h-9 w-9 shrink-0 animate-pulse border border-slate-200 bg-slate-50" />
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

async function AdminCategoriesContent() {
  const supabase = await createClient();

  const [
    { data: categoryRows, error: categoryError },
    { data: subcategoryRows, error: subcategoryError },
    { data: articleRows, error: articleError },
    { data: articleCategoryRows, error: articleCategoryError },
    { data: articleSubcategoryRows, error: articleSubcategoryError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug")
      .is("parent_id", null)
      .order("name", { ascending: true }),

    supabase
      .from("subcategories")
      .select("id, name, slug, category_id")
      .order("name", { ascending: true }),

    supabase.from("articles").select("id, category_id"),

    supabase
      .from("article_categories")
      .select("article_id, category_id"),

    supabase
      .from("article_subcategories")
      .select("article_id, subcategory_id"),
  ]);

  const errors = [
    categoryError,
    subcategoryError,
    articleError,
    articleCategoryError,
    articleSubcategoryError,
  ].filter(Boolean);

  if (errors.length > 0) {
    const error = errors[0]!;

    console.error("[Admin Categories] Fetch failed:", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });

    throw new Error("Could not load categories: " + error.message);
  }

  const categories = (categoryRows ?? []) as Category[];
  const subcategories = (subcategoryRows ?? []) as Subcategory[];
  const articles = articleRows ?? [];
  const articleCategoryLinks = articleCategoryRows ?? [];
  const articleSubcategoryLinks = articleSubcategoryRows ?? [];

  const categoryIds = new Set(categories.map((item) => item.id));
  const subcategoryIds = new Set(subcategories.map((item) => item.id));
  const articleIds = new Set(articles.map((item) => item.id));

  const categoryCounts = new Map<string, Set<string>>();

  function addCategoryArticle(categoryId: string, articleId: string) {
    if (!categoryIds.has(categoryId) || !articleIds.has(articleId)) return;

    if (!categoryCounts.has(categoryId)) {
      categoryCounts.set(categoryId, new Set());
    }

    categoryCounts.get(categoryId)!.add(articleId);
  }

  // Primary category assignments.
  for (const article of articles) {
    if (article.category_id) {
      addCategoryArticle(article.category_id, article.id);
    }
  }

  // Additional category assignments.
  for (const link of articleCategoryLinks) {
    addCategoryArticle(link.category_id, link.article_id);
  }

  const subcategoryCounts = new Map<string, Set<string>>();

  for (const link of articleSubcategoryLinks) {
    if (
      !subcategoryIds.has(link.subcategory_id) ||
      !articleIds.has(link.article_id)
    ) {
      continue;
    }

    if (!subcategoryCounts.has(link.subcategory_id)) {
      subcategoryCounts.set(link.subcategory_id, new Set());
    }

    subcategoryCounts.get(link.subcategory_id)!.add(link.article_id);
  }

  const categoryData = categories.map((category) => ({
    ...category,
    articleCount: categoryCounts.get(category.id)?.size ?? 0,
    subcategoryCount: subcategories.filter(
      (subcategory) => subcategory.category_id === category.id
    ).length,
  }));

  const subcategoryData = subcategories.map((subcategory) => ({
    ...subcategory,
    parentName:
      categories.find(
        (category) => category.id === subcategory.category_id
      )?.name ?? "Invalid main category",
    articleCount: subcategoryCounts.get(subcategory.id)?.size ?? 0,
    hasValidParent: categoryIds.has(subcategory.category_id),
  }));

  const uniqueArticleIds = new Set<string>();

  for (const articleSet of categoryCounts.values()) {
    articleSet.forEach((id) => uniqueArticleIds.add(id));
  }

  for (const articleSet of subcategoryCounts.values()) {
    articleSet.forEach((id) => uniqueArticleIds.add(id));
  }

  return (
    <CategoryManager
      initialCategories={categoryData}
      initialSubcategories={subcategoryData}
      uniqueArticleCount={uniqueArticleIds.size}
    />
  );
}

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<CategoriesLoading />}>
      <AdminCategoriesContent />
    </Suspense>
  );
}
