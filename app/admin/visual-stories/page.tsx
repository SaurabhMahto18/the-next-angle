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
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type VisualStory = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image_url: string | null;
  status: "draft" | "scheduled" | "published" | "archived";
  published_at: string | null;
  scheduled_at: string | null;
  updated_at: string | null;

  category: {
    name: string;
  }[];

  author: {
    name: string;
  }[];

  visual_stories: {
    id: string;
    visual_story_items: {
      id: string;
    }[];
  }[];
};

function formatDate(date: string | null) {
  if (!date) return "Not available";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatDateTime(date: string | null) {
  if (!date) return "Not available";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function StatusBadge({
  status,
}: {
  status: VisualStory["status"];
}) {
  const styles = {
    published:
      "border-green-200 bg-green-50 text-green-700",

    scheduled:
      "border-orange-200 bg-orange-50 text-orange-700",

    draft:
      "border-[#0A0A0A]/10 bg-[#0A0A0A]/5 text-[#555]",

    archived:
      "border-red-200 bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${styles[status]}`}
    >
      {status}
    </span>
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

      category:categories(
        name
      ),

      author:authors(
        name
      ),

      visual_stories(
        id,

        visual_story_items(
          id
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

  const stories = (data ?? []) as VisualStory[];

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
    (total, story) => {
      const storySlides =
        story.visual_stories?.reduce(
          (count, visualStory) =>
            count +
            (visualStory.visual_story_items
              ?.length ?? 0),
          0
        ) ?? 0;

      return total + storySlides;
    },
    0
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0]">

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="border-b border-[#0A0A0A]/10 pb-7">

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="mb-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#888]">

                <span>
                  Editorial
                </span>

                <ChevronRight className="h-3 w-3" />

                <span className="text-[#F22B2B]">
                  Visual Stories
                </span>

              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Visual Stories
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666]">
                Slide-based visual stories created,
                managed and curated separately from
                standard articles.
              </p>

            </div>

            <Link
              href="/admin/articles/new/visual-story"
              className="inline-flex items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
            >
              <Plus className="h-4 w-4" />
              New Visual Story
            </Link>

          </div>

        </div>

        {/* =====================================================
            STATS
        ===================================================== */}

        <div className="grid border-x border-b border-[#0A0A0A]/10 bg-white sm:grid-cols-2 lg:grid-cols-6">

          {/* TOTAL */}

          <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
              Total Stories
            </p>

            <p className="mt-2 text-3xl font-black">
              {stories.length}
            </p>

          </div>

          {/* PUBLISHED */}

          <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
              Published
            </p>

            <p className="mt-2 text-3xl font-black">
              {publishedCount}
            </p>

          </div>

          {/* SCHEDULED */}

          <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
              Scheduled
            </p>

            <p className="mt-2 text-3xl font-black">
              {scheduledCount}
            </p>

          </div>

          {/* DRAFT */}

          <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
              Drafts
            </p>

            <p className="mt-2 text-3xl font-black">
              {draftCount}
            </p>

          </div>

          {/* ARCHIVED */}

          <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
              Archived
            </p>

            <p className="mt-2 text-3xl font-black">
              {archivedCount}
            </p>

          </div>

          {/* SLIDES */}

          <div className="p-5">

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
              Total Slides
            </p>

            <p className="mt-2 text-3xl font-black">
              {totalSlides}
            </p>

          </div>

        </div>

        {/* =====================================================
            DIRECTORY
        ===================================================== */}

        <div className="mt-8">

          <div className="mb-4 flex items-end justify-between">

            <div>

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Editorial Directory
              </p>

              <h2 className="mt-1 text-xl font-black">
                Curated Visual Stories
              </h2>

            </div>

            <span className="text-xs text-[#888]">
              {stories.length}{" "}
              {stories.length === 1
                ? "story"
                : "stories"}
            </span>

          </div>

          {/* =================================================
              EMPTY STATE
          ================================================= */}

          {stories.length === 0 ? (

            <div className="border border-dashed border-[#0A0A0A]/20 bg-white px-6 py-20 text-center">

              <Layers3 className="mx-auto h-10 w-10 text-[#F22B2B]" />

              <h3 className="mt-5 text-lg font-black">
                No Visual Stories yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777]">
                Create your first slide-based Visual
                Story from the dedicated editor.
              </p>

              <Link
                href="/admin/articles/new/visual-story"
                className="mt-6 inline-flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
              >
                <Plus className="h-4 w-4" />
                Create Visual Story
              </Link>

            </div>

          ) : (

            /* =================================================
               STORY LIST
            ================================================= */

            <div className="space-y-px border border-[#0A0A0A]/10 bg-[#0A0A0A]/10">

              {stories.map(
                (story, index) => {

                  const slideCount =
                    story.visual_stories?.reduce(
                      (count, visualStory) =>
                        count +
                        (visualStory
                          .visual_story_items
                          ?.length ?? 0),
                      0
                    ) ?? 0;

                  return (

                    <article
                      key={story.id}
                      className="group bg-white transition-colors hover:bg-[#0A0A0A] hover:text-white"
                    >

                      <div className="grid lg:grid-cols-[80px_220px_1fr_auto]">

                        {/* =====================================
                            NUMBER
                        ===================================== */}

                        <div className="hidden border-r border-[#0A0A0A]/10 p-5 lg:block group-hover:border-white/10">

                          <span className="text-xs font-black text-[#F22B2B]">
                            {String(
                              index + 1
                            ).padStart(2, "0")}
                          </span>

                        </div>

                        {/* =====================================
                            COVER
                        ===================================== */}

                        <div className="relative aspect-[16/10] overflow-hidden bg-[#111] lg:aspect-auto lg:min-h-[160px]">

                          {story.cover_image_url ? (

                            <img
                              src={
                                story.cover_image_url
                              }
                              alt={
                                story.title
                              }
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />

                          ) : (

                            <div className="flex h-full min-h-[160px] items-center justify-center">

                              <ImageIcon className="h-8 w-8 text-white/30" />

                            </div>

                          )}

                          <div className="absolute left-3 top-3">

                            <span className="bg-[#F22B2B] px-2 py-1 text-[8px] font-black uppercase tracking-[0.12em] text-white">
                              Visual Story
                            </span>

                          </div>

                        </div>

                        {/* =====================================
                            CONTENT
                        ===================================== */}

                        <div className="p-5 lg:px-7 lg:py-6">

                          <div className="flex flex-wrap items-center gap-2">

                            <StatusBadge
                              status={
                                story.status
                              }
                            />

                            {story.category?.[0]
                              ?.name && (

                              <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#888] group-hover:text-white/50">
                                {
                                  story
                                    .category[0]
                                    .name
                                }
                              </span>

                            )}

                          </div>

                          <h3 className="mt-3 max-w-3xl text-xl font-black leading-tight lg:text-2xl">
                            {story.title}
                          </h3>

                          {story.subtitle && (

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666] group-hover:text-white/60">
                              {
                                story.subtitle
                              }
                            </p>

                          )}

                          {/* STORY META */}

                          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#999] group-hover:text-white/40">

                            {story.author?.[0]
                              ?.name && (

                              <span>
                                By{" "}
                                {
                                  story
                                    .author[0]
                                    .name
                                }
                              </span>

                            )}

                            <span className="inline-flex items-center gap-1.5">

                              <Images className="h-3 w-3" />

                              {slideCount}{" "}

                              {slideCount ===
                              1
                                ? "Slide"
                                : "Slides"}

                            </span>

                            {story.status ===
                              "scheduled" &&
                              story.scheduled_at && (

                                <span className="inline-flex items-center gap-1.5">

                                  <CalendarDays className="h-3 w-3" />

                                  {formatDate(
                                    story.scheduled_at
                                  )}

                                </span>

                              )}

                            {story.status ===
                              "published" &&
                              story.published_at && (

                                <span className="inline-flex items-center gap-1.5">

                                  <CalendarDays className="h-3 w-3" />

                                  {formatDate(
                                    story.published_at
                                  )}

                                </span>

                              )}

                          </div>

                          {/* UPDATED */}

                          {story.updated_at && (

                            <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#aaa] group-hover:text-white/30">
                              Updated{" "}
                              {formatDateTime(
                                story.updated_at
                              )}
                            </p>

                          )}

                        </div>

                        {/* =====================================
                            ACTIONS
                        ===================================== */}

                        <div className="flex items-center gap-2 border-t border-[#0A0A0A]/10 p-4 lg:border-l lg:border-t-0 lg:p-5 group-hover:border-white/10">

                          <Link
                            href={`/admin/visual-stories/${story.id}/edit`}
                            className="flex items-center gap-2 border border-[#0A0A0A]/15 px-4 py-3 text-[10px] font-black uppercase tracking-[0.1em] transition-colors hover:bg-[#F22B2B] hover:text-white group-hover:border-white/20"
                          >
                            Edit

                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>

                          {story.status ===
                            "published" && (

                            <Link
                              href={`/story/${story.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center border border-[#0A0A0A]/15 p-3 transition-colors hover:bg-white hover:text-[#0A0A0A] group-hover:border-white/20"
                              aria-label="View Visual Story"
                              title="View Visual Story"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>

                          )}

                        </div>

                      </div>

                    </article>

                  );
                }
              )}

            </div>

          )}

        </div>

      </div>
    </div>
  );
}