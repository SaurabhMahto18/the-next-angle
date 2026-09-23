import type { Metadata } from "next";
import Link from "next/link";
import { Images, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const SITE_URL = "https://thenextangle.vercel.app";

export const metadata: Metadata = {
  title: "Visual Stories | The Next Angle",
  description:
    "Explore visual stories from The Next Angle — powerful visual narratives, people, places and moments seen from a different angle.",
  alternates: {
    canonical: `${SITE_URL}/visual-stories`,
  },
  openGraph: {
    title: "Visual Stories | The Next Angle",
    description:
      "Explore visual stories from The Next Angle.",
    url: `${SITE_URL}/visual-stories`,
    siteName: "The Next Angle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Visual Stories | The Next Angle",
    description:
      "Explore visual stories from The Next Angle.",
  },
};

type VisualStoryItem = {
  id: string;
  image_url: string;
  slide_title: string | null;
  description: string | null;
  sort_order: number;
};

type VisualStoryRelation = {
  id: string;
  visual_story_items: VisualStoryItem[];
};

type VisualStory = {
  id: string;
  title: string;
  slug: string;
  cover_image_url: string | null;
  published_at: string | null;

  category:
    | {
        name: string;
        slug: string;
      }[]
    | null;

  visual_stories:
    | VisualStoryRelation[]
    | null;
};

function getCategory(story: VisualStory) {
  return story.category?.[0]?.name ?? "India";
}

function getPreviewImage(story: VisualStory) {
  const items =
    story.visual_stories?.[0]?.visual_story_items ?? [];

  const sortedItems = [...items].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return (
    story.cover_image_url ??
    sortedItems[0]?.image_url ??
    null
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
      cover_image_url,
      published_at,
      category:categories(
        name,
        slug
      ),
      visual_stories(
        id,
        visual_story_items(
          id,
          image_url,
          slide_title,
          description,
          sort_order
        )
      )
    `)
    .eq("status", "published")
    .eq("is_visual_story", true)
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Visual Stories page fetch error:",
      error
    );
  }

  const stories = (data ?? []) as VisualStory[];

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      {/* =====================================================
          PAGE INTRO
      ===================================================== */}

      <section className="border-b border-[#0A0A0A]/10">
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-10">
          <div className="max-w-4xl">
            {/* Eyebrow */}

            <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em]">
              <span className="text-[#F22B2B]">
                The Next Angle
              </span>

              <ChevronRight className="h-3 w-3 text-[#999]" />

              <span className="text-[#777]">
                Visual Stories
              </span>
            </div>

            {/* Heading */}

            <h1 className="text-[clamp(3.4rem,8vw,7rem)] font-black leading-[0.84] tracking-[-0.065em]">
              Visual Stories
              <span className="text-[#F22B2B]">.</span>
            </h1>

            {/* Description */}

            <p className="mt-7 max-w-2xl text-base leading-7 text-[#555] sm:text-lg sm:leading-8">
              Stories designed to be explored through
              images, moments and perspectives — seen from
              a different angle.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          STORIES GRID
      ===================================================== */}

      <section>
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-10">
          {/* Section heading */}

          <div className="mb-8 flex items-center justify-between border-b border-[#0A0A0A]/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 bg-[#F22B2B]" />

              <h2 className="text-[11px] font-black uppercase tracking-[0.2em]">
                Latest Visual Stories
              </h2>
            </div>

            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#888]">
              {stories.length}{" "}
              {stories.length === 1
                ? "Story"
                : "Stories"}
            </span>
          </div>

          {/* =================================================
              EMPTY STATE
          ================================================= */}

          {stories.length === 0 ? (
            <div className="border border-[#0A0A0A]/10 bg-white px-6 py-24 text-center">
              <Images className="mx-auto h-9 w-9 text-[#F22B2B]" />

              <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#777]">
                The Next Angle
              </p>

              <h2 className="mt-3 text-2xl font-black tracking-tight">
                Visual Stories are coming soon.
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#777]">
                Our editorial team is preparing new
                visual stories.
              </p>
            </div>
          ) : (
            /* =================================================
               VISUAL STORY GRID
            ================================================= */

            <div className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-20">
              {stories.map((story) => {
                const image = getPreviewImage(story);

                return (
                  <Link
                    key={story.id}
                    href={`/story/${story.slug}`}
                    className="group block"
                  >
                    <article className="relative">
                      {/* ========================================
                          IMAGE
                      ======================================== */}

                      <div className="relative aspect-[0.88] overflow-visible rounded-[14px]">
                        <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[#D9D9D9]">
                          {image ? (
                            <img
                              src={image}
                              alt={story.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#D9D9D9]">
                              <Images className="h-10 w-10 text-black/20" />
                            </div>
                          )}

                          {/* ==================================
                              SUBTLE IMAGE OVERLAY
                          ================================== */}

                          <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/10" />

                          {/* ==================================
                              VISUAL STORY ICON
                          ================================== */}

                          <div className="absolute right-3 top-3 sm:right-4 sm:top-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#292929] shadow-[0_2px_8px_rgba(0,0,0,0.22)]">
                              <Images
                                className="h-[18px] w-[18px] text-white"
                                strokeWidth={2.2}
                              />
                            </div>
                          </div>
                        </div>

                        {/* ==================================
                            TITLE OVERLAP BOX
                        ================================== */}

                        <div className="absolute bottom-[-28px] left-4 right-4 bg-white px-4 py-4 shadow-[0_2px_10px_rgba(0,0,0,0.07)] transition-all duration-300 ease-out group-hover:bottom-[-24px] sm:left-5 sm:right-5 sm:px-4 sm:py-4">
                          <h2 className="line-clamp-3 text-[17px] font-medium leading-[1.38] tracking-[-0.015em] text-[#0A0A0A]">
                            {story.title}
                          </h2>
                        </div>
                      </div>

                      {/* ========================================
                          CATEGORY
                      ======================================== */}

                      <div className="px-4 pt-10 sm:px-5">
                        <span className="text-[12px] font-normal text-black/55">
                          {getCategory(story)}
                        </span>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}