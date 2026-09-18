import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Reveal from "@/app/Reveal";
import { createClient } from "@/lib/supabase/server";

type CategoryArticle = {
  id: string;
  title: string;
  slug: string;
  cover_image_url: string | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Props = {
  params: Promise<{ slug: string }>;
};

/* =========================
   CATEGORY
========================= */

async function getCategory(
  slug: string
): Promise<Category | null> {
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
      description:
        "The requested news category could not be found.",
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

/* =========================
   CATEGORY ARTICLES
========================= */

async function getCategoryArticles(
  categoryId: string
): Promise<CategoryArticle[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(
      `
        id,
        title,
        slug,
        cover_image_url
      `
    )
    .eq("status", "published")
    .eq("category_id", categoryId)
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Category articles fetch error:",
      error
    );

    return [];
  }

  return (data ?? []) as CategoryArticle[];
}

/* =========================
   COMPACT ARTICLE CARD
========================= */

function ArticleCard({
  article,
}: {
  article: CategoryArticle;
}) {
  return (
    <article className="group border-t border-black/15 pt-2.5">
      <Link
        href={`/story/${article.slug}`}
        className="flex min-h-[82px] w-full gap-3 sm:min-h-[92px] sm:gap-3.5"
      >
        {/* COVER IMAGE */}

        <div className="relative h-[82px] w-[36%] shrink-0 overflow-hidden bg-[#E8E5DE] sm:h-[92px] sm:w-[38%]">
          {article.cover_image_url ? (
            <Image
              src={article.cover_image_url}
              alt={article.title}
              fill
              quality={55}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
              sizes="(max-width: 640px) 36vw, (max-width: 1024px) 18vw, 12vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center px-2 text-center">
              <span className="text-[7px] font-bold uppercase tracking-[0.1em] text-black/25">
                The Next Angle
              </span>
            </div>
          )}
        </div>

        {/* TITLE ONLY */}

        <div className="min-w-0 flex-1 self-center">
          <h2 className="line-clamp-2 text-[14px] font-black leading-[1.15] tracking-[-0.02em] text-[#0A0A0A] transition-colors group-hover:text-[#F22B2B] sm:text-[16px]">
            {article.title}
          </h2>
        </div>
      </Link>
    </article>
  );
}

/* =========================
   CATEGORY PAGE
========================= */

export default async function CategoryPage({
  params,
}: Props) {
  const { slug } = await params;

  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  const articles = await getCategoryArticles(
    category.id
  );

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      {/* ================================= */}
      {/* CATEGORY HEADER */}
      {/* ================================= */}

      <section className="border-b border-black/15">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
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
                Latest stories, reporting and perspectives
                from The Next Angle.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================================= */}
      {/* ALL STORIES */}
      {/* ================================= */}

      <section>
        <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-8 sm:py-10 lg:px-10 lg:py-10">
          <Reveal>
            <div className="mb-7 flex items-end justify-between gap-5 border-b border-black pb-4 sm:mb-9">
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
                {articles.length === 1
                  ? "Story"
                  : "Stories"}
              </span>
            </div>
          </Reveal>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 md:grid-cols-3 sm:gap-y-9">
              {articles.map((article, index) => (
                <Reveal
                  key={article.id}
                  delay={index * 0.03}
                >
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
                  Nothing published in this category
                  yet.
                </h2>

                <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-black/55">
                  New reporting and perspectives will
                  appear here as they are published.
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

      {/* ================================= */}
      {/* BOTTOM CTA */}
      {/* ================================= */}

      <section className="border-t border-black bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-11 sm:px-8 sm:py-14 lg:px-10 lg:py-18">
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
                  Explore more stories and discover the
                  context, ideas and perspectives behind the
                  news.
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