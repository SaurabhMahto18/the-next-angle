import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PhotoStoryEditForm from "./PhotoStoryEditForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditPhotoStoryPage({
  params,
}: PageProps) {
  const { id } = await params;

  const supabase = await createClient();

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
        is_photo_story,
        is_featured,
        is_trending,
        is_daily
      `)
      .eq("id", id)
      .eq("is_photo_story", true)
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
      "Photo Story article fetch error:",
      articleError
    );
  }

  if (categoriesError) {
    console.error(
      "Photo Story categories fetch error:",
      categoriesError
    );
  }

  if (authorsError) {
    console.error(
      "Photo Story authors fetch error:",
      authorsError
    );
  }

  if (!article) {
    notFound();
  }

  const {
    data: photoStory,
    error: photoStoryError,
  } = await supabase
    .from("photo_stories")
    .select(`
      id,
      article_id
    `)
    .eq("article_id", id)
    .maybeSingle();

  if (photoStoryError) {
    console.error(
      "Photo Story record fetch error:",
      photoStoryError
    );
  }

  if (!photoStory) {
    notFound();
  }

  const {
    data: items,
    error: itemsError,
  } = await supabase
    .from("photo_story_items")
    .select(`
      id,
      image_url,
      title,
      description,
      caption,
      credit,
      sort_order
    `)
    .eq(
      "photo_story_id",
      photoStory.id
    )
    .order("sort_order", {
      ascending: true,
    });

  if (itemsError) {
    console.error(
      "Photo Story items fetch error:",
      itemsError
    );
  }

  return (
    <PhotoStoryEditForm
      article={article}
      photoStory={photoStory}
      items={items ?? []}
      categories={categories ?? []}
      authors={authors ?? []}
    />
  );
}