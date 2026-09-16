import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

type CategoryArticle = {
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

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Props = {
  params: Promise<{ slug: string }>;
};

function getRelation<T>(relation: T | T[] | null): T | null {
  if (!relation) return null;

  return Array.isArray(relation) ? relation[0] ?? null : relation;
}

async function getCategory(slug: string): Promise<Category | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Category fetch error:", error);
    return null;
  }

  return data;
}

/* =========================
   CATEGORY SEO
========================= */

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const category = await getCategory(slug);

  if (!category) {
    return {
      title: "Category Not Found | The Next Angle",
      description: "The requested news category could not be found.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const categoryName = category.name.trim();

  const title = `${categoryName} News & Latest Updates | The Next Angle`;

  const description = `Read the latest ${categoryName.toLowerCase()} news, stories, reporting and perspectives from The Next Angle India News. See the story differently.`;

  return {
    title,
    description,

    keywords: [
      `${categoryName} news`,
      `${categoryName} latest news`,
      `${categoryName} news India`,
      `latest ${categoryName} updates`,
      `${categoryName} stories`,
      "India news",
      "The Next Angle",
    ],

    alternates: {
      canonical: `/category/${category.slug}`,
    },

    openGraph: {
      title,
      description,
      type: "website",
      url: `/category/${category.slug}`,
      siteName: "The Next Angle India News",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

async function getCategoryArticles(
  categoryId: string,
): Promise<CategoryArticle[]> {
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
        is_featured,
        is_trending,
        is_daily,
        categories(name,slug),
        authors(name,slug)
      `,
    )
    .eq("status", "published")
    .eq("category_id", categoryId)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Category articles fetch error:", error);
    return [];
  }

  return (data ?? []) as CategoryArticle[];
}

function ArticleCard({ article }: { article: CategoryArticle }) {
  const category = getRelation(article.categories);
  const author = getRelation(article.authors);

  return (
    <article className="group flex h-[184px] w-full min-w-0 overflow-hidden border-t border-black/15 pt-4 sm:h-[206px] lg:h-[214px]">
      {/* Image */}
      <Link
        href={`/story/${article.slug}`}
        className="relative block h-full w-[39%] shrink-0 overflow-hidden bg-black/5"
      >
        {article.cover_image_url ? (
          <Image
            src={article.cover_image_url}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 39vw, (max-width: 1280px) 20vw, 15vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-black/[0.04] px-4 text-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35">
              The Next Angle
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col pl-4 sm:pl-5">
        {/* Labels */}
        <div className="mb-2 flex min-w-0 items-center gap-2 overflow-hidden">
          {category?.name && (
            <Link
              href={`/category/${category.slug}`}
              className="shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F22B2B] transition-colors hover:text-black"
            >
              {category.name}
            </Link>
          )}

          {article.is_trending && (
            <span className="shrink-0 border-l border-black/15 pl-2 text-[9px] font-bold uppercase tracking-[0.12em] text-black/50">
              Trending
            </span>
          )}

          {article.is_daily && (
            <span className="shrink-0 border-l border-black/15 pl-2 text-[9px] font-bold uppercase tracking-[0.12em] text-black/50">
              Daily Angle
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          href={`/story/${article.slug}`}
          className="min-w-0"
        >
          <h2 className="line-clamp-3 text-[17px] font-black leading-[1.08] tracking-[-0.025em] text-[#0A0A0A] transition-colors group-hover:text-[#F22B2B] sm:text-[19px] lg:text-[20px]">
            {article.title}
          </h2>
        </Link>

        {/* Subtitle / Excerpt */}
        {(article.subtitle || article.excerpt) && (
          <p className="mt-2 line-clamp-2 text-[12px] leading-[1.45] text-black/60 sm:text-[13px]">
            {article.subtitle || article.excerpt}
          </p>
        )}

        {/* Meta */}
        <div className="mt-auto border-t border-black/10 pt-2.5">
          <div className="flex min-w-0 items-center gap-2 text-[9px] font-bold uppercase tracking-[0.08em] text-black/45">
            {author?.name && (
              <>
                <Link
                  href={`/author/${author.slug}`}
                  className="max-w-[100px] truncate transition-colors hover:text-[#F22B2B] sm:max-w-[130px]"
                >
                  {author.name}
                </Link>

                <span className="text-black/20">•</span>
              </>
            )}

            {article.published_at && (
              <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-black/40">
                {new Date(article.published_at).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}

            {article.reading_time && (
              <>
                <span className="text-black/20">•</span>

                <span className="shrink-0">
                  {article.reading_time} min read
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  const articles = await getCategoryArticles(category.id);

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      {/* Category Header */}
      <section className="border-b border-black/15">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <Reveal>
            <div className="max-w-4xl">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                Category
              </p>

              <h1 className="text-4xl font-black leading-[0.95] tracking-[-0.045em] sm:text-5xl lg:text-6xl xl:text-7xl">
                {category.name}
              </h1>

              <div className="mt-5 h-[3px] w-16 bg-[#F22B2B]" />

              <p className="mt-5 max-w-2xl text-sm leading-6 text-black/60 sm:text-base">
                Latest stories, reporting and perspectives from The Next Angle.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* All Stories */}
      <section>
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10">
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-5 border-b border-black pb-4 sm:mb-10">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Latest
                </p>

                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl lg:text-4xl">
                  All Stories
                </h2>
              </div>

              <span className="hidden shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-black/40 sm:block">
                {articles.length}{" "}
                {articles.length === 1 ? "Story" : "Stories"}
              </span>
            </div>
          </Reveal>

          {articles.length > 0 ? (
            <div className="grid items-stretch gap-x-6 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-2 xl:grid-cols-2">
              {articles.map((article, index) => (
                <Reveal key={article.id} delay={index * 0.04}>
                  <ArticleCard article={article} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="border-y border-black/15 py-16 text-center sm:py-20">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  No Stories Yet
                </p>

                <h2 className="mt-3 text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  Nothing published in this category yet.
                </h2>

                <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-black/55">
                  New reporting and perspectives will appear here as they are
                  published.
                </p>

                <Link
                  href="/latest"
                  className="mt-8 inline-flex border border-black bg-black px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Browse Latest Stories
                </Link>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-black bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-3xl">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  The Next Angle
                </p>

                <h2 className="text-3xl font-black leading-[1] tracking-[-0.04em] sm:text-4xl lg:text-5xl">
                  The headline is only the beginning.
                </h2>

                <p className="mt-5 max-w-2xl text-sm leading-6 text-white/60 sm:text-base">
                  Explore more stories and discover the context, ideas and
                  perspectives behind the news.
                </p>
              </div>

              <Link
                href="/latest"
                className="inline-flex w-fit border border-white px-6 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
              >
                Explore Latest
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}