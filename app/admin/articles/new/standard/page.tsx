import { createClient } from "@/lib/supabase/server";
import ArticleForm from "../../../ArticleForm";

export const dynamic = "force-dynamic";

export default async function NewStandardArticlePage() {
  const supabase = await createClient();

  const [
    { data: categories, error: categoriesError },
    { data: authors, error: authorsError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, parent_id")
      .order("name", { ascending: true }),

    supabase
      .from("authors")
      .select("id, name, slug, parent_id")
      .order("name", { ascending: true }),
  ]);

  if (categoriesError) {
    console.error(
      "New standard article categories error:",
      categoriesError
    );
  }

  if (authorsError) {
    console.error(
      "New standard article authors error:",
      authorsError
    );
  }

  return (
    <ArticleForm
      categories={categories ?? []}
      authors={authors ?? []}
    />
  );
}