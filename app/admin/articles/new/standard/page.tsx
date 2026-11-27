
import { createClient } from "@/lib/supabase/server";
import ArticleForm from "../../../ArticleForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
};

type Author = {
  id: string;
  name: string;
};

export default async function NewStandardArticlePage() {
  const supabase = await createClient();

  const [
    { data: categoriesData, error: categoriesError },
    { data: authorsData, error: authorsError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, parent_id")
      .order("name", { ascending: true }),

    supabase
      .from("authors")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (categoriesError) {
    console.error("Categories fetch error:", categoriesError);
  }

  if (authorsError) {
    console.error("Authors fetch error:", authorsError);
  }

  const categories: Category[] = categoriesData ?? [];
  const authors: Author[] = authorsData ?? [];

  return (
    <ArticleForm
      categories={categories}
      authors={authors}
    />
  );
}
