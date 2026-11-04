import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Eye,
  Image as ImageIcon,
  Images,
  Layers3,
  Plus,
} from "lucide-react";

import {
  archiveVisualStory,
  restoreVisualStory,
  deleteVisualStory,
} from "./actions";

import { createClient } from "@/lib/supabase/server";
import VisualStoriesDirectory from "./VisualStoriesDirectory";

export const dynamic = "force-dynamic";

type StoryStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

type VisualStoryItem = {
  id: string;
  image_url: string;
  sort_order?: number | null;
};

type VisualStoryRelation = {
  id: string;
  visual_story_items?: VisualStoryItem[] | null;
};

type VisualStory = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image_url: string | null;

  status: StoryStatus;

  published_at: string | null;
  scheduled_at: string | null;
  updated_at: string | null;

  category:
    | { name: string }[]
    | { name: string }
    | null;

  author:
    | { name: string }[]
    | { name: string }
    | null;

  visual_stories:
    | VisualStoryRelation[]
    | VisualStoryRelation
    | null;
};

function formatDate(date: string | null) {
  if (!date) return "—";

  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return "—";
  }
}

function formatDateTime(date: string | null) {
  if (!date) return "—";

  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  } catch {
    return "—";
  }
}

function normalizeRelation<T>(
  value: T | T[] | null | undefined
): T[] {
  if (Array.isArray(value)) {
    return value;
  }

  return value ? [value] : [];
}

function getFirstRelation<T>(
  value: T | T[] | null | undefined
): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}

function getSlideCount(story: VisualStory) {
  const visualStories = normalizeRelation(story.visual_stories);

  return visualStories.reduce((total, visualStory) => {
    return total + (visualStory.visual_story_items?.length ?? 0);
  }, 0);
}

function getSlides(story: VisualStory): VisualStoryItem[] {
  const visualStories = normalizeRelation(story.visual_stories);

  return visualStories
    .flatMap(
      (visualStory) =>
        visualStory.visual_story_items ?? []
    )
    .sort(
      (a, b) =>
        (a.sort_order ?? 0) -
        (b.sort_order ?? 0)
    );
}

function StatusBadge({
  status,
}: {
  status: StoryStatus;
}) {
  const styles: Record<StoryStatus, string> = {
    published:
      "border-green-200 bg-green-50 text-green-700",
    scheduled:
      "border-orange-200 bg-orange-50 text-orange-700",
    draft:
      "border-black/10 bg-black/[0.04] text-[#555]",
    archived:
      "border-red-200 bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function StatCard({
  label,
  value,
  icon,
  detail,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  detail?: string;
}) {
  return (
    <div className="border border-black/10 bg-white">
      <div className="flex items-start justify-between gap-4 p-4">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#777]">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black tracking-[-0.04em]">
            {value}
          </p>

          {detail ? (
            <p className="mt-1 text-[10px] font-medium text-[#888]">
              {detail}
            </p>
          ) : null}
        </div>

        <div className="flex h-9 w-9 items-center justify-center border border-black/10 bg-[#F7F5F0]">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default async function VisualStoriesPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      subtitle,
      cover_image_url,
      status,
      published_at,
      scheduled_at,
      updated_at,

      category:categories(name),
      author:authors(name),

      visual_stories(
        id,
        visual_story_items(
          id,
          image_url,
          sort_order
        )
      )
    `)
    .eq("is_visual_story", true)
    .order("updated_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Visual Stories fetch error:",
      error
    );
  }

  const stories =
    (data ?? []) as VisualStory[];

  const publishedCount = stories.filter(
    (story) => story.status === "published"
  ).length;

  const scheduledCount = stories.filter(
    (story) => story.status === "scheduled"
  ).length;

  const draftCount = stories.filter(
    (story) => story.status === "draft"
  ).length;

  const archivedCount = stories.filter(
    (story) => story.status === "archived"
  ).length;

  const totalSlides = stories.reduce(
    (total, story) =>
      total + getSlideCount(story),
    0
  );

  const categories = Array.from(
    new Set(
      stories
        .map((story) => {
          const category =
            getFirstRelation(
              story.category
            );

          return category?.name ?? "";
        })
        .filter(Boolean)
    )
  ).sort((a, b) =>
    a.localeCompare(b)
  );

  const directoryStories = stories.map(
    (story) => {
      const category =
        getFirstRelation(story.category);

      const author =
        getFirstRelation(story.author);

      const slides = getSlides(story);

      return {
        id: story.id,
        title: story.title,
        slug: story.slug,
        subtitle: story.subtitle,
        coverImageUrl:
          story.cover_image_url,
        status: story.status,

        publishedAt:
          story.published_at,

        scheduledAt:
          story.scheduled_at,

        updatedAt:
          story.updated_at,

        category:
          category?.name ?? "Uncategorized",

        author:
          author?.name ?? "Editorial Desk",

        slideCount:
          slides.length,

        slides,
      };
    }
  );

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">

        {/* --------------------------------------------------
            HEADER
        -------------------------------------------------- */}

        <section className="border-b border-black/10 pb-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div className="max-w-3xl">

              <div className="mb-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[#777]">
                <Link
                  href="/admin"
                  className="transition hover:text-[#F22B2B]"
                >
                  Admin
                </Link>

                <ChevronRight
                  size={12}
                  strokeWidth={2.5}
                />

                <span className="text-[#0A0A0A]">
                  Visual Stories
                </span>
              </div>

              <div className="flex items-start gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#0A0A0A] text-white">
                  <Images
                    size={22}
                    strokeWidth={1.8}
                  />
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                    Editorial Visual Desk
                  </p>

                  <h1 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                    Visual Stories
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666]">
                    Manage photo-led stories, visual
                    narratives and editorial slide
                    collections from one place.
                  </p>
                </div>

              </div>
            </div>

            <Link
              href="/admin/visual-stories/new"
              className="inline-flex h-11 items-center justify-center gap-2 bg-[#0A0A0A] px-5 text-[10px] font-black uppercase tracking-[0.14em] text-white transition hover:bg-[#F22B2B]"
            >
              <Plus
                size={15}
                strokeWidth={2.5}
              />

              New Visual Story
            </Link>

          </div>
        </section>

        {/* --------------------------------------------------
            QUICK OVERVIEW
        -------------------------------------------------- */}

        <section className="py-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">

            <StatCard
              label="Total Stories"
              value={stories.length}
              icon={
                <Images
                  size={17}
                  strokeWidth={1.8}
                />
              }
              detail="All visual stories"
            />

            <StatCard
              label="Published"
              value={publishedCount}
              icon={
                <Eye
                  size={17}
                  strokeWidth={1.8}
                />
              }
              detail="Currently live"
            />

            <StatCard
              label="Scheduled"
              value={scheduledCount}
              icon={
                <CalendarDays
                  size={17}
                  strokeWidth={1.8}
                />
              }
              detail="Queued for publishing"
            />

            <StatCard
              label="Drafts"
              value={draftCount}
              icon={
                <Layers3
                  size={17}
                  strokeWidth={1.8}
                />
              }
              detail="Work in progress"
            />

            <StatCard
              label="Total Slides"
              value={totalSlides}
              icon={
                <ImageIcon
                  size={17}
                  strokeWidth={1.8}
                />
              }
              detail={`${archivedCount} archived`}
            />

          </div>
        </section>

        {/* --------------------------------------------------
            DIRECTORY
        -------------------------------------------------- */}

        <section className="border-t border-black/10 pt-6">

          <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                Story Directory
              </p>

              <h2 className="mt-1 text-xl font-black tracking-[-0.03em]">
                All Visual Stories
              </h2>
            </div>

            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#888]">
              {stories.length}{" "}
              {stories.length === 1
                ? "story"
                : "stories"}
            </div>

          </div>

          {error ? (
            <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Unable to load visual stories.
              Please check the Supabase query
              and database relationships.
            </div>
          ) : null}

          <VisualStoriesDirectory
            stories={directoryStories}
            categories={categories}
            archiveAction={archiveVisualStory}
            restoreAction={restoreVisualStory}
            deleteAction={deleteVisualStory}
          />

        </section>

      </div>
    </main>
  );
}