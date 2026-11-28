
import { createClient } from "@/lib/supabase/server";
import ArticleForm from "../../../ArticleForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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

type Author = {
  id: string;
  name: string;
};

export default async function NewStandardArticlePage() {
  const supabase = await createClient();

  const [
    { data: categoriesData, error: categoriesError },
    { data: subcategoriesData, error: subcategoriesError },
    { data: authorsData, error: authorsError },
  ] = await Promise.all([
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

    // Authors
    supabase
      .from("authors")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (categoriesError) {
    console.error("[New Article] Categories fetch error:", categoriesError);
    throw new Error("Could not load main categories.");
  }

  if (subcategoriesError) {
    console.error("[New Article] Subcategories fetch error:", subcategoriesError);
    throw new Error("Could not load subcategories.");
  }

  if (authorsError) {
    console.error("[New Article] Authors fetch error:", authorsError);
    throw new Error("Could not load authors.");
  }

  const categories: Category[] = categoriesData ?? [];
  const subcategories: Subcategory[] = subcategoriesData ?? [];
  const authors: Author[] = authorsData ?? [];

  return (
    <ArticleForm
      categories={categories}
      subcategories={subcategories}
      authors={authors}
    />
  );
}
