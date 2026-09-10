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

async function getCategory(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      slug
    `)
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

async function getCategoryArticles(
  categoryId: string
) {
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
    .eq("category_id", categoryId)
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Failed to fetch category articles:",
      error
    );

    return [];
  }

  return data ?? [];
}

export default async function CategoryPage({
  params,
}: Props) {
  const { slug } = await params;

  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  const articles =
    await getCategoryArticles(category.id);

  const featured =
    articles.find(
      (article) => article.is_featured
    ) ?? articles[0];

  const remaining = articles.filter(
    (article) =>
      article.id !== featured?.id
  );

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =====================================
          CATEGORY HEADER
      ====================================== */}

      <section className="border-b border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">

          <Reveal>
            <div className="max-w-4xl">

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                The Next Angle · Category
              </p>

              <h1 className="text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                {category.name}
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#666666]">
                Stories, ideas and perspectives
                from the world of{" "}
                {category.name.toLowerCase()}.
              </p>

              <div className="mt-7 text-xs uppercase tracking-[0.16em] text-[#999999]">
                {articles.length}{" "}
                {articles.length === 1
                  ? "story"
                  : "stories"}
              </div>

            </div>
          </Reveal>

        </div>
      </section>

      {/* =====================================
          FEATURED STORY
      ====================================== */}

      {featured && (
        <section className="border-b border-black/10">
          <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">

            <Reveal>
              <Link
                href={`/story/${featured.slug}`}
                className="group block"
              >
                <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:gap-12">

                  {/* IMAGE */}

                  <div className="relative aspect-[16/9] overflow-hidden bg-[#E8E5DE]">

                    {featured.cover_image_url ? (
                      <Image
                        src={
                          featured.cover_image_url
                        }
                        alt={featured.title}
                        fill
                        priority
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                        sizes="(max-width: 1024px) 100vw, 70vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-xs uppercase tracking-[0.15em] text-[#999999]">
                          the next angle.
                        </span>
                      </div>
                    )}

                  </div>

                  {/* CONTENT */}

                  <div className="flex flex-col justify-center">

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">

                      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                        Featured
                      </span>

                      {featured.is_daily && (
                        <>
                          <span className="text-[#999999]">
                            ·
                          </span>

                          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
                            Daily Angle
                          </span>
                        </>
                      )}

                    </div>

                    <h2 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-5xl">
                      {featured.title}
                    </h2>

                    {featured.subtitle && (
                      <p className="mt-6 text-lg leading-8 text-[#666666]">
                        {featured.subtitle}
                      </p>
                    )}

                    {featured.excerpt && (
                      <p className="mt-5 text-sm leading-7 text-[#666666]">
                        {featured.excerpt}
                      </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-black/10 pt-5">

                      {featured.authors &&
                        (() => {
                          const author =
                            Array.isArray(
                              featured.authors
                            )
                              ? featured.authors[0]
                              : featured.authors;

                          return author?.name ? (
                            <span className="text-sm font-medium">
                              {author.name}
                            </span>
                          ) : null;
                        })()}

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

                    <div className="mt-8 text-xs font-semibold uppercase tracking-[0.16em]">
                      Read Story →
                    </div>

                  </div>

                </div>
              </Link>
            </Reveal>

          </div>
        </section>
      )}

      {/* =====================================
          MORE STORIES
      ====================================== */}

      {remaining.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">

          <Reveal>
            <div className="mb-10 border-b border-black/10 pb-5">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                More From {category.name}
              </p>

              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Keep exploring.
              </h2>

            </div>
          </Reveal>

          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">

            {remaining.map(
              (article, index) => {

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

                      {/* CONTENT */}

                      <div className="pt-5">

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">

                          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F22B2B]">
                            {category.name}
                          </span>

                          {article.is_trending && (
                            <>
                              <span className="text-[#999999]">
                                ·
                              </span>

                              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
                                Trending
                              </span>
                            </>
                          )}

                          {article.is_daily && (
                            <>
                              <span className="text-[#999999]">
                                ·
                              </span>

                              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#666666]">
                                Daily
                              </span>
                            </>
                          )}

                        </div>

                        <Link
                          href={`/story/${article.slug}`}
                        >
                          <h3 className="mt-3 text-2xl font-bold leading-[1.15] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B]">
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
                            <span className="text-xs font-medium">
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

        </section>
      )}

      {/* =====================================
          EMPTY STATE
      ====================================== */}

      {!featured && (
        <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

          <Reveal>
            <div className="border border-black/10 px-6 py-20 text-center">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                {category.name}
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                No stories here yet.
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#666666]">
                We haven't published anything in
                this category yet. Explore the
                latest stories instead.
              </p>

              <Link
                href="/latest"
                className="mt-8 inline-flex border border-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
              >
                Explore Latest →
              </Link>

            </div>
          </Reveal>

        </section>
      )}

      {/* =====================================
          BOTTOM CTA
      ====================================== */}

      <section className="border-t border-black/10 bg-[#0A0A0A] text-white">

        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-16">

          <Reveal>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  The Next Angle
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  See the story differently.
                </h2>
              </div>

              <div className="flex flex-wrap gap-3">

                <Link
                  href="/latest"
                  className="border border-white/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Latest
                </Link>

                <Link
                  href="/daily-angle"
                  className="border border-white/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Daily Angle
                </Link>

                <Link
                  href="/trending"
                  className="border border-white/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Trending
                </Link>

              </div>

            </div>
          </Reveal>

        </div>

      </section>

    </main>
  );
}