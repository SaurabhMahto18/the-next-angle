import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

/* =========================================================
   GET AUTHOR
========================================================= */

async function getAuthor(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("authors")
    .select(`
      id,
      name,
      slug,
      bio,
      avatar_url
    `)
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

/* =========================================================
   GET AUTHOR ARTICLES
========================================================= */

async function getAuthorArticles(authorId: string) {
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
      )
    `)
    .eq("status", "published")
    .eq("author_id", authorId)
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Failed to fetch author articles:",
      error
    );

    return [];
  }

  return data ?? [];
}

/* =========================================================
   METADATA
========================================================= */

export async function generateMetadata({
  params,
}: Props) {
  const { slug } = await params;

  const author = await getAuthor(slug);

  if (!author) {
    return {
      title: "Author Not Found | The Next Angle",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    author.bio ||
    `Read published stories and perspectives by ${author.name} on The Next Angle.`;

  return {
    title: `${author.name} | The Next Angle`,

    description,

    keywords: [
      author.name,
      "The Next Angle",
      "journalist",
      "author",
      "news",
      "India news",
      "journalism",
    ],

    alternates: {
      canonical: `https://thenextangle.com/author/${author.slug}`,
    },

    robots: {
      index: true,
      follow: true,
    },

    openGraph: {
      title: `${author.name} | The Next Angle`,
      description,
      url: `https://thenextangle.com/author/${author.slug}`,
      siteName: "The Next Angle",
      type: "profile",

      ...(author.avatar_url
        ? {
          images: [
            {
              url: author.avatar_url,
              alt: author.name,
            },
          ],
        }
        : {}),
    },

    twitter: {
      card: "summary_large_image",
      title: `${author.name} | The Next Angle`,
      description,
    },
  };
}

/* =========================================================
   PAGE
========================================================= */

export default async function AuthorPage({
  params,
}: Props) {
  const { slug } = await params;

  const author = await getAuthor(slug);

  if (!author) {
    notFound();
  }

  const articles = await getAuthorArticles(
    author.id
  );

  const featured =
    articles.find(
      (article) => article.is_featured
    ) ?? articles[0];

  const remaining = articles.filter(
    (article) =>
      article.id !== featured?.id
  );

  const authorUrl =
    `https://thenextangle.com/author/${author.slug}`;

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =====================================================
          STRUCTURED DATA — PROFILE PAGE
      ===================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",

            name: `${author.name} | The Next Angle`,

            url: authorUrl,

            description:
              author.bio ||
              `Author profile for ${author.name} on The Next Angle.`,

            mainEntity: {
              "@type": "Person",

              name: author.name,

              url: authorUrl,

              ...(author.bio
                ? {
                  description:
                    author.bio,
                }
                : {}),

              ...(author.avatar_url
                ? {
                  image:
                    author.avatar_url,
                }
                : {}),
            },

            isPartOf: {
              "@type":
                "NewsMediaOrganization",

              name: "The Next Angle",

              url: "https://thenextangle.com",
            },
          }),
        }}
      />

      {/* =====================================================
          STRUCTURED DATA — BREADCRUMB
      ===================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",

            "@type": "BreadcrumbList",

            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://thenextangle.com",
              },

              {
                "@type": "ListItem",
                position: 2,
                name: "Authors",
                item: "https://thenextangle.com/authors",
              },

              {
                "@type": "ListItem",
                position: 3,
                name: author.name,
                item: authorUrl,
              },
            ],
          }),
        }}
      />

      {/* =====================================================
    TOP BAR
===================================================== */}

      <section className="border-b border-black/10">

        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">

          <div className="flex min-h-12 items-center justify-between gap-4">

            {/* BREADCRUMB */}

            <div className="flex min-w-0 items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777777] sm:gap-3 sm:text-[10px] sm:tracking-[0.2em]">

              <Link
                href="/"
                className="shrink-0 transition-colors hover:text-[#F22B2B]"
              >
                The Next Angle
              </Link>

              <span className="shrink-0 text-[#BBBBBB]">
                /
              </span>

              <span className="shrink-0">
                Author
              </span>

              <span className="shrink-0 text-[#BBBBBB]">
                /
              </span>

              <span className="min-w-0 truncate text-[#999999]">
                {author.name}
              </span>

            </div>

            {/* LATEST */}

            <Link
              href="/latest"
              className="hidden shrink-0 text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-[#F22B2B] sm:block sm:text-[10px] sm:tracking-[0.18em]"
            >
              Latest Stories →
            </Link>

          </div>

        </div>

      </section>


      {/* =====================================================
    AUTHOR PROFILE
===================================================== */}

      <section className="border-b border-black/10">

        <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">

          <Reveal>

            <div className="grid gap-8 sm:gap-10 lg:grid-cols-[180px_1fr] lg:gap-14 xl:grid-cols-[220px_1fr] xl:gap-16">

              {/* =================================================
            AVATAR
        ================================================= */}

              <div className="relative aspect-square w-24 overflow-hidden border border-black/10 bg-[#E8E5DE] sm:w-32 lg:w-[180px] xl:w-[220px]">

                {author.avatar_url ? (

                  <Image
                    src={author.avatar_url}
                    alt={author.name}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 640px) 96px, (max-width: 1024px) 128px, (max-width: 1280px) 180px, 220px"
                  />

                ) : (

                  <div className="flex h-full w-full items-center justify-center">

                    <span className="text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                      {author.name
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                  </div>

                )}

              </div>


              {/* =================================================
            AUTHOR DETAILS
        ================================================= */}

              <div className="min-w-0 flex flex-col justify-center">

                {/* LABEL */}

                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F22B2B] sm:text-[10px] sm:tracking-[0.22em]">
                  The Next Angle · Author
                </p>


                {/* NAME */}

                <h1 className="mt-3 max-w-5xl text-4xl font-bold leading-[1] tracking-[-0.035em] sm:mt-4 sm:text-5xl sm:leading-[0.98] md:text-6xl lg:text-7xl">
                  {author.name}
                </h1>


                {/* BIO */}

                {author.bio && (

                  <p className="mt-5 max-w-3xl text-base leading-7 text-[#5F5F5F] sm:mt-6 sm:text-lg sm:leading-8 lg:mt-7 lg:text-xl lg:leading-9">
                    {author.bio}
                  </p>

                )}


                {/* =================================================
              AUTHOR STATS
          ================================================= */}

                <div className="mt-7 grid grid-cols-2 border-t border-black/10 pt-5 sm:mt-8 sm:flex sm:flex-wrap sm:gap-x-7 sm:gap-y-5 sm:pt-6 lg:gap-x-8">

                  {/* PUBLISHED */}

                  <div className="border-r border-black/10 pr-4 sm:border-r-0 sm:pr-0">

                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999999] sm:text-[10px] sm:tracking-[0.18em]">
                      Published
                    </p>

                    <p className="mt-1 text-lg font-bold sm:text-xl">
                      {articles.length}
                    </p>

                  </div>


                  {/* STORIES */}

                  <div className="pl-4 sm:border-l sm:border-black/10 sm:pl-7 lg:pl-8">

                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999999] sm:text-[10px] sm:tracking-[0.18em]">
                      Stories
                    </p>

                    <p className="mt-1 text-lg font-bold sm:text-xl">
                      {articles.length === 1
                        ? "Story"
                        : "Stories"}
                    </p>

                  </div>


                </div>

              </div>

            </div>

          </Reveal>

        </div>

      </section>

      {/* =====================================================
          STORIES HEADER
      ===================================================== */}

      <section>

        <div className="mx-auto w-full max-w-[1440px] px-5 pt-14 sm:px-6 lg:px-8 lg:pt-20">

          <Reveal>

            <div className="flex flex-col gap-4 border-b border-black/10 pb-6 sm:flex-row sm:items-end sm:justify-between">

              <div>

                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Author Archive
                </p>

                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Stories by {author.name}
                </h2>

              </div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#999999]">
                {articles.length}{" "}
                {articles.length === 1
                  ? "published story"
                  : "published stories"}
              </p>

            </div>

          </Reveal>

        </div>

      </section>

      {/* =====================================================
    ARTICLE GRID
===================================================== */}

      {articles.length > 0 ? (
        <section>

          <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-6 lg:px-8 lg:py-14">

            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">

              {articles.map((article, index) => {
                const category =
                  Array.isArray(article.categories)
                    ? article.categories[0]
                    : article.categories;

                const isFeatured =
                  featured?.id === article.id;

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

                        <div className="relative aspect-[16/10] overflow-hidden border border-black/10 bg-[#E8E5DE]">

                          {article.cover_image_url ? (
                            <Image
                              src={article.cover_image_url}
                              alt={article.title}
                              fill
                              priority={index < 4}
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">

                              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#999999]">
                                The Next Angle
                              </span>

                            </div>
                          )}

                          {/* FEATURED LABEL */}

                          {isFeatured && (
                            <div className="absolute left-0 top-0 bg-[#F22B2B] px-3 py-2">

                              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-white">
                                Featured
                              </span>

                            </div>
                          )}

                        </div>

                      </Link>

                      {/* CONTENT */}

                      <div className="pt-5">

                        {/* CATEGORY */}

                        {category?.name && (
                          <Link
                            href={`/category/${category.slug}`}
                            className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F22B2B] hover:underline"
                          >
                            {category.name}
                          </Link>
                        )}

                        {/* TITLE */}

                        <Link
                          href={`/story/${article.slug}`}
                          className="block"
                        >

                          <h3 className="mt-3 text-xl font-bold leading-[1.14] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B] lg:text-[21px]">
                            {article.title}
                          </h3>

                        </Link>

                        {/* SUBTITLE */}

                        {article.subtitle && (
                          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#666666]">
                            {article.subtitle}
                          </p>
                        )}

                        {/* META */}

                        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-black/10 pt-4">

                          <ArticleTime
                            publishedAt={
                              article.published_at
                            }
                            showExact={false}
                          />

                          {article.reading_time && (
                            <>
                              <span className="text-xs text-[#AAAAAA]">
                                ·
                              </span>

                              <span className="text-xs text-[#666666]">
                                {article.reading_time} min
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

          </div>

        </section>
      ) : (
        <section>

          <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-6 lg:px-8 lg:py-20">

            <Reveal>

              <div className="border border-black/10 bg-white px-6 py-20 text-center">

                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Author Archive
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  No published stories yet.
                </h2>

                <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#666666]">
                  Published work by {author.name} will
                  appear here once stories are published.
                </p>

                <Link
                  href="/latest"
                  className="mt-8 inline-flex border border-[#0A0A0A] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
                >
                  Explore Latest →
                </Link>

              </div>

            </Reveal>

          </div>

        </section>
      )}
    

      {/* =====================================================
          FINAL CTA
      ===================================================== */}

      <section className="border-t border-black/10 bg-[#0A0A0A] text-white">

        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-6 lg:px-8 lg:py-16">

          <Reveal>

            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

              <div className="max-w-2xl">

                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  The Next Angle
                </p>

                <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  See the story differently.
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-white/60">
                  Explore the latest reporting,
                  explainers, perspectives and
                  stories from The Next Angle.
                </p>

              </div>

              <div className="flex flex-wrap gap-3">

                <Link
                  href="/latest"
                  className="border border-white/30 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Latest
                </Link>

                <Link
                  href="/trending"
                  className="border border-white/30 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Trending
                </Link>

                <Link
                  href="/daily-angle"
                  className="border border-white/30 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Daily Angle
                </Link>

              </div>

            </div>

          </Reveal>

        </div>

      </section>

    </main>
  );
}