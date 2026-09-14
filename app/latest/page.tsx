import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

async function getLatestArticles() {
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
      "Failed to fetch latest articles:",
      error
    );

    return [];
  }

  return data ?? [];
}

export default async function LatestPage() {
  const articles =
    await getLatestArticles();

  return (
    <main className="min-h-screen">

      {/* =====================================
          PAGE HEADER
      ====================================== */}

      <section className="border-b border-black/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto max-w-[1440px] px-6 py-14 lg:px-8 lg:py-8">

          <Reveal>
            <div className="max-w-4xl">

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                The Next Angle
              </p>

              <h1 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Latest Stories
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#666666]">
                The latest stories, ideas and
                perspectives — beyond the
                headline.
              </p>

            </div>
          </Reveal>

        </div>
      </section>

      {/* =====================================
          ARTICLES
      ====================================== */}

      <section className="mx-auto max-w-[1440px] px-6 py-4 lg:px-8 lg:py-8">

        {articles.length > 0 ? (
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-4">

            {articles.map(
              (article, index) => {

                const category =
                  Array.isArray(
                    article.categories
                  )
                    ? article.categories[0]
                    : article.categories;

                const author =
                  Array.isArray(
                    article.authors
                  )
                    ? article.authors[0]
                    : article.authors;

                return (
                  <Reveal
                    key={article.id}
                    delay={
                      (index % 3) * 0.05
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

                      {/* META */}

                      <div className="pt-5">

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[8px] font-semibold uppercase tracking-[0.16em]">

                          {category?.name && (
                            <Link
                              href={`/category/${category.slug}`}
                              className="text-[#F22B2B] hover:underline"
                            >
                              {category.name}
                            </Link>
                          )}

                          {article.is_featured && (
                            <>
                              <span className="text-[#999999]">
                                ·
                              </span>

                              <span className="text-[#666666]">
                                Featured
                              </span>
                            </>
                          )}

                          {article.is_daily && (
                            <>
                              <span className="text-[#999999]">
                                ·
                              </span>

                              <span className="text-[#666666]">
                                Daily Angle
                              </span>
                            </>
                          )}

                        </div>

                        {/* TITLE */}

                        <Link
                          href={`/story/${article.slug}`}
                        >
                          <h2 className="mt-3 text-xl font-bold leading-[1.15] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B]">
                            {article.title}
                          </h2>
                        </Link>

                        {/* SUBTITLE */}

                        {article.subtitle && (
                          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#666666]">
                            {article.subtitle}
                          </p>
                        )}

                        {/* AUTHOR + TIME */}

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
                                {
                                  article.reading_time
                                }{" "}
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
          <Reveal>
            <div className="border border-black/10 px-6 py-20 text-center">

              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F22B2B]">
                No Stories Yet
              </p>

              <h2 className="mt-3 text-2xl font-bold">
                More stories are coming soon.
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#666666]">
                Check back soon for new stories,
                ideas and perspectives.
              </p>

            </div>
          </Reveal>
        )}

      </section>

      {/* =====================================
          BOTTOM CTA
      ====================================== */}

      <section className="border-t border-black/10 bg-[#0A0A0A] text-white">

        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-16">

          <Reveal>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Keep Exploring
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  There is always another angle.
                </h2>

              </div>

              <Link
                href="/trending"
                className="w-fit border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
              >
                Explore Trending →
              </Link>

            </div>
          </Reveal>

        </div>

      </section>

    </main>
  );
}