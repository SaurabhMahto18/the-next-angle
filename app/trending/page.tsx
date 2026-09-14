import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";

import { getSmartTrendingArticles } from "@/lib/articles";
import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";

export const dynamic = "force-dynamic";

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
        <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
          <Reveal>
            <div className="border-b border-white/15 pb-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                What people are reading
              </p>

              <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h1 className="text-5xl font-black leading-[0.9] tracking-[-0.06em] sm:text-5xl lg:text-[4rem] xl:text-[5rem]">
                    Trending Now
                  </h1>

                  <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg lg:text-xl">
                    The stories getting attention right now — and
                    the angles worth looking at twice.
                  </p>
                </div>

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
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
        <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 lg:px-10 lg:py-10">
          {storyList.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 xl:grid-cols-4">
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
                    delay={index * 0.06}
                  >
                    <Link
                      href={`/story/${article.slug}`}
                      className="group relative flex h-full flex-col overflow-hidden border border-[#0A0A0A]/15 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#F22B2B]/50"
                    >
                      {/* IMAGE */}

                      <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E5DE]">
                        {article.cover_image_url ? (
                          <Image
                            src={article.cover_image_url}
                            alt={article.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#999]">
                              The Next Angle
                            </span>
                          </div>
                        )}

                        {article.is_featured && (
                          <span className="absolute left-3 top-3 bg-[#F22B2B] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.18em] text-white">
                            Featured
                          </span>
                        )}

                        {/* NUMBER */}

                        <span className="absolute bottom-3 right-3 text-3xl font-black leading-none tracking-[-0.06em] text-white/80 drop-shadow-md">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      {/* CONTENT */}

                      <div className="flex flex-1 flex-col p-5 sm:p-4">
                        <div className="mb-3 flex flex-wrap items-center gap-1 text-[7px] font-bold uppercase tracking-[0.18em]">
                          <span className="text-[#F22B2B]">
                            {category?.name ?? "Story"}
                          </span>

                          <span className="text-[#999]">•</span>

                          <span className="flex items-center gap-1 text-[#888]">
                            <Clock3 className="h-3 w-3" />
                            {article.reading_time ?? 5} min
                          </span>

                          <span className="text-[#999]">•</span>

                          <span className="text-[#888]">
                            {article.views ?? 0} views
                          </span>
                        </div>

                        <h2 className="text-sm font-black leading-[1.05] tracking-[-0.04em] transition-colors duration-200 group-hover:text-[#F22B2B] sm:text-xl">
                          {article.title}
                        </h2>

                        {article.subtitle && (
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#666] sm:text-base">
                            {article.subtitle}
                          </p>
                        )}

                        <div className="mt-auto pt-2">
                          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#888]">
                            By {author?.name ?? "The Next Angle"}
                          </p>

                          <ArticleTime
                            publishedAt={article.published_at}
                            showExact={false}
                          />
                        </div>
                      </div>

                      {/* ARROW */}

                      <ArrowUpRight className="absolute bottom-5 right-5 h-5 w-5 text-[#0A0A0A]/35 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#F22B2B]" />
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <Reveal>
              <div className="border border-dashed border-[#0A0A0A]/20 p-12 text-center sm:p-16">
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
    </main>
  );
}