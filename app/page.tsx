import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import HeroCarousel from "@/app/HeroCarousel";
import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "The Next Angle - See the Story Differently",
  description:
    "Discover thoughtful stories, culture, technology, ideas and perspectives from the next angle.",
  alternates: {
    canonical: "https://thenextangle.vercel.app",
  },
  openGraph: {
    type: "website",
    url: "https://thenextangle.vercel.app",
    siteName: "the next angle.",
    title: "See the Story Differently | the next angle.",
    description:
      "Discover thoughtful stories, culture, technology, ideas and perspectives from the next angle.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "the next angle.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "See the Story Differently | the next angle.",
    description:
      "Discover thoughtful stories, culture, technology, ideas and perspectives from the next angle.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

type HomepageArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  published_at: string | null;
  reading_time: number | null;
  cover_image_url: string | null;
  is_featured: boolean | null;
  is_trending: boolean | null;
  is_daily: boolean | null;

  categories:
  | {
    name: string;
    slug: string;
  }
  | {
    name: string;
    slug: string;
  }[]
  | null;

  authors:
  | {
    name: string;
    slug: string;
  }
  | {
    name: string;
    slug: string;
  }[]
  | null;
};

type MostReadArticle = {
  id: string;
  title: string;
  slug: string;
  published_at: string | null;
  views: number | null;
  reading_time: number | null;
  cover_image_url: string | null;

  categories:
  | {
    name: string;
    slug: string;
  }
  | {
    name: string;
    slug: string;
  }[]
  | null;

  authors:
  | {
    name: string;
    slug: string;
  }
  | {
    name: string;
    slug: string;
  }[]
  | null;
};

async function getHomepageArticles() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      subtitle,
      excerpt,
      published_at,
      reading_time,
      cover_image_url,
      is_featured,
      is_trending,
      is_daily,
      categories (
        name,
        slug
      ),
      authors (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Failed to fetch homepage articles:",
      error
    );

    return [];
  }

  return (data ?? []) as unknown as HomepageArticle[];
}

async function getMostReadArticles(limit = 5) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      published_at,
      views,
      reading_time,
      cover_image_url,
      categories (
        name,
        slug
      ),
      authors (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .order("views", {
      ascending: false,
    })
    .limit(limit);

  if (error) {
    console.error(
      "Failed to fetch most read articles:",
      error
    );

    return [];
  }

  return (data ?? []) as unknown as MostReadArticle[];
}

export default async function HomePage() {
  const [articles, mostReadArticles] =
    await Promise.all([
      getHomepageArticles(),
      getMostReadArticles(5),
    ]);

  const featured =
    articles.find(
      (article) => article.is_featured
    ) ?? articles[0];

  const remaining = articles.filter(
    (article) =>
      article.id !== featured?.id
  );

  const latestArticles =
    remaining.slice(0, 6);

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =====================================
    HERO / FEATURED STORY
====================================== */}

      <section className="border-b border-black/10">
        <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-8 lg:py-8">
          <Reveal>
            <div className="mb-0 flex items-center justify-between border-b border-black/10 pb-3">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                Featured Story
              </span>

              <Link
                href="/latest"
                className="text-xs font-medium uppercase tracking-[0.15em] text-[#666666] transition-colors hover:text-[#F22B2B]"
              >
                View Latest →
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.8}>
            <HeroCarousel
              articles={articles
                .filter(
                  (article) =>
                    article.is_featured || article.is_trending
                )
                .slice(0, 5)}
            />
          </Reveal>
        </div>
      </section>
      {/* =====================================
    LATEST STORIES
====================================== */}

      <section className="mx-auto max-w-[1440px] px-6 py-8 lg:px-8 lg:py-10">
        <Reveal>
          <div className="mb-7 flex items-end justify-between border-b border-black/10 pb-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                The Latest
              </p>

              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Stories worth your attention.
              </h2>
            </div>

            <Link
              href="/latest"
              className="hidden text-[11px] font-semibold uppercase tracking-[0.15em] text-[#666666] transition-colors hover:text-[#F22B2B] sm:block"
            >
              All Stories →
            </Link>
          </div>
        </Reveal>

        {latestArticles.length > 0 ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {latestArticles.map((article, index) => {
              const category = getRelation(article.categories);
              const author = getRelation(article.authors);

              return (
                <Reveal
                  key={article.id}
                  delay={(index % 4) * 0.05}
                >
                  <article className="group">
                    {/* IMAGE */}
                    <Link
                      href={`/story/${article.slug}`}
                      className="block"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E5DE]">
                        {article.cover_image_url ? (
                          <Image
                            src={article.cover_image_url}
                            alt={article.title}
                            fill
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <span className="text-[10px] uppercase tracking-[0.15em] text-[#999999]">
                              the next angle.
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* CONTENT */}
                    <div className="pt-4">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em]">
                        {category?.name && (
                          <Link
                            href={`/category/${category.slug}`}
                            className="text-[#F22B2B] hover:underline"
                          >
                            {category.name}
                          </Link>
                        )}

                        {article.is_trending && (
                          <>
                            <span className="text-[#999999]">·</span>

                            <span className="text-[#777777]">
                              Trending
                            </span>
                          </>
                        )}
                      </div>

                      <Link href={`/story/${article.slug}`}>
                        <h3 className="mt-2.5 line-clamp-3 text-lg font-bold leading-[1.2] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-xl">
                          {article.title}
                        </h3>
                      </Link>

                      {article.subtitle && (
                        <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-[#666666]">
                          {article.subtitle}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-black/10 pt-3">
                        {author?.name && (
                          <span className="text-[11px] font-medium text-[#0A0A0A]">
                            {author.name}
                          </span>
                        )}

                        {author?.name && (
                          <span className="text-[11px] text-[#999999]">
                            ·
                          </span>
                        )}

                        <span className="text-[11px] text-[#999999]">
                          <ArticleTime
                            publishedAt={article.published_at}
                            showExact={false}
                          />
                        </span>

                        {article.reading_time && (
                          <>
                            <span className="text-[11px] text-[#999999]">
                              ·
                            </span>

                            <span className="text-[11px] text-[#777777]">
                              {article.reading_time} min read
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="border border-black/10 px-6 py-10 text-center">
            <p className="text-sm text-[#666666]">
              More stories are coming soon.
            </p>
          </div>
        )}

        <div className="mt-10 border-t border-black/10 pt-5 sm:hidden">
          <Link
            href="/latest"
            className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#0A0A0A] transition-colors hover:text-[#F22B2B]"
          >
            View All Stories →
          </Link>
        </div>
      </section>

      {/* =====================================
          MOST READ
      ====================================== */}


      {mostReadArticles.length > 0 && (
        <section className="border-y border-black/10 bg-white">
          <div className="mx-auto max-w-[1440px] px-6 py-8 lg:px-8 lg:py-10">
            <Reveal>
              <div className="mb-7 flex items-end justify-between border-b border-black/10 pb-4">
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                    Most Read
                  </p>

                  <h2 className="text-2xl font-bold sm:text-3xl">
                    What readers are reading.
                  </h2>
                </div>

                <Link
                  href="/trending"
                  className="hidden text-[11px] font-semibold uppercase tracking-[0.15em] text-[#666666] transition-colors hover:text-[#F22B2B] sm:block"
                >
                  Trending →
                </Link>
              </div>
            </Reveal>

            <div className="divide-y divide-black/10 border-y border-black/10">
              {mostReadArticles.map((article, index) => {
                const category = getRelation(article.categories);

                return (
                  <Reveal
                    key={article.id}
                    delay={index * 0.04}
                  >
                    <Link
                      href={`/story/${article.slug}`}
                      className="group grid gap-4 py-5 transition-colors md:grid-cols-[54px_1fr_auto] md:items-center"
                    >
                      {/* NUMBER */}
                      <span className="text-3xl font-black tracking-[-0.05em] text-black/15 transition-colors group-hover:text-[#F22B2B]/40">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {/* CONTENT */}
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]">
                          <span className="text-[#F22B2B]">
                            {category?.name ?? "Story"}
                          </span>

                          <span className="text-[#999999]">
                            •
                          </span>

                          <span className="text-[#888888]">
                            {article.views ?? 0} views
                          </span>
                        </div>

                        <h3 className="max-w-3xl text-lg font-bold leading-tight tracking-tight transition-colors group-hover:text-[#F22B2B] sm:text-xl">
                          {article.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#888888]">
                          <ArticleTime
                            publishedAt={article.published_at}
                            showExact={false}
                          />

                          {article.reading_time && (
                            <>
                              <span>·</span>

                              <span>
                                {article.reading_time} min read
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* ARROW */}
                      <span className="hidden text-lg text-black/30 transition-all group-hover:translate-x-1 group-hover:text-[#F22B2B] md:block">
                        →
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>

            <div className="mt-5 sm:hidden">
              <Link
                href="/trending"
                className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#0A0A0A] transition-colors hover:text-[#F22B2B]"
              >
                View Trending Stories →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* =====================================
    CATEGORY HIGHLIGHTS
====================================== */}

<section className="border-y border-black/10 bg-[#F7F6F2]">
  <div className="mx-auto max-w-[1440px] px-6 py-6 lg:px-8 lg:py-8">
    <Reveal>
      <div className="mb-7 flex items-end justify-between border-b border-black/10 pb-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
            Explore
          </p>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Find your next angle.
          </h2>
        </div>

        <Link
          href="/categories"
          className="hidden text-[11px] font-semibold uppercase tracking-[0.15em] text-[#666666] transition-colors hover:text-[#F22B2B] sm:block"
        >
          All Categories →
        </Link>
      </div>
    </Reveal>

    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[
        {
          name: "AI & Technology",
          slug: "ai-and-technology",
          description: "The ideas shaping tomorrow.",
          number: "01",
        },
        {
          name: "Business & Economy",
          slug: "business-economy",
          description: "Intelligence, innovation and what comes next.",
          number: "02",
        },
        {
          name: "Geopolitics",
          slug: "geopolitics",
          description: "Stories from the heart of India.",
          number: "03",
        },
        {
          name: "Culture",
          slug: "culture",
          description: "People, heritage and changing identities.",
          number: "04",
        },
      ].map((category, index) => (
        <Reveal
          key={category.slug}
          delay={index * 0.05}
        >
          <Link
            href={`/category/${category.slug}`}
            className="group block border border-black/10 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F22B2B]/40 hover:bg-[#0A0A0A] hover:text-white"
          >
            <div className="flex items-start justify-between">
              <span className="text-3xl font-black tracking-[-0.06em] text-black/15 transition-colors group-hover:text-white/25">
                {category.number}
              </span>

              <span className="text-lg text-black/30 transition-all group-hover:translate-x-1 group-hover:text-[#F22B2B]">
                →
              </span>
            </div>

            <h3 className="mt-8 text-xl font-bold tracking-tight">
              {category.name}
            </h3>

            <p className="mt-2 text-sm leading-5 text-[#777777] transition-colors group-hover:text-white/60">
              {category.description}
            </p>

            <div className="mt-5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#F22B2B]">
              Explore Stories
            </div>
          </Link>
        </Reveal>
      ))}
    </div>

    <div className="mt-6 sm:hidden">
      <Link
        href="/categories"
        className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#0A0A0A]"
      >
        View All Categories →
      </Link>
    </div>
  </div>
</section>

      {/* =====================================
          EDITORIAL CTA
      ====================================== */}


<section className="border-y border-black/10 bg-[#0A0A0A] text-white">
  <div className="mx-auto max-w-[1440px] px-6 py-6 lg:px-8 lg:py-8">
    <Reveal>
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="max-w-3xl">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
            The Next Angle
          </p>

          <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            The headline is only the beginning.
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/60 sm:text-base sm:leading-7">
            We look beyond what happened to understand why it matters,
            what others see differently, and what could happen next.
          </p>
        </div>

        <Link
          href="/about"
          className="inline-flex w-fit items-center border border-white/30 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] transition-all duration-300 hover:border-[#F22B2B] hover:bg-[#F22B2B]"
        >
          About The Next Angle →
        </Link>
      </div>
    </Reveal>
  </div>
</section>

    </main>
  );
}

/* =====================================
   SUPABASE RELATION HELPER
===================================== */

function getRelation<T>(
  relation: T | T[] | null | undefined
): T | null {
  if (!relation) {
    return null;
  }

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}