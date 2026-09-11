import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "See the Story Differently",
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
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">

          <Reveal>
            <div className="mb-8 flex items-center justify-between border-b border-black/10 pb-4">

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

          {featured ? (
            <Reveal delay={0.08}>
              <Link
                href={`/story/${featured.slug}`}
                className="group block"
              >
                <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">

                  {/* IMAGE */}

                  <div className="relative aspect-[16/9] overflow-hidden bg-[#E8E5DE]">

                    {featured.cover_image_url ? (
                      <Image
                        src={featured.cover_image_url}
                        alt={featured.title}
                        fill
                        priority
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                        sizes="(max-width: 1024px) 100vw, 70vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-sm uppercase tracking-[0.15em] text-[#999999]">
                          the next angle.
                        </span>
                      </div>
                    )}

                  </div>

                  {/* CONTENT */}

                  <div className="flex flex-col justify-center">

                    {featured.categories && (
                      <div className="mb-5">

                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                          {getRelation(
                            featured.categories
                          )?.name ?? "Story"}
                        </span>

                      </div>
                    )}

                    <h1 className="text-4xl font-bold leading-[1.05] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-5xl lg:text-[4.2rem]">
                      {featured.title}
                    </h1>

                    {featured.subtitle && (
                      <p className="mt-6 text-lg leading-relaxed text-[#666666] lg:text-xl">
                        {featured.subtitle}
                      </p>
                    )}

                    {featured.excerpt && (
                      <p className="mt-5 text-sm leading-7 text-[#666666]">
                        {featured.excerpt}
                      </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">

                      {featured.authors && (
                        <span className="text-sm font-medium">
                          {getRelation(
                            featured.authors
                          )?.name ??
                            "The Next Angle"}
                        </span>
                      )}

                      <span className="text-[#999999]">
                        ·
                      </span>

                      <ArticleTime
                        publishedAt={
                          featured.published_at
                        }
                        showExact={false}
                      />

                      {featured.reading_time && (
                        <>
                          <span className="text-[#999999]">
                            ·
                          </span>

                          <span className="text-xs text-[#666666]">
                            {featured.reading_time}{" "}
                            min read
                          </span>
                        </>
                      )}

                    </div>

                    <div className="mt-8 border-t border-black/10 pt-5 text-xs font-semibold uppercase tracking-[0.15em]">
                      Read Story →
                    </div>

                  </div>

                </div>
              </Link>
            </Reveal>
          ) : (
            <Reveal>
              <div className="border border-black/10 px-6 py-20 text-center">
                <p className="text-sm text-[#666666]">
                  No published stories yet.
                </p>
              </div>
            </Reveal>
          )}

        </div>
      </section>

      {/* =====================================
          LATEST STORIES
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

        <Reveal>
          <div className="mb-10 flex items-end justify-between border-b border-black/10 pb-5">

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                The Latest
              </p>

              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Stories worth your attention.
              </h2>
            </div>

            <Link
              href="/latest"
              className="hidden text-xs font-semibold uppercase tracking-[0.15em] text-[#666666] transition-colors hover:text-[#F22B2B] sm:block"
            >
              All Stories →
            </Link>

          </div>
        </Reveal>

        {latestArticles.length > 0 ? (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">

            {latestArticles.map(
              (article, index) => {

                const category =
                  getRelation(
                    article.categories
                  );

                const author =
                  getRelation(
                    article.authors
                  );

                return (
                  <Reveal
                    key={article.id}
                    delay={
                      (index % 3) * 0.06
                    }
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
                              src={
                                article.cover_image_url
                              }
                              alt={
                                article.title
                              }
                              fill
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <span className="text-xs uppercase tracking-[0.15em] text-[#999999]">
                                the next angle.
                              </span>
                            </div>
                          )}

                        </div>
                      </Link>

                      {/* CONTENT */}

                      <div className="pt-5">

                        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em]">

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
                              <span className="text-[#999999]">
                                ·
                              </span>

                              <span className="text-[#666666]">
                                Trending
                              </span>
                            </>
                          )}

                        </div>

                        <Link
                          href={`/story/${article.slug}`}
                        >
                          <h3 className="mt-3 text-2xl font-bold leading-tight tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B]">
                            {article.title}
                          </h3>
                        </Link>

                        {article.subtitle && (
                          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#666666]">
                            {article.subtitle}
                          </p>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-black/10 pt-4">

                          {author?.name && (
                            <span className="text-xs font-medium text-[#0A0A0A]">
                              {author.name}
                            </span>
                          )}

                          <span className="text-xs text-[#999999]">
                            ·
                          </span>

                          <ArticleTime
                            publishedAt={
                              article.published_at
                            }
                            showExact={false}
                          />

                          {article.reading_time && (
                            <>
                              <span className="text-xs text-[#999999]">
                                ·
                              </span>

                              <span className="text-xs text-[#666666]">
                                {article.reading_time}{" "}
                                min read
                              </span>
                            </>
                          )}

                        </div>

                      </div>

                    </article>
                  </Reveal>
                );
              }
            )}

          </div>
        ) : (
          <div className="border border-black/10 px-6 py-16 text-center">
            <p className="text-sm text-[#666666]">
              More stories are coming soon.
            </p>
          </div>
        )}

        <div className="mt-12 border-t border-black/10 pt-6 sm:hidden">
          <Link
            href="/latest"
            className="text-xs font-semibold uppercase tracking-[0.15em]"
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

          <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

            <Reveal>
              <div className="mb-10 flex items-end justify-between border-b border-black/10 pb-5">

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                    Most Read
                  </p>

                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    What readers are reading.
                  </h2>
                </div>

                <Link
                  href="/trending"
                  className="hidden text-xs font-semibold uppercase tracking-[0.15em] text-[#666666] transition-colors hover:text-[#F22B2B] sm:block"
                >
                  Trending →
                </Link>

              </div>
            </Reveal>

            <div className="divide-y divide-black/10 border-y border-black/10">

              {mostReadArticles.map(
                (article, index) => {

                  const category =
                    getRelation(
                      article.categories
                    );

                  return (
                    <Reveal
                      key={article.id}
                      delay={index * 0.05}
                    >
                      <Link
                        href={`/story/${article.slug}`}
                        className="group grid gap-5 py-6 md:grid-cols-[70px_1fr_auto] md:items-center"
                      >

                        {/* NUMBER */}

                        <span className="text-4xl font-black tracking-[-0.05em] text-black/15 transition-colors group-hover:text-[#F22B2B]/30">
                          {String(
                            index + 1
                          ).padStart(2, "0")}
                        </span>

                        {/* CONTENT */}

                        <div>

                          <div className="mb-2 flex flex-wrap items-center gap-3 text-[9px] font-bold uppercase tracking-[0.18em]">

                            <span className="text-[#F22B2B]">
                              {category?.name ??
                                "Story"}
                            </span>

                            <span className="text-[#999999]">
                              •
                            </span>

                            <span className="text-[#888888]">
                              {article.views ??
                                0}{" "}
                              views
                            </span>

                          </div>

                          <h3 className="max-w-3xl text-xl font-bold leading-tight tracking-tight transition-colors group-hover:text-[#F22B2B] sm:text-2xl">
                            {article.title}
                          </h3>

                          <div className="mt-2 flex items-center gap-2 text-xs text-[#888888]">

                            <ArticleTime
                              publishedAt={
                                article.published_at
                              }
                              showExact={false}
                            />

                            {article.reading_time && (
                              <>
                                <span>
                                  ·
                                </span>

                                <span>
                                  {
                                    article.reading_time
                                  }{" "}
                                  min read
                                </span>
                              </>
                            )}

                          </div>

                        </div>

                        {/* ARROW */}

                        <span className="hidden text-xl text-black/30 transition-all group-hover:translate-x-1 group-hover:text-[#F22B2B] md:block">
                          →
                        </span>

                      </Link>
                    </Reveal>
                  );
                }
              )}

            </div>

          </div>

        </section>
      )}

      {/* =====================================
          EDITORIAL CTA
      ====================================== */}

      <section className="border-y border-black/10 bg-[#0A0A0A] text-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">

              <div className="max-w-3xl">

                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  the next angle.
                </p>

                <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                  The headline is only the beginning.
                </h2>

                <p className="mt-5 max-w-2xl text-base leading-7 text-white/60">
                  We look beyond what happened to
                  understand why it matters, what
                  others see differently, and what
                  could happen next.
                </p>

              </div>

              <Link
                href="/about"
                className="inline-flex w-fit border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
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