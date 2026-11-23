import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, TrendingUp } from "lucide-react";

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
  views: number | null;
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
  return Array.isArray(categories) ? categories[0] ?? null : categories;
}

function getAuthor(
  authors: Article["authors"]
): { name: string; slug: string } | null {
  if (!authors) return null;
  return Array.isArray(authors) ? authors[0] ?? null : authors;
}

function getExcerpt(article: Article) {
  return article.subtitle || article.excerpt || null;
}

function LatestArticleCard({
  article,
  index,
}: {
  article: Article;
  index: number;
}) {
  const category = getCategory(article.categories);
  const author = getAuthor(article.authors);
  const excerpt = getExcerpt(article);

  return (
    <Reveal delay={Math.min(index % 9, 8) * 0.035}>
      <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[3px] border border-black/[0.08] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#D52B2B]/40 hover:shadow-[0_12px_30px_rgba(0,0,0,0.07)]">
        <Link href={`/article/${article.slug}`} className="flex h-full flex-col">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9E7E0]">
            {article.cover_image_url ? (
              <Image
                src={article.cover_image_url}
                alt={article.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.045]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#171717]">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">
                  The Next Angle
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {category && (
                <span className="inline-flex w-fit bg-[#D52B2B] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.09em] text-white">
                  {category.name}
                </span>
              )}
              {article.is_trending && (
                <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#777]">
                  Trending
                </span>
              )}
              {article.is_featured && (
                <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#777]">
                  Featured
                </span>
              )}
            </div>

            <h2 className="mt-3 line-clamp-3 font-serif text-[19px] font-bold leading-[1.18] tracking-[-0.02em] text-[#171717] transition-colors group-hover:text-[#D52B2B] sm:text-[20px]">
              {article.title}
            </h2>

            {excerpt && (
              <p className="mt-2.5 line-clamp-3 text-[12px] leading-[1.7] text-[#686868] sm:text-[13px]">
                {excerpt}
              </p>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-5 text-[9px] font-medium uppercase tracking-[0.07em] text-black/45">
              {author && <span>{author.name}</span>}
              {author && <span aria-hidden="true">·</span>}
              <ArticleTime publishedAt={article.published_at} showExact={false} />
              {article.reading_time ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{article.reading_time} min read</span>
                </>
              ) : null}
            </div>
          </div>
        </Link>
      </article>
    </Reveal>
  );
}

function MostReadItem({
  article,
  index,
}: {
  article: Article;
  index: number;
}) {
  const category = getCategory(article.categories);

  return (
    <li className="border-b border-black/[0.09] last:border-b-0">
      <Link
        href={`/article/${article.slug}`}
        className="group flex gap-3 py-4"
      >
        <span className="w-7 shrink-0 font-serif text-[25px] font-bold leading-none text-[#D52B2B]">
          {index + 1}
        </span>
        <span className="min-w-0 flex-1">
          {category && (
            <span className="mb-1 block text-[8px] font-bold uppercase tracking-[0.12em] text-[#D52B2B]">
              {category.name}
            </span>
          )}
          <span className="block font-serif text-[15px] font-bold leading-[1.25] text-[#202020] transition-colors group-hover:text-[#D52B2B]">
            {article.title}
          </span>
          <span className="mt-2 block text-[9px] uppercase tracking-[0.08em] text-black/40">
            {article.views ?? 0} views
          </span>
        </span>
      </Link>
    </li>
  );
}

export default async function LatestPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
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
        views,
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

  if (error) {
    console.error("Latest articles fetch error:", error);
  }

  const articles = (data ?? []) as Article[];
  const mostRead = [...articles]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 5);

  return (
    <main className="min-h-screen bg-[#F2F2F0] text-[#171717]">
      {/* PAGE HEADING */}
      <section className="border-b border-black/[0.09] bg-white">
        <div className="mx-auto max-w-[1340px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.22em] text-[#D52B2B] sm:text-[10px]">
                  The Next Angle / News Desk
                </p>
                <h1 className="font-serif text-[38px] font-bold leading-none tracking-[-0.04em] sm:text-5xl lg:text-[56px]">
                  Latest News
                </h1>
                <p className="mt-3 max-w-2xl text-[13px] leading-6 text-black/55 sm:text-sm">
                  The latest stories, updates and developments — with the context
                  behind the headline.
                </p>
              </div>
              <p className="shrink-0 text-[10px] font-bold uppercase tracking-[0.13em] text-black/45">
                {articles.length} published {articles.length === 1 ? "story" : "stories"}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* EDITORIAL CONTENT + MOST READ */}
      <section className="mx-auto max-w-[1340px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px] xl:gap-9">
          <div className="min-w-0">
            <div className="mb-5 flex items-end justify-between border-b border-black pb-3">
              <div>
                <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  Stay informed
                </p>
                <h2 className="font-serif text-2xl font-bold tracking-[-0.025em] sm:text-[28px]">
                  All Latest Stories
                </h2>
              </div>
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.12em] text-black/40 sm:block">
                Newest first
              </span>
            </div>

            {articles.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 xl:gap-5">
                {articles.map((article, index) => (
                  <LatestArticleCard
                    key={article.id}
                    article={article}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className="border border-black/10 bg-white px-6 py-16 text-center">
                <h2 className="font-serif text-2xl font-bold">
                  No stories available yet.
                </h2>
                <p className="mt-3 text-sm leading-6 text-black/55">
                  New stories will appear here as they are published.
                </p>
                <Link
                  href="/"
                  className="mt-7 inline-flex bg-[#171717] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#D52B2B]"
                >
                  Back to Home
                </Link>
              </div>
            )}
          </div>

          {/* MOST READ SIDEBAR */}
          <aside className="min-w-0 lg:sticky lg:top-20">
            <div className="border border-black/[0.08] bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between border-b-2 border-[#D52B2B] pb-3">
                <div>
                  <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                    Reader favourites
                  </p>
                  <h2 className="font-serif text-[22px] font-bold leading-none">
                    Most Read
                  </h2>
                </div>
                <TrendingUp className="h-5 w-5 text-[#D52B2B]" />
              </div>

              {mostRead.length > 0 ? (
                <ol>
                  {mostRead.map((article, index) => (
                    <MostReadItem
                      key={article.id}
                      article={article}
                      index={index}
                    />
                  ))}
                </ol>
              ) : (
                <p className="py-6 text-sm text-black/50">
                  Most-read stories will appear here.
                </p>
              )}

              <Link
                href="/trending"
                className="mt-4 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.13em] text-[#D52B2B] transition-colors hover:text-black"
              >
                Explore Trending
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* EDITORIAL CTA */}
      <section className="border-t border-white/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <Reveal>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-3xl">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F07878] sm:text-[10px]">
                  See The Story Differently
                </p>
                <h2 className="mt-3 font-serif text-3xl font-bold leading-[1.05] tracking-[-0.035em] sm:text-4xl lg:text-5xl">
                  The headline is only the beginning.
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
                  Explore more stories and discover the context, ideas and
                  perspectives behind the news.
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex w-fit items-center gap-2 border border-white/30 px-6 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B]"
              >
                Explore The Next Angle
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
