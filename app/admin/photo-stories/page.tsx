import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Image as ImageIcon,
  Plus,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import PhotoStoryList from "./PhotoStoryList";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
   TYPES
========================================================= */

type Category = {
  id: string;
  name: string;
};

type Author = {
  id: string;
  name: string;
};

type PhotoStoryItem = {
  photo_story_id: string;
};

type PhotoStoryRelation = {
  id: string;
  article_id: string;
};

/* =========================================================
   DATE
========================================================= */

function formatDate(
  date: string | null | undefined
) {
  if (!date) return "Not published";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

/* =========================================================
   PAGE
========================================================= */

export default async function PhotoStoriesPage() {
  const supabase = await createClient();

  /* =======================================================
     FETCH ARTICLES
  ======================================================= */

  const {
    data: articleData,
    error: articlesError,
  } = await supabase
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
    .order("updated_at", {
      ascending: false,
    });

  if (articlesError) {
    console.error(
      "Photo Stories articles fetch error:",
      articlesError
    );
  }

  const articles = articleData ?? [];

  /* =======================================================
     FETCH PHOTO STORIES
  ======================================================= */

  const articleIds = articles.map(
    (article) => article.id
  );

  let photoStoryRelations: PhotoStoryRelation[] = [];

  if (articleIds.length > 0) {
    const {
      data,
      error,
    } = await supabase
      .from("photo_stories")
      .select(`
        id,
        article_id
      `)
      .in("article_id", articleIds);

    if (error) {
      console.error(
        "Photo Stories relation fetch error:",
        error
      );
    }

    photoStoryRelations =
      (data ?? []) as PhotoStoryRelation[];
  }

  /* =======================================================
     FETCH PHOTO STORY ITEMS
  ======================================================= */

  const photoStoryIds =
    photoStoryRelations.map(
      (story) => story.id
    );

  let photoStoryItems: PhotoStoryItem[] = [];

  if (photoStoryIds.length > 0) {
    const {
      data,
      error,
    } = await supabase
      .from("photo_story_items")
      .select("photo_story_id")
      .in(
        "photo_story_id",
        photoStoryIds
      );

    if (error) {
      console.error(
        "Photo Story items fetch error:",
        error
      );
    }

    photoStoryItems =
      (data ?? []) as PhotoStoryItem[];
  }

  /* =======================================================
     PHOTO COUNT MAP
  ======================================================= */

  const photoCountMap =
    new Map<string, number>();

  for (const item of photoStoryItems) {
    photoCountMap.set(
      item.photo_story_id,
      (photoCountMap.get(
        item.photo_story_id
      ) ?? 0) + 1
    );
  }

  /* =======================================================
     ARTICLE → PHOTO STORY MAP
  ======================================================= */

  const photoStoryMap =
    new Map<string, PhotoStoryRelation>();

  for (const relation of photoStoryRelations) {
    photoStoryMap.set(
      relation.article_id,
      relation
    );
  }

  /* =======================================================
     NORMALIZE DATA FOR CLIENT
  ======================================================= */

  const stories = articles.map((article) => {
    const category = Array.isArray(
      article.category
    )
      ? article.category[0] ?? null
      : article.category;

    const author = Array.isArray(
      article.author
    )
      ? article.author[0] ?? null
      : article.author;

    const photoStory =
      photoStoryMap.get(article.id);

    const photoCount = photoStory
      ? photoCountMap.get(
          photoStory.id
        ) ?? 0
      : 0;

    return {
      id: article.id,

      title: article.title,
      slug: article.slug,

      subtitle:
        article.subtitle ?? null,

      excerpt:
        article.excerpt ?? null,

      category_id:
        article.category_id ?? null,

      author_id:
        article.author_id ?? null,

      reading_time:
        article.reading_time ?? null,

      cover_image_url:
        article.cover_image_url ?? null,

      status: article.status,

      published_at:
        article.published_at ?? null,

      scheduled_at:
        article.scheduled_at ?? null,

      updated_at:
        article.updated_at ?? null,

      is_featured:
        article.is_featured ?? false,

      is_trending:
        article.is_trending ?? false,

      is_daily:
        article.is_daily ?? false,

      photo_count: photoCount,

      categories: category
        ? [category]
        : [],

      authors: author
        ? [author]
        : [],
    };
  });

  /* =======================================================
     FETCH FILTER DATA
  ======================================================= */

  const [
    { data: categories, error: categoriesError },
    { data: authors, error: authorsError },
  ] = await Promise.all([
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

  if (categoriesError) {
    console.error(
      "Photo Stories categories error:",
      categoriesError
    );
  }

  if (authorsError) {
    console.error(
      "Photo Stories authors error:",
      authorsError
    );
  }

  /* =======================================================
     STATS
  ======================================================= */

  const publishedCount =
    stories.filter(
      (story) =>
        story.status === "published"
    ).length;

  const scheduledCount =
    stories.filter(
      (story) =>
        story.status === "scheduled"
    ).length;

  const draftCount =
    stories.filter(
      (story) =>
        story.status === "draft"
    ).length;

  const archivedCount =
    stories.filter(
      (story) =>
        story.status === "archived"
    ).length;

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-3 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="border-b border-[#0A0A0A]/10 pb-6 sm:pb-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

            <div className="min-w-0">
              <div className="mb-3 flex min-w-0 items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#888] sm:text-[10px]">
                <span>Editorial</span>

                <ChevronRight className="h-3 w-3 shrink-0" />

                <span className="text-[#F22B2B]">
                  Photo Stories
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-[46px]">
                Photo Stories
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666]">
                Manage image-led stories,
                galleries, publication status,
                categories and editorial workflow
                from one workspace.
              </p>
            </div>

            <Link
              href="/admin/articles/new/photo-story"
              className="inline-flex w-fit shrink-0 items-center justify-center gap-2 bg-[#0A0A0A] px-4 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B] sm:px-5 sm:text-xs"
            >
              <Plus className="h-4 w-4" />
              New Photo Story
            </Link>
          </div>
        </div>

       

        {/* =================================================
            ARCHIVED INFO
        ================================================= */}

        {archivedCount > 0 && (
          <div className="mt-3 flex items-center justify-between border border-[#0A0A0A]/10 bg-white px-3 py-2.5 sm:px-4">
            <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#888]">
              Archived Stories
            </p>

            <p className="text-xs font-black text-[#F22B2B]">
              {archivedCount}
            </p>
          </div>
        )}

        {/* =================================================
            LIST
        ================================================= */}

        <section className="mt-5">
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Editorial Directory
              </p>

              <h2 className="mt-1 text-xl font-black tracking-[-0.03em]">
                Curated Photo Stories
              </h2>
            </div>
          </div>

          <PhotoStoryList
            stories={stories}
            categories={categories ?? []}
            authors={authors ?? []}
          />
        </section>
      </div>
    </main>
  );
}

/* =========================================================
   STAT
========================================================= */

function Stat({
  label,
  value,
  borderRight = false,
  borderBottom = false,
}: {
  label: string;
  value: number;
  borderRight?: boolean;
  borderBottom?: boolean;
}) {
  return (
    <div
      className={[
        "min-w-0 px-4 py-3 sm:px-5 sm:py-4",
        borderRight
          ? "border-r border-[#0A0A0A]/10"
          : "",
        borderBottom
          ? "border-b border-[#0A0A0A]/10 sm:border-b-0"
          : "",
      ].join(" ")}
    >
      <p className="truncate text-[8px] font-black uppercase tracking-[0.16em] text-[#999]">
        {label}
      </p>

      <p className="mt-1 text-2xl font-black tracking-[-0.05em] sm:text-3xl">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}