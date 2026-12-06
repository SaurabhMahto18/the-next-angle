import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import PhotoStoryList from "./PhotoStoryList";

export const metadata: Metadata = {
  title: "Photo Stories | TNA Admin",
  description: "Manage photo stories and image galleries.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PhotoStoryRelation = {
  id: string;
  article_id: string;
};

type PhotoStoryItem = {
  photo_story_id: string;
};

export default function PhotoStoriesPage() {
  return (
    <Suspense fallback={<PhotoStoriesSkeleton />}>
      <PhotoStoriesContent />
    </Suspense>
  );
}

async function PhotoStoriesContent() {
  const supabase = await createClient();

  const { data: articleData, error: articlesError } = await supabase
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
      status,
      published_at,
      scheduled_at,
      updated_at,
      is_featured,
      is_trending,
      is_daily,
      is_photo_story,
      category:categories (
        id,
        name
      ),
      author:authors (
        id,
        name
      )
    `)
    .eq("is_photo_story", true)
    .order("updated_at", { ascending: false });

  if (articlesError) {
    console.error("Photo Stories articles fetch error:", articlesError);
  }

  const articles = articleData ?? [];
  const articleIds = articles.map((article) => article.id);

  let photoStoryRelations: PhotoStoryRelation[] = [];

  if (articleIds.length > 0) {
    const { data, error } = await supabase
      .from("photo_stories")
      .select("id, article_id")
      .in("article_id", articleIds);

    if (error) {
      console.error("Photo Stories relation fetch error:", error);
    }

    photoStoryRelations = (data ?? []) as PhotoStoryRelation[];
  }

  const photoStoryIds = photoStoryRelations.map((story) => story.id);
  let photoStoryItems: PhotoStoryItem[] = [];

  if (photoStoryIds.length > 0) {
    const { data, error } = await supabase
      .from("photo_story_items")
      .select("photo_story_id")
      .in("photo_story_id", photoStoryIds);

    if (error) {
      console.error("Photo Story items fetch error:", error);
    }

    photoStoryItems = (data ?? []) as PhotoStoryItem[];
  }

  const photoCountMap = new Map<string, number>();

  for (const item of photoStoryItems) {
    photoCountMap.set(
      item.photo_story_id,
      (photoCountMap.get(item.photo_story_id) ?? 0) + 1
    );
  }

  const photoStoryMap = new Map<string, PhotoStoryRelation>();

  for (const relation of photoStoryRelations) {
    photoStoryMap.set(relation.article_id, relation);
  }

  const stories = articles.map((article) => {
    const category = Array.isArray(article.category)
      ? article.category[0] ?? null
      : article.category;

    const author = Array.isArray(article.author)
      ? article.author[0] ?? null
      : article.author;

    const photoStory = photoStoryMap.get(article.id);

    return {
      id: article.id,
      title: article.title,
      slug: article.slug,
      subtitle: article.subtitle ?? null,
      excerpt: article.excerpt ?? null,
      category_id: article.category_id ?? null,
      author_id: article.author_id ?? null,
      reading_time: article.reading_time ?? null,
      cover_image_url: article.cover_image_url ?? null,
      status: article.status,
      published_at: article.published_at ?? null,
      scheduled_at: article.scheduled_at ?? null,
      updated_at: article.updated_at ?? null,
      is_featured: article.is_featured ?? false,
      is_trending: article.is_trending ?? false,
      is_daily: article.is_daily ?? false,
      photo_count: photoStory
        ? photoCountMap.get(photoStory.id) ?? 0
        : 0,
      categories: category ? [category] : [],
      authors: author ? [author] : [],
    };
  });

  const [
    { data: categories, error: categoriesError },
    { data: authors, error: authorsError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name")
      .order("name", { ascending: true }),
    supabase
      .from("authors")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (categoriesError) {
    console.error("Photo Stories categories error:", categoriesError);
  }

  if (authorsError) {
    console.error("Photo Stories authors error:", authorsError);
  }

  const archivedCount = stories.filter(
    (story) => story.status === "archived"
  ).length;

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
        <header className="mb-5 flex flex-col gap-3 border-b border-black/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">
              Editorial
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Photo Stories
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Manage image-led stories and galleries.
            </p>
          </div>

          <Link
            href="/admin/articles/new/photo-story"
            className="inline-flex h-10 w-fit items-center justify-center gap-2 bg-[#0A0A0A] px-4 text-xs font-semibold text-white transition hover:bg-[#D52B2B]"
          >
            <Plus className="h-4 w-4" />
            New Photo Story
          </Link>
        </header>

        {archivedCount > 0 && (
          <div className="mb-4 flex items-center justify-between border border-black/10 bg-white px-3 py-2.5 text-sm">
            <span className="text-neutral-600">Archived stories</span>
            <span className="font-semibold text-[#D52B2B]">
              {archivedCount}
            </span>
          </div>
        )}

        <PhotoStoryList
          stories={stories}
          categories={categories ?? []}
          authors={authors ?? []}
        />
      </div>
    </main>
  );
}


function PhotoStoriesSkeleton() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1340px] animate-pulse px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
        <div className="mb-5 flex flex-col gap-3 border-b border-black/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="h-2 w-16 bg-neutral-200" />
            <div className="h-8 w-44 bg-neutral-200" />
            <div className="h-3 w-64 max-w-full bg-neutral-200" />
          </div>
          <div className="h-10 w-40 bg-neutral-200" />
        </div>

        <div className="grid grid-cols-2 border border-black/10 bg-white sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="border-b border-r border-black/5 px-3 py-3 sm:border-b-0">
              <div className="h-2 w-14 bg-neutral-200" />
              <div className="mt-2 h-6 w-8 bg-neutral-200" />
            </div>
          ))}
        </div>

        <div className="mt-3 border border-black/10 bg-white p-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(120px,1fr))]">
            <div className="h-10 bg-neutral-100" />
            <div className="h-10 bg-neutral-100" />
            <div className="h-10 bg-neutral-100" />
            <div className="h-10 bg-neutral-100" />
          </div>
          <div className="mt-3 h-3 w-28 bg-neutral-100" />
        </div>

        <div className="mt-3 hidden border border-black/10 bg-white md:block">
          <div className="h-10 border-b border-black/10 bg-neutral-50" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 border-b border-black/5 px-3 py-3">
              <div className="h-12 w-[72px] shrink-0 bg-neutral-100" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 bg-neutral-100" />
                <div className="h-2 w-1/5 bg-neutral-100" />
              </div>
              <div className="h-5 w-16 bg-neutral-100" />
              <div className="h-5 w-20 bg-neutral-100" />
              <div className="h-5 w-24 bg-neutral-100" />
              <div className="h-8 w-24 bg-neutral-100" />
            </div>
          ))}
        </div>

        <div className="mt-3 space-y-2 md:hidden">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="border border-black/10 bg-white p-3">
              <div className="flex gap-3">
                <div className="h-12 w-16 shrink-0 bg-neutral-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 bg-neutral-100" />
                  <div className="h-2 w-1/2 bg-neutral-100" />
                </div>
              </div>
              <div className="mt-3 h-7 border-t border-black/5 pt-2" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
