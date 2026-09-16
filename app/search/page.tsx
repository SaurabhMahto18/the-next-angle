import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Search News & Stories | The Next Angle India News",
  description:
    "Search The Next Angle India News for stories, perspectives, analysis and updates across technology, business, geopolitics, culture, history and more.",
  keywords: [
    "The Next Angle search",
    "India news search",
    "latest news search",
    "news stories",
    "India news",
    "news analysis",
    "The Next Angle",
  ],
  alternates: {
    canonical: "/search",
  },
  openGraph: {
    title:
      "Search News & Stories | The Next Angle India News",
    description:
      "Search stories, perspectives, analysis and updates from The Next Angle India News.",
    type: "website",
    url: "/search",
    siteName: "The Next Angle India News",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Search News & Stories | The Next Angle",
    description:
      "Search stories, perspectives, analysis and updates from The Next Angle India News.",
  },
  robots: {
    index: false,
    follow: true,
  },
};

type SearchArticle = {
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

type Relation<T> = T | T[] | null;

function getRelation<T>(
  relation: Relation<T>,
): T | null {
  if (!relation) {
    return null;
  }

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}

async function searchArticles(
  query: string,
) {
  const supabase =
    await createClient();

  const cleanQuery =
    query.trim();

  if (!cleanQuery) {
    return [];
  }

  const searchPattern =
    `%${cleanQuery}%`;

  const { data, error } =
    await supabase
      .from("articles")
      .select(
        `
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
        `,
      )
      .eq("status", "published")
      .or(
        `title.ilike.${searchPattern},subtitle.ilike.${searchPattern},excerpt.ilike.${searchPattern}`,
      )
      .order("published_at", {
        ascending: false,
      })
      .limit(50);

  if (error) {
    console.error(
      "Search error:",
      error,
    );

    return [];
  }

  return (data ??
    []) as SearchArticle[];
}

type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({
  searchParams,
}: Props) {
  const params =
    await searchParams;

  const query =
    typeof params.q === "string"
      ? params.q.trim()
      : "";

  const articles =
    await searchArticles(query);

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* ==================================================
          SEARCH HERO
      ================================================== */}

      <section className="border-b border-black/15 bg-[#F7F5F0]">

        <div className="mx-auto w-full max-w-[1440px] px-5 pb-10 pt-10 sm:px-8 sm:pb-12 sm:pt-12 lg:px-10 lg:pb-14 lg:pt-14">

          {/* TOP LABEL */}

          <div className="flex items-center gap-3">

            <span className="h-[2px] w-8 bg-[#F22B2B]" />

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
              The Next Angle Search
            </p>

          </div>

          {/* TITLE */}

          <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_0.65fr] lg:items-end">

            <div>

              <h1 className="max-w-4xl text-4xl font-black leading-[0.92] tracking-[-0.055em] sm:text-5xl lg:text-6xl xl:text-7xl">
                Find the story
                <br />
                behind the story.
              </h1>

            </div>

            <p className="max-w-lg text-sm leading-6 text-black/55 lg:justify-self-end lg:pb-1">
              Search across The Next Angle for reporting,
              perspectives, ideas and stories that go beyond
              the headline.
            </p>

          </div>

          {/* ==================================================
              SEARCH FORM
          ================================================== */}

          <form
            action="/search"
            method="GET"
            className="mt-9 flex w-full border-y border-black bg-white sm:mt-10"
          >

            <label
              htmlFor="search-page-input"
              className="sr-only"
            >
              Search stories
            </label>

            <div className="flex min-w-0 flex-1 items-center">

              <span className="hidden px-5 text-black/30 sm:block">
                /
              </span>

              <input
                id="search-page-input"
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search by topic, story or keyword..."
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm font-medium text-black outline-none placeholder:text-black/35 sm:px-2 sm:py-5 sm:text-base"
              />

            </div>

            <button
              type="submit"
              className="flex shrink-0 items-center gap-2 bg-[#0A0A0A] px-5 text-[10px] font-bold uppercase tracking-[0.15em] text-white transition-colors duration-200 hover:bg-[#F22B2B] sm:px-7"
            >
              Search
              <span className="text-sm">
                →
              </span>
            </button>

          </form>

        </div>

      </section>

      {/* ==================================================
          SEARCH CONTENT
      ================================================== */}

      <section className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-8 sm:py-11 lg:px-10 lg:py-14">

        {/* ==================================================
            INITIAL STATE
        ================================================== */}

        {!query && (
          <Reveal>

            <div className="border-y border-black/15 bg-white">

              <div className="grid lg:grid-cols-[1fr_1fr]">

                {/* LEFT */}

                <div className="border-b border-black/15 px-5 py-10 sm:px-8 sm:py-12 lg:border-b-0 lg:border-r lg:px-10 lg:py-14">

                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Start Exploring
                  </p>

                  <h2 className="mt-3 max-w-xl text-2xl font-black leading-tight tracking-[-0.04em] sm:text-3xl">
                    What are you looking for?
                  </h2>

                  <p className="mt-4 max-w-xl text-sm leading-6 text-black/55">
                    Search for a topic, person, idea, event or
                    keyword to discover stories published by
                    The Next Angle.
                  </p>

                </div>

                {/* RIGHT */}

                <div className="px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">

                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/35">
                    Explore Sections
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">

                    <Link
                      href="/latest"
                      className="group border-b border-black/15 pb-3 text-sm font-bold transition-colors hover:text-[#F22B2B]"
                    >
                      Latest Stories
                      <span className="ml-2 text-black/30 transition-colors group-hover:text-[#F22B2B]">
                        →
                      </span>
                    </Link>

                    <Link
                      href="/trending"
                      className="group border-b border-black/15 pb-3 text-sm font-bold transition-colors hover:text-[#F22B2B]"
                    >
                      Trending
                      <span className="ml-2 text-black/30 transition-colors group-hover:text-[#F22B2B]">
                        →
                      </span>
                    </Link>

                    <Link
                      href="/daily-angle"
                      className="group border-b border-black/15 pb-3 text-sm font-bold transition-colors hover:text-[#F22B2B]"
                    >
                      Daily Angle
                      <span className="ml-2 text-black/30 transition-colors group-hover:text-[#F22B2B]">
                        →
                      </span>
                    </Link>

                    <Link
                      href="/about"
                      className="group border-b border-black/15 pb-3 text-sm font-bold transition-colors hover:text-[#F22B2B]"
                    >
                      About Us
                      <span className="ml-2 text-black/30 transition-colors group-hover:text-[#F22B2B]">
                        →
                      </span>
                    </Link>

                  </div>

                </div>

              </div>

            </div>

          </Reveal>
        )}

        {/* ==================================================
            RESULTS HEADER
        ================================================== */}

        {query && (
          <div className="mb-7 border-b border-black/15 pb-5 sm:mb-8 sm:pb-6">

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

              <div className="min-w-0">

                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Search Results
                </p>

                <h2 className="mt-2 break-words text-2xl font-black leading-tight tracking-[-0.04em] sm:text-3xl lg:text-4xl">
                  &quot;{query}&quot;
                </h2>

              </div>

              <div className="shrink-0">

                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/40">
                  {articles.length}{" "}
                  {articles.length === 1
                    ? "story found"
                    : "stories found"}
                </p>

              </div>

            </div>

          </div>
        )}

        {/* ==================================================
            NO RESULTS
        ================================================== */}

        {query &&
          articles.length === 0 && (
            <Reveal>

              <div className="border-y border-black/15 bg-white">

                <div className="grid lg:grid-cols-[0.9fr_1.1fr]">

                  <div className="border-b border-black/15 bg-[#0A0A0A] px-5 py-10 text-white sm:px-8 sm:py-14 lg:border-b-0 lg:border-r lg:px-10">

                    <span className="text-6xl font-black leading-none text-[#F22B2B] sm:text-7xl">
                      0
                    </span>

                    <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">
                      Matching Stories
                    </p>

                  </div>

                  <div className="px-5 py-10 sm:px-8 sm:py-14 lg:px-10">

                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                      Try Another Angle
                    </p>

                    <h2 className="mt-3 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                      No stories matched your search.
                    </h2>

                    <p className="mt-4 max-w-xl text-sm leading-6 text-black/55">
                      Try a shorter keyword, a broader topic or
                      another spelling. You can also browse the
                      latest stories directly.
                    </p>

                    <div className="mt-7 flex flex-wrap gap-3">

                      <Link
                        href="/latest"
                        className="border border-black px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors duration-200 hover:bg-black hover:text-white"
                      >
                        Latest Stories →
                      </Link>

                      <Link
                        href="/trending"
                        className="bg-[#F22B2B] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:bg-black"
                      >
                        Trending →
                      </Link>

                    </div>

                  </div>

                </div>

              </div>

            </Reveal>
          )}

        {/* ==================================================
            RESULTS GRID
        ================================================== */}

        {articles.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {articles.map(
              (article) => {
                const category =
                  getRelation(
                    article.categories,
                  );

                const author =
                  getRelation(
                    article.authors,
                  );

                return (
                  <Reveal
                    key={article.id}
                  >

                    <article className="group flex h-[202px] w-full overflow-hidden border-y border-black/10 bg-white sm:h-[214px] lg:h-[220px]">

                      {/* ==================================
                          IMAGE
                      =================================== */}

                      <Link
                        href={`/story/${article.slug}`}
                        className="relative block h-full w-[38%] shrink-0 overflow-hidden bg-[#E8E5DE]"
                      >

                        {article.cover_image_url ? (
                          <Image
                            src={
                              article.cover_image_url
                            }
                            alt={
                              article.title
                            }
                            fill
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            sizes="(max-width: 640px) 38vw, (max-width: 1280px) 38vw, 25vw"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center px-3 text-center">

                            <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-black/35">
                              The Next Angle
                            </span>

                          </div>
                        )}

                      </Link>

                      {/* ==================================
                          CONTENT
                      =================================== */}

                      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">

                        {/* LABELS */}

                        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">

                          {category?.name && (
                            <Link
                              href={`/category/${category.slug}`}
                              className="max-w-[125px] truncate text-[9px] font-bold uppercase tracking-[0.14em] text-[#F22B2B] transition-colors hover:text-black sm:max-w-[150px] sm:text-[10px]"
                            >
                              {category.name}
                            </Link>
                          )}

                          {article.is_featured && (
                            <>
                              <span className="text-black/20">
                                •
                              </span>

                              <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-black/40 sm:text-[9px]">
                                Featured
                              </span>
                            </>
                          )}

                          {article.is_trending && (
                            <>
                              <span className="text-black/20">
                                •
                              </span>

                              <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-black/40 sm:text-[9px]">
                                Trending
                              </span>
                            </>
                          )}

                        </div>

                        {/* TITLE */}

                        <Link
                          href={`/story/${article.slug}`}
                          className="min-w-0"
                        >

                          <h3 className="mt-2 line-clamp-3 text-[17px] font-black leading-[1.08] tracking-[-0.035em] transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-lg lg:text-xl">
                            {article.title}
                          </h3>

                        </Link>

                        {/* DESCRIPTION */}

                        {(article.subtitle ||
                          article.excerpt) && (
                          <p className="mt-2 line-clamp-2 text-[10px] leading-4 text-black/55 sm:text-[11px] sm:leading-5">
                            {article.subtitle ||
                              article.excerpt}
                          </p>
                        )}

                        {/* META */}

                        <div className="mt-auto border-t border-black/10 pt-2">

                          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[8px] font-bold uppercase tracking-[0.07em] text-black/40 sm:text-[9px]">

                            {author?.name && (
                              <>
                                <Link
                                  href={`/author/${author.slug}`}
                                  className="max-w-[95px] truncate transition-colors hover:text-[#F22B2B] sm:max-w-[125px]"
                                >
                                  {author.name}
                                </Link>

                                <span className="text-black/20">
                                  •
                                </span>
                              </>
                            )}

                            {article.published_at && (
                              <span>
                                {new Date(
                                  article.published_at,
                                ).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                            )}

                            {article.reading_time && (
                              <>
                                <span className="text-black/20">
                                  •
                                </span>

                                <span className="shrink-0">
                                  {
                                    article.reading_time
                                  }{" "}
                                  min read
                                </span>
                              </>
                            )}

                          </div>

                        </div>

                      </div>

                    </article>

                  </Reveal>
                );
              },
            )}

          </div>
        )}

      </section>

      {/* ==================================================
          BOTTOM EDITORIAL CTA
      ================================================== */}

      <section className="border-t border-black/15 bg-[#0A0A0A] text-white">

        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">

            <div>

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                Keep Exploring
              </p>

              <h2 className="mt-3 max-w-2xl text-3xl font-black leading-[0.95] tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                The headline is only
                <br />
                the beginning.
              </h2>

            </div>

            <div className="flex shrink-0 flex-wrap gap-3">

              <Link
                href="/latest"
                className="border border-white/30 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-black"
              >
                Latest Stories →
              </Link>

              <Link
                href="/daily-angle"
                className="bg-[#F22B2B] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:bg-white hover:text-black"
              >
                Daily Angle →
              </Link>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}