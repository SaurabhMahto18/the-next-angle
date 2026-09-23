import type { Metadata } from "next";
import Link from "next/link";
import { Camera, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const SITE_URL = "https://thenextangle.vercel.app";

export const metadata: Metadata = {
  title: "Photo Stories | The Next Angle",
  description:
    "Explore photo stories from The Next Angle — people, places, culture, travel and moments seen from a different angle.",
  alternates: {
    canonical: `${SITE_URL}/photo-stories`,
  },
  openGraph: {
    title: "Photo Stories | The Next Angle",
    description:
      "Explore photo stories from The Next Angle — people, places, culture, travel and moments seen from a different angle.",
    url: `${SITE_URL}/photo-stories`,
    siteName: "The Next Angle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photo Stories | The Next Angle",
    description:
      "Explore photo stories from The Next Angle.",
  },
};

type PhotoStoryItem = {
  id: string;
  image_url: string;
  caption: string | null;
  credit: string | null;
  sort_order: number;
};

type PhotoStoryRelation = {
  id: string;
  photo_story_items: PhotoStoryItem[];
};

type PhotoStory = {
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
  photo_stories:
    | PhotoStoryRelation[]
    | null;
};

function getCategory(story: PhotoStory) {
  return story.category?.[0]?.name ?? "Photo Stories";
}

function getPreviewImage(story: PhotoStory) {
  const items =
    story.photo_stories?.[0]?.photo_story_items ?? [];

  const sortedItems = [...items].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return (
    story.cover_image_url ??
    sortedItems[0]?.image_url ??
    null
  );
}

export default async function PhotoStoriesPage() {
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
      photo_stories(
        id,
        photo_story_items(
          id,
          image_url,
          caption,
          credit,
          sort_order
        )
      )
    `)
    .eq("status", "published")
    .eq("is_photo_story", true)
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Photo Stories page fetch error:",
      error
    );
  }

  const stories = (data ?? []) as PhotoStory[];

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
                Photo Stories
              </span>
            </div>

            {/* Heading */}

            <h1 className="text-[clamp(3.4rem,8vw,7rem)] font-black leading-[0.84] tracking-[-0.065em]">
              Photo Stories
              <span className="text-[#F22B2B]">.</span>
            </h1>

            {/* Description */}

            <p className="mt-7 max-w-2xl text-base leading-7 text-[#555] sm:text-lg sm:leading-8">
              Stories told through photographs, people,
              places and moments — seen from a different
              angle.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          STORIES GRID
      ===================================================== */}

      <section>
        <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-10">
          {/* Section heading */}

          <div className="mb-7 flex items-center justify-between border-b border-[#0A0A0A]/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 bg-[#F22B2B]" />

              <h2 className="text-[11px] font-black uppercase tracking-[0.2em]">
                Latest Photo Stories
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
              <Camera className="mx-auto h-9 w-9 text-[#F22B2B]" />

              <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#777]">
                The Next Angle
              </p>

              <h2 className="mt-3 text-2xl font-black tracking-tight">
                Photo Stories are coming soon.
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#777]">
                Our editorial team is preparing new
                photo-led stories.
              </p>
            </div>
          ) : (
            /* =================================================
               GRID
            ================================================= */

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {stories.map((story) => {
                const image = getPreviewImage(story);

                return (
                  <Link
                    key={story.id}
                    href={`/story/${story.slug}`}
                    className="group block"
                  >
                    <article className="relative overflow-hidden bg-[#111]">
                      {/* ======================================
                          IMAGE
                      ====================================== */}

                      <div className="relative aspect-[16/10] overflow-hidden">
                        {image ? (
                          <img
                            src={image}
                            alt={story.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#151515]">
                            <Camera className="h-9 w-9 text-white/20" />
                          </div>
                        )}

                        {/* ==================================
                            DARK OVERLAY
                        ================================== */}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/5 opacity-85 transition-opacity duration-500 group-hover:opacity-95" />

                        {/* ==================================
                            PHOTO STORY BADGE
                        ================================== */}

                        <div className="absolute right-3 top-3 sm:right-4 sm:top-4">
                          <div className="flex items-center gap-1.5 bg-black/75 px-2.5 py-1.5 backdrop-blur-sm">
                            <Camera className="h-3 w-3 text-white" />

                            <span className="text-[8px] font-black uppercase tracking-[0.13em] text-white">
                              Photo Story
                            </span>
                          </div>
                        </div>

                        {/* ==================================
                            TITLE + CATEGORY
                        ================================== */}

                        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                          {/* Category */}

                          <div className="mb-2">
                            <span className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                              {getCategory(story)}
                            </span>
                          </div>

                          {/* Title */}

                          <h3 className="max-w-[95%] text-xl font-black leading-[1.03] tracking-[-0.025em] text-white sm:text-[22px] lg:text-[24px]">
                            {story.title}
                          </h3>
                        </div>

                        {/* ==================================
                            HOVER LINE
                        ================================== */}

                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 h-[3px] w-0 bg-[#F22B2B] transition-[width] duration-500 ease-out group-hover:w-full"
                        />
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          BOTTOM EDITORIAL STRIP
      ===================================================== */}

      {stories.length > 0 && (
        <section className="border-t border-[#0A0A0A]/10">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-4 border-l-2 border-[#F22B2B] pl-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-[#555]">
                See the story differently.
              </p>

              <span className="text-[9px] font-black uppercase tracking-[0.18em] text-[#999]">
                The Next Angle
              </span>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}