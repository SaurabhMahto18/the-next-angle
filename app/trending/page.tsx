import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";

import { getSmartTrendingArticles } from "@/lib/articles";
import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trending News & Stories | The Next Angle India News",
  description:
    "Explore the stories getting attention right now. Discover trending news, popular stories and the angles people are reading from The Next Angle India News.",
  keywords: [
    "trending news",
    "trending news India",
    "latest trending stories",
    "popular news stories",
    "viral news India",
    "India trending news",
    "The Next Angle",
  ],
  alternates: {
    canonical: "/trending",
  },
  openGraph: {
    title: "Trending News & Stories | The Next Angle",
    description:
      "The stories getting attention right now — and the angles worth looking at twice.",
    type: "website",
    url: "/trending",
    siteName: "The Next Angle India News",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trending News & Stories | The Next Angle",
    description:
      "Explore the stories getting attention right now from The Next Angle India News.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

type TrendingArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image_url: string | null;
  reading_time: number | null;
  published_at: string | null;
  views: number | null;
  is_featured: boolean | null;
  is_trending: boolean | null;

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

  trendingScore: number;
};

export default async function TrendingPage() {
  let storyList: TrendingArticle[] = [];

  try {
    const articles = await getSmartTrendingArticles(10);

    storyList = articles as unknown as TrendingArticle[];
  } catch (error) {
    console.error("Failed to load trending articles:", error);
  }

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1340px] px-4 py-5 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          <Reveal>
            <div className="border-b border-white/15 pb-5 sm:pb-8 lg:pb-10">
              <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#F22B2B] sm:text-[10px] sm:tracking-[0.3em]">
                What people are reading
              </p>

              <div className="mt-3 flex flex-col gap-3 sm:mt-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <h1 className="text-[38px] font-black leading-[0.9] tracking-[-0.065em] sm:text-5xl lg:text-[4rem] xl:text-[5rem]">
                    Trending Now
                  </h1>

                  <p className="mt-2.5 max-w-[34rem] text-[12px] leading-[1.55] text-white/60 sm:mt-6 sm:text-lg sm:leading-7 lg:text-xl">
                    The stories getting attention right now — and
                    the angles worth looking at twice.
                  </p>
                </div>

                <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/45 sm:text-[10px] sm:tracking-[0.2em]">
                  {storyList.length}{" "}
                  {storyList.length === 1 ? "story" : "stories"}
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================
          TRENDING STORIES
      ========================================================= */}

      <section>
        <div className="mx-auto w-full max-w-[1340px] px-3.5 py-4 sm:px-8 sm:py-9 lg:px-10 lg:py-12">
          {storyList.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-2 xl:grid-cols-2">
              {storyList.map((article, index) => {
                const category = Array.isArray(article.categories)
                  ? article.categories[0]
                  : article.categories;

                const author = Array.isArray(article.authors)
                  ? article.authors[0]
                  : article.authors;

                return (
                  <Reveal
                    key={article.id}
                    delay={index * 0.05}
                  >
                    <article className="group flex min-h-[142px] w-full overflow-hidden border border-[#0A0A0A]/12 bg-white transition-colors duration-300 hover:border-[#F22B2B]/50 sm:h-[210px] sm:min-h-0 lg:h-[218px]">
                      {/* =================================================
                          IMAGE
                      ================================================= */}

                      <Link
                        href={`/story/${article.slug}`}
                        className="relative block min-h-[142px] w-[34%] shrink-0 overflow-hidden bg-[#E8E5DE] sm:h-full sm:min-h-0 sm:w-[38%]"
                      >
                        {article.cover_image_url ? (
                          <Image
                            src={article.cover_image_url}
                            alt={article.title}
                            fill
                            sizes="(max-width: 767px) 38vw, (max-width: 1279px) 30vw, 25vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center px-3 text-center">
                            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-black/30">
                              The Next Angle
                            </span>
                          </div>
                        )}

                        {/* FEATURED */}

                        {article.is_featured && (
                          <span className="absolute left-2 top-2 bg-[#F22B2B] px-2 py-1 text-[7px] font-bold uppercase tracking-[0.16em] text-white sm:left-3 sm:top-3 sm:px-2.5 sm:py-1.5 sm:text-[8px]">
                            Featured
                          </span>
                        )}

                        {/* TRENDING RANK */}

                        <span className="absolute bottom-2 left-2 text-2xl font-black leading-none tracking-[-0.06em] text-white/85 drop-shadow-md sm:bottom-3 sm:left-3 sm:text-3xl">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </Link>

                      {/* =================================================
                          CONTENT
                      ================================================= */}

                      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-4 lg:p-5">
                        {/* META */}

                        <div className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-[6.5px] font-bold uppercase tracking-[0.09em] sm:gap-x-1.5 sm:gap-y-1 sm:text-[8px] sm:tracking-[0.16em]">
                          <Link
                            href={
                              category
                                ? `/category/${category.slug}`
                                : "/latest"
                            }
                            className="max-w-[78px] truncate text-[#F22B2B] transition-colors hover:text-black sm:max-w-[130px]"
                          >
                            {category?.name ?? "Story"}
                          </Link>

                          <span className="text-black/20">•</span>

                          <span className="flex shrink-0 items-center gap-1 text-black/45">
                            <Clock3 className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                            {article.reading_time ?? 5} min
                          </span>

                          <span className="text-black/20">•</span>

                          <span className="shrink-0 text-black/45">
                            {article.views ?? 0} views
                          </span>
                        </div>

                        {/* TITLE */}

                        <Link
                          href={`/story/${article.slug}`}
                          className="min-w-0"
                        >
                          <h2 className="mt-1.5 line-clamp-3 text-[13px] font-black leading-[1.12] tracking-[-0.035em] transition-colors duration-200 group-hover:text-[#F22B2B] sm:mt-3 sm:line-clamp-2 sm:text-lg lg:text-xl">
                            {article.title}
                          </h2>
                        </Link>

                        {/* SUBTITLE */}

                        {article.subtitle && (
                          <p className="mt-1.5 hidden line-clamp-2 text-[11px] leading-4.5 text-black/55 min-[390px]:block sm:mt-2.5 sm:text-xs sm:leading-5">
                            {article.subtitle}
                          </p>
                        )}

                        {/* AUTHOR + DATE */}

                        <div className="mt-auto min-w-0 border-t border-black/8 pt-1.5 sm:pt-3">
                          <div className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-[6.5px] font-bold uppercase tracking-[0.07em] text-black/40 sm:gap-x-1.5 sm:gap-y-1 sm:text-[9px] sm:tracking-[0.12em]">
                            {author?.name && (
                              <>
                                <Link
                                  href={`/author/${author.slug}`}
                                  className="max-w-[110px] truncate transition-colors hover:text-[#F22B2B] sm:max-w-[140px]"
                                >
                                  {author.name}
                                </Link>

                                <span className="text-black/20">•</span>
                              </>
                            )}

                            {article.published_at && (
                              <ArticleTime
                                publishedAt={article.published_at}
                                showExact={false}
                              />
                            )}
                          </div>
                        </div>

                        {/* READ */}

                        <Link
                          href={`/story/${article.slug}`}
                          className="mt-1.5 inline-flex w-fit items-center gap-1 border-b border-black pb-0.5 text-[7px] font-bold uppercase tracking-[0.1em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] sm:mt-3 sm:text-[9px] sm:tracking-[0.16em]"
                        >
                          Read Story
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <Reveal>
              <div className="border border-dashed border-[#0A0A0A]/20 p-10 text-center sm:p-16">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  Trending
                </p>

                <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                  Nothing trending yet.
                </h2>

                <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#666]">
                  Publish a few stories and start getting
                  views to build your trending feed.
                </p>

                <Link
                  href="/latest"
                  className="mt-7 inline-flex border border-[#0A0A0A] bg-[#0A0A0A] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Browse latest stories
                </Link>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* =========================================================
          BOTTOM CTA
      ========================================================= */}

      <section className="border-t border-black/10 bg-white">
        <div className="mx-auto w-full max-w-[1340px] px-4 py-7 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                  Keep reading
                </p>

                <h2 className="mt-1.5 text-[21px] font-black leading-tight tracking-[-0.04em] sm:mt-2 sm:text-3xl">
                  There&apos;s more to the story.
                </h2>
              </div>

              <Link
                href="/latest"
                className="inline-flex w-fit border border-black px-4 py-2.5 text-[8px] font-bold uppercase tracking-[0.14em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white sm:px-5 sm:py-3 sm:text-[9px] sm:tracking-[0.18em]"
              >
                Explore Latest →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}