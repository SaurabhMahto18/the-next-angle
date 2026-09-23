import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import VisualStoryEditForm from "./VisualStoryEditForm";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditVisualStoryPage({
  params,
}: PageProps) {
  const { id } = await params;

  const supabase = await createClient();

  /* -------------------------------------------------------
     ARTICLE + CATEGORIES + AUTHORS
  ------------------------------------------------------- */

  const [
    { data: article, error: articleError },
    { data: categories, error: categoriesError },
    { data: authors, error: authorsError },
  ] = await Promise.all([
    supabase
      .from("articles")
      .select(`
        id,
        title,
        slug,
        subtitle,
        excerpt,
        category_id,
        author_id,
        reading_time,
        cover_image_url,
        seo_title,
        seo_description,
        status,
        published_at,
        scheduled_at,
        is_visual_story
      `)
      .eq("id", id)
      .eq("is_visual_story", true)
      .maybeSingle(),

    supabase
      .from("categories")
      .select("id, name")
      .order("name", {
        ascending: true,
      }),

    supabase
      .from("authors")
      .select("id, name")
      .order("name", {
        ascending: true,
      }),
  ]);

  if (articleError) {
    console.error(
      "Visual story article error:",
      articleError
    );
  }

  if (categoriesError) {
    console.error(
      "Visual story categories error:",
      categoriesError
    );
  }

  if (authorsError) {
    console.error(
      "Visual story authors error:",
      authorsError
    );
  }

  if (!article) {
    notFound();
  }

  /* -------------------------------------------------------
     VISUAL STORY
  ------------------------------------------------------- */

  const {
    data: visualStory,
    error: visualStoryError,
  } = await supabase
    .from("visual_stories")
    .select(`
      id,
      article_id
    `)
    .eq("article_id", id)
    .maybeSingle();

  if (visualStoryError) {
    console.error(
      "Visual story record error:",
      visualStoryError
    );
  }

  if (!visualStory) {
    notFound();
  }

  /* -------------------------------------------------------
     VISUAL STORY SLIDES
  ------------------------------------------------------- */

  const {
    data: items,
    error: itemsError,
  } = await supabase
    .from("visual_story_items")
    .select(`
      id,
      image_url,
      slide_title,
      description,
      sort_order
    `)
    .eq("visual_story_id", visualStory.id)
    .order("sort_order", {
      ascending: true,
    });

  if (itemsError) {
    console.error(
      "Visual story items error:",
      itemsError
    );
  }

  /* -------------------------------------------------------
     EDITOR
  ------------------------------------------------------- */

  return (
    <VisualStoryEditForm
      article={article}
      visualStory={visualStory}
      items={items ?? []}
      categories={categories ?? []}
      authors={authors ?? []}
    />
  );
}