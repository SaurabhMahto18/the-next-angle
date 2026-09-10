import ArticleForm from "@/app/admin/ArticleForm";
import { createClient } from "@/lib/supabase/server";

export default async function NewArticlePage() {
  const supabase = await createClient();

  const [{ data: categories }, { data: authors }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("id, name")
        .order("name"),

      supabase
        .from("authors")
        .select("id, name")
        .order("name"),
    ]);

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">

        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
            Content Studio
          </p>

          <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
            New Article
          </h1>

          <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-[#555555]">
            Shape the story, choose your angle, and publish it to The Next
            Angle.
          </p>
        </div>

        <ArticleForm
          categories={categories ?? []}
          authors={authors ?? []}
        />

      </div>
    </main>
  );
}