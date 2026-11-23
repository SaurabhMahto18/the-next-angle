import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Camera, ArrowUpRight, ChevronRight } from "lucide-react";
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
    description: "Explore photo stories from The Next Angle.",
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
  photo_stories: PhotoStoryRelation[] | null;
};

function getCategory(story: PhotoStory) {
  return story.category?.[0]?.name ?? "Photo Stories";
}

function getPreviewImage(story: PhotoStory) {
  const items = story.photo_stories?.[0]?.photo_story_items ?? [];
  const sortedItems = [...items].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  return story.cover_image_url ?? sortedItems[0]?.image_url ?? null;
}

function formatDate(value: string | null) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StoryImage({
  story,
  priority = false,
  className = "",
}: {
  story: PhotoStory;
  priority?: boolean;
  className?: string;
}) {
  const image = getPreviewImage(story);

  if (!image) {
    return (
      <div
        className={`flex h-full min-h-48 items-center justify-center bg-[#EDEAE0] ${className}`}
      >
        <Camera className="h-8 w-8 text-[#24262B]/25" />
      </div>
    );
  }

  return (
    <Image
      src={image}
      alt={story.title}
      width={1600}
      height={1000}
      unoptimized
      priority={priority}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px"
      className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] ${className}`}
    />
  );
}

function PhotoStoryCard({
  story,
  index,
}: {
  story: PhotoStory;
  index: number;
}) {
  const date = formatDate(story.published_at);

  return (
    <Link
      href={`/story/${story.slug}`}
      className="group block min-w-0"
    >
      <article>
        <div className="relative aspect-[5/3] overflow-hidden bg-[#EDEAE0]">
          <StoryImage story={story} />
          <span className="absolute left-0 top-0 bg-[#D52B2B] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.14em] text-white">
            {String(index + 2).padStart(2, "0")}
          </span>
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-[#101114]/90 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-white">
            <Camera className="h-3 w-3" />
            Photo story
          </span>
        </div>

        <div className="border-b border-[#24262B]/15 py-4">
          <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#D52B2B]">
              {getCategory(story)}
            </span>
            {date && (
              <>
                <span className="h-1 w-1 bg-[#24262B]/30" />
                <time
                  dateTime={story.published_at ?? undefined}
                  className="text-[10px] text-[#24262B]/45"
                >
                  {date}
                </time>
              </>
            )}
          </div>

          <h3 className="font-serif text-[21px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#24262B] transition-colors group-hover:text-[#D52B2B] sm:text-[23px]">
            {story.title}
          </h3>

          <span className="mt-4 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#24262B]/55 transition-colors group-hover:text-[#D52B2B]">
            View photo story
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </article>
    </Link>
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
    console.error("Photo Stories page fetch error:", error);
  }

  const stories = (data ?? []) as PhotoStory[];
  const featuredStory = stories[0] ?? null;
  const remainingStories = stories.slice(1);

  return (
    <main className="min-h-screen bg-[#F7F6F0] text-[#24262B]">
      {/* PAGE INTRO */}
      <section className="border-b border-[#24262B]/15">
        <div className="mx-auto max-w-[1340px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="flex flex-wrap items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#24262B]/50">
            <Link href="/" className="transition-colors hover:text-[#D52B2B]">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[#D52B2B]">Photo Stories</span>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(240px,390px)] md:items-end">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                The visual journal
              </p>
              <h1 className="font-serif text-[clamp(2.6rem,5.5vw,5rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
                Photo Stories<span className="text-[#D52B2B]">.</span>
              </h1>
            </div>

            <div className="md:pb-1">
              <p className="max-w-[390px] text-[14px] leading-[1.8] text-[#24262B]/65 sm:text-[15px]">
                A closer look at people, places, culture and the moments that
                deserve to be seen — one frame at a time.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#24262B]/45">
                <Camera className="h-3.5 w-3.5 text-[#D52B2B]" />
                {stories.length} {stories.length === 1 ? "story" : "stories"}{" "}
                in the collection
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STORIES */}
      <section className="mx-auto max-w-[1340px] px-5 py-9 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#24262B] pb-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#D52B2B]">
              Explore the collection
            </p>
            <h2 className="mt-1 font-serif text-[25px] font-semibold tracking-[-0.03em] sm:text-[29px]">
              Latest in pictures
            </h2>
          </div>
          <span className="pb-1 text-[9px] font-bold uppercase tracking-[0.13em] text-[#24262B]/45">
            Newest first
          </span>
        </div>

        {!featuredStory ? (
          <div className="border border-[#24262B]/15 bg-white px-6 py-20 text-center sm:py-24">
            <Camera className="mx-auto h-8 w-8 text-[#D52B2B]" />
            <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#24262B]/45">
              The Next Angle
            </p>
            <h2 className="mt-3 font-serif text-[26px] font-semibold tracking-[-0.03em]">
              The next frame is coming soon.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[13px] leading-7 text-[#24262B]/60">
              Our editorial team is preparing new photo-led stories. Check
              back soon for the latest visual reports.
            </p>
            <Link
              href="/latest"
              className="mt-6 inline-flex items-center gap-2 border-b border-[#D52B2B] pb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#D52B2B] transition-colors hover:text-[#24262B]"
            >
              Explore latest stories
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <>
            {/* FEATURED PHOTO STORY */}
            <Link
              href={`/story/${featuredStory.slug}`}
              className="group grid border border-[#24262B]/15 bg-white lg:grid-cols-[1.35fr_0.85fr]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#EDEAE0] lg:aspect-auto lg:min-h-[410px]">
                <StoryImage story={featuredStory} priority />
                <span className="absolute left-0 top-0 bg-[#D52B2B] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                  Featured photo story
                </span>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                <div>
                  <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.15em]">
                    <span className="text-[#D52B2B]">
                      {getCategory(featuredStory)}
                    </span>
                    {formatDate(featuredStory.published_at) && (
                      <>
                        <span className="h-1 w-1 bg-[#24262B]/30" />
                        <time
                          dateTime={featuredStory.published_at ?? undefined}
                          className="text-[#24262B]/45"
                        >
                          {formatDate(featuredStory.published_at)}
                        </time>
                      </>
                    )}
                  </div>

                  <h3 className="mt-5 max-w-[520px] font-serif text-[30px] font-semibold leading-[1.08] tracking-[-0.04em] transition-colors group-hover:text-[#D52B2B] sm:text-[38px] lg:text-[42px]">
                    {featuredStory.title}
                  </h3>

                  <p className="mt-5 max-w-[440px] text-[13px] leading-[1.85] text-[#24262B]/60">
                    Explore the moments, details and perspectives behind this
                    visual story.
                  </p>
                </div>

                <div className="mt-9 flex items-center justify-between border-t border-[#24262B]/15 pt-5">
                  <span className="text-[9px] font-bold uppercase tracking-[0.15em]">
                    View the story
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center border border-[#24262B]/20 transition-colors group-hover:border-[#D52B2B] group-hover:bg-[#D52B2B] group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>

            {/* REMAINING STORIES */}
            {remainingStories.length > 0 && (
              <div className="mt-12">
                <div className="mb-5 flex items-center justify-between border-b border-[#24262B]/20 pb-3">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.16em]">
                    More photo stories
                  </h2>
                  <span className="text-[9px] text-[#24262B]/45">
                    {remainingStories.length}{" "}
                    {remainingStories.length === 1 ? "story" : "stories"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingStories.map((story, index) => (
                    <PhotoStoryCard
                      key={story.id}
                      story={story}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* EDITORIAL FOOTER STRIP */}
      {stories.length > 0 && (
        <section className="border-t border-[#24262B]/15 bg-[#EDEAE0]">
          <div className="mx-auto flex max-w-[1340px] flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#D52B2B]">
                The Next Angle
              </p>
              <p className="mt-1 font-serif text-[21px] font-semibold tracking-[-0.02em]">
                See the story differently.
              </p>
            </div>
            <Link
              href="/latest"
              className="inline-flex items-center justify-between gap-8 border border-[#24262B] px-4 py-3 text-[9px] font-bold uppercase tracking-[0.13em] transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white"
            >
              Explore all stories
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
