import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Latest News & Updates | The Next Angle India News",
  description:
    "Read the latest news, updates and developing stories from India and around the world. The Next Angle brings you the story beyond the headline.",
  keywords: [
    "latest news",
    "latest India news",
    "breaking news",
    "India news",
    "latest updates",
    "news today",
    "The Next Angle",
  ],
  alternates: {
    canonical: "/latest",
  },
  openGraph: {
    title: "Latest News & Updates | The Next Angle India News",
    description:
      "The latest news, updates and developing stories from India and around the world.",
    type: "website",
    url: "/latest",
    siteName: "The Next Angle India News",
  },
  twitter: {
    card: "summary_large_image",
    title: "Latest News & Updates | The Next Angle",
    description:
      "The latest news, updates and developing stories from India and around the world.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

type Article = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  published_at: string;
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

function getCategory(
  categories: Article["categories"]
): { name: string; slug: string } | null {
  if (!categories) return null;

  if (Array.isArray(categories)) {
    return categories[0] ?? null;
  }

  return categories;
}

function getAuthor(
  authors: Article["authors"]
): { name: string; slug: string } | null {
  if (!authors) return null;

  if (Array.isArray(authors)) {
    return authors[0] ?? null;
  }

  return authors;
}

export default async function LatestPage() {
  const supabase = await createClient();

  const { data } = await supabase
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
      `
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });

  const articles = (data ?? []) as Article[];

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      {/* Header */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-10 lg:px-12 lg:py-10">
          <Reveal>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
              The Next Angle
            </p>

            <h1 className="max-w-4xl text-4xl font-black leading-[0.95] tracking-[-0.04em] sm:text-5xl lg:text-7xl">
              Latest News
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-black/65 sm:text-lg">
              The latest stories, updates and developments — with the context
              behind the headline.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Articles */}
      <section className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        {articles.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-2">
            {articles.map((article, index) => {
              const category = getCategory(article.categories);
              const author = getAuthor(article.authors);

              return (
                <Reveal key={article.id} delay={index * 0.03}>
                  <article className="group h-full border border-black/10 bg-white transition-colors duration-200 hover:border-[#F22B2B]/50">
                    <Link
                      href={`/article/${article.slug}`}
                      className="block h-full"
                    >
                      <div className="flex h-[188px] sm:h-[208px] lg:h-[216px]">
                        {/* Image */}
                        <div className="relative w-[38%] shrink-0 overflow-hidden bg-black/5">
                          {article.cover_image_url ? (
                            <Image
                              src={article.cover_image_url}
                              alt={article.title}
                              fill
                              sizes="(max-width: 640px) 38vw, (max-width: 1280px) 19vw, 14vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#0A0A0A] px-3">
                              <span className="text-center text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">
                                The Next Angle
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                          {/* Labels */}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            {category && (
                              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#F22B2B]">
                                {category.name}
                              </span>
                            )}

                            {article.is_trending && (
                              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-black/50">
                                • Trending
                              </span>
                            )}

                            {article.is_featured && (
                              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-black/50">
                                • Featured
                              </span>
                            )}

                            {article.is_daily && (
                              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-black/50">
                                • Daily Angle
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h2 className="mt-2.5 line-clamp-2 text-base font-black leading-[1.08] tracking-[-0.035em] transition-colors duration-200 group-hover:text-[#F22B2B] sm:mt-3 sm:text-lg lg:text-xl">
                            {article.title}
                          </h2>

                          {/* Subtitle / Excerpt */}
                          {(article.subtitle || article.excerpt) && (
                            <p className="mt-2 line-clamp-2 text-xs leading-5 text-black/60 sm:text-sm">
                              {article.subtitle || article.excerpt}
                            </p>
                          )}

                          {/* Meta */}
                          <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-[10px] font-medium uppercase tracking-[0.08em] text-black/45">
                            {author && (
                              <>
                                <span>{author.name}</span>
                                <span>•</span>
                              </>
                            )}

                            <ArticleTime
                              publishedAt={article.published_at}
                              showExact={false}
                            />

                            {article.reading_time && (
                              <>
                                <span>•</span>
                                <span>{article.reading_time} min read</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="border border-black/10 bg-white px-6 py-16 text-center sm:px-10">
            <h2 className="text-2xl font-black tracking-tight">
              No stories available yet.
            </h2>

            <p className="mt-3 text-sm leading-6 text-black/55">
              New stories will appear here as they are published.
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex border border-black bg-black px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#F22B2B] hover:border-[#F22B2B]"
            >
              Back to Home
            </Link>
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-black/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                See The Story Differently
              </p>

              <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                The headline is only the beginning.
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <Link
                href="/"
                className="inline-flex border border-white/30 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
              >
                Explore The Next Angle
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}