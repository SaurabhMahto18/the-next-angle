
import { createClient } from "@/lib/supabase/server";
import CategoryManager from "./CategoryManager";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Category Management | The Next Angle Admin",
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


export default async function AdminCategoriesPage() {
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

    supabase
      .from("articles")
      .select("id, category_id"),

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

    throw new Error(`Could not load categories: ${error.message}`);
  }

  const categories = (categoryRows ?? []) as Category[];
  const subcategories = (subcategoryRows ?? []) as Subcategory[];
  const articles = articleRows ?? [];
  const articleCategoryLinks = articleCategoryRows ?? [];
  const articleSubcategoryLinks = articleSubcategoryRows ?? [];

  const categoryIds = new Set(categories.map((item) => item.id));
  const subcategoryIds = new Set(subcategories.map((item) => item.id));
  const articleIds = new Set(articles.map((item) => item.id));

  // Count unique articles assigned to each main category.
  const categoryCounts = new Map<string, Set<string>>();

  function addCategoryArticle(categoryId: string, articleId: string) {
    if (!categoryIds.has(categoryId) || !articleIds.has(articleId)) {
      return;
    }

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

  // Count unique articles assigned to each subcategory.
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
    articleCount:
      subcategoryCounts.get(subcategory.id)?.size ?? 0,
    hasValidParent: categoryIds.has(subcategory.category_id),
  }));

  // Unique articles across all category assignments.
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
