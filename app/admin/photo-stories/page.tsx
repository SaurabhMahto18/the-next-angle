import Link from "next/link";
import {
  ArrowRight,
  Image as ImageIcon,
  Plus,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import PhotoStoryList from "./PhotoStoryList";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PhotoStoriesPage() {
  const supabase = await createClient();

  const [
    { data: articles, error: articlesError },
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
        status,
        published_at,
        scheduled_at,
        updated_at,
        is_featured,
        is_trending,
        is_daily,
        is_photo_story
      `)
      .eq("is_photo_story", true)
      .order("updated_at", {
        ascending: false,
      }),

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

  if (articlesError) {
    console.error(
      "Photo Stories articles error:",
      articlesError
    );
  }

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

  const categoryMap = new Map(
    (categories ?? []).map((category) => [
      category.id,
      category.name,
    ])
  );

  const authorMap = new Map(
    (authors ?? []).map((author) => [
      author.id,
      author.name,
    ])
  );

  const photoStories = (articles ?? []).map((article) => ({
    ...article,
    category_name:
      categoryMap.get(article.category_id) ?? "Uncategorized",
    author_name:
      authorMap.get(article.author_id) ?? "Unknown Author",
  }));

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#0A0A0A]">
      {/* TOP BAR */}
      <div className="border-b border-[#0A0A0A]/10 bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-3 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-2 w-2 shrink-0 bg-[#F22B2B]" />

            <div className="min-w-0">
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#888]">
                Editorial CMS
              </p>

              <p className="truncate text-xs font-bold sm:text-sm">
                Photo Stories
              </p>
            </div>
          </div>

          <span className="hidden text-[8px] font-black uppercase tracking-[0.18em] text-[#999] sm:block">
            Live CMS
          </span>
        </div>
      </div>

      {/* MAIN */}
      <div className="mx-auto w-full max-w-[1440px] px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
        {/* HEADER */}
        <section className="border-b border-[#0A0A0A]/10 pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.2em] text-[#888] sm:text-[9px]">
                <span>Editorial</span>
                <span className="text-[#CCC]">/</span>
                <span className="text-[#F22B2B]">
                  Photo Stories
                </span>
              </div>

              <h1 className="text-2xl font-black tracking-[-0.05em] sm:text-3xl lg:text-4xl">
                Photo Stories
              </h1>

              <p className="mt-2 max-w-2xl text-xs leading-5 text-[#777] sm:text-sm">
                Manage image-led stories, visual sequences and
                publication status from one workspace.
              </p>
            </div>

            <Link
              href="/admin/articles/new/photo-story"
              className="inline-flex h-9 w-fit shrink-0 items-center gap-2 bg-[#0A0A0A] px-3.5 text-[9px] font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Photo Story
            </Link>
          </div>
        </section>

        {/* SMALL SUMMARY STRIP */}
        <section className="mt-4 grid grid-cols-2 border border-[#0A0A0A]/10 bg-white sm:grid-cols-4">
          <SummaryItem
            label="Total Stories"
            value={photoStories.length}
          />

          <SummaryItem
            label="Published"
            value={
              photoStories.filter(
                (item) => item.status === "published"
              ).length
            }
          />

          <SummaryItem
            label="Drafts"
            value={
              photoStories.filter(
                (item) => item.status === "draft"
              ).length
            }
          />

          <SummaryItem
            label="Scheduled"
            value={
              photoStories.filter(
                (item) => item.status === "scheduled"
              ).length
            }
            last
          />
        </section>

        {/* LIST */}
        <section className="mt-4">
          <PhotoStoryList
            stories={photoStories}
            categories={categories ?? []}
            authors={authors ?? []}
          />
        </section>
      </div>
    </main>
  );
}

/* =========================================================
   SUMMARY ITEM
========================================================= */

function SummaryItem({
  label,
  value,
  last = false,
}: {
  label: string;
  value: number;
  last?: boolean;
}) {
  return (
    <div
      className={[
        "px-3 py-3 sm:px-4",
        !last
          ? "border-b border-[#0A0A0A]/10 sm:border-b-0 sm:border-r"
          : "",
        !last ? "last:border-r-0" : "",
      ].join(" ")}
    >
      <p className="text-[7px] font-black uppercase tracking-[0.16em] text-[#999] sm:text-[8px]">
        {label}
      </p>

      <p className="mt-1 text-lg font-black tracking-[-0.04em] sm:text-xl">
        {value}
      </p>
    </div>
  );
}