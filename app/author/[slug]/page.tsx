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

async function getAuthorArticles(
  authorId: string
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

export async function generateMetadata({
  params,
}: Props) {
  const { slug } = await params;

  const author = await getAuthor(slug);

  if (!author) {
    return {
      title: "Author Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: author.name,
    description:
      author.bio ||
      `Stories and perspectives by ${author.name}.`,
    alternates: {
      canonical: `https://thenextangle.com/author/${author.slug}`,
    },
  };
}

export default async function AuthorPage({
  params,
}: Props) {
  const { slug } = await params;

  const author = await getAuthor(slug);

  if (!author) {
    notFound();
  }

  const articles =
    await getAuthorArticles(author.id);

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
          AUTHOR HEADER
      ====================================== */}

      <section className="border-b border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">

          <Reveal>
            <div className="flex max-w-4xl flex-col gap-7 sm:flex-row sm:items-center">

              {/* AVATAR */}

              <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-black/10 bg-[#E8E5DE] sm:h-32 sm:w-32">

                {author.avatar_url ? (
                  <Image
                    src={author.avatar_url}
                    alt={author.name}
                    fill
                    className="object-cover"
                    sizes="128px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl font-bold">
                    {author.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

              </div>

              {/* AUTHOR INFO */}

              <div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                  The Next Angle · Author
                </p>

                <h1 className="text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
                  {author.name}
                </h1>

                {author.bio && (
                  <p className="mt-5 max-w-2xl text-lg leading-8 text-[#666666]">
                    {author.bio}
                  </p>
                )}

                <p className="mt-5 text-xs uppercase tracking-[0.16em] text-[#999999]">
                  {articles.length}{" "}
                  {articles.length === 1
                    ? "published story"
                    : "published stories"}
                </p>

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

              <div className="mb-8 border-b border-black/10 pb-5">

                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Featured From {author.name}
                </p>

              </div>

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
                        alt={
                          featured.title
                        }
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

                    {featured.categories &&
                      (() => {
                        const category =
                          Array.isArray(
                            featured.categories
                          )
                            ? featured.categories[0]
                            : featured.categories;

                        return category?.name ? (
                          <Link
                            href={`/category/${category.slug}`}
                            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B] hover:underline"
                          >
                            {category.name}
                          </Link>
                        ) : null;
                      })()}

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

                      <span className="text-sm font-medium">
                        {author.name}
                      </span>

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
          ALL STORIES
      ====================================== */}

      {remaining.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">

          <Reveal>

            <div className="mb-10 border-b border-black/10 pb-5">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                More Stories
              </p>

              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                From {author.name}
              </h2>

            </div>

          </Reveal>

          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">

            {remaining.map(
              (article, index) => {

                const category =
                  Array.isArray(
                    article.categories
                  )
                    ? article.categories[0]
                    : article.categories;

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

                        {category?.name && (
                          <Link
                            href={`/category/${category.slug}`}
                            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F22B2B] hover:underline"
                          >
                            {category.name}
                          </Link>
                        )}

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

                          <span className="text-xs font-medium">
                            {author.name}
                          </span>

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
                {author.name}
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                No published stories yet.
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#666666]">
                Stories by this author will
                appear here once they are
                published.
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
                  href="/trending"
                  className="border border-white/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Trending
                </Link>

                <Link
                  href="/daily-angle"
                  className="border border-white/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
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