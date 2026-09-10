import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};

async function searchArticles(query: string) {
  const supabase = await createClient();

  const cleanQuery = query.trim();

  if (!cleanQuery) {
    return [];
  }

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
    .or(
      `title.ilike.%${cleanQuery}%,subtitle.ilike.%${cleanQuery}%,excerpt.ilike.%${cleanQuery}%`
    )
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Search error:",
      error
    );

    return [];
  }

  return data ?? [];
}

export default async function SearchPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const query = params.q?.trim() || "";

  const articles =
    await searchArticles(query);

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =====================================
          HEADER
      ====================================== */}

      <section className="border-b border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">

          <Reveal>
            <div className="max-w-4xl">

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                The Next Angle
              </p>

              <h1 className="text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                Search
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#666666]">
                Find stories, ideas and
                perspectives worth exploring.
              </p>

            </div>
          </Reveal>

        </div>
      </section>

      {/* =====================================
          SEARCH FORM
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 pt-10 lg:px-8 lg:pt-14">

        <Reveal>
          <form
            action="/search"
            method="GET"
            className="flex max-w-4xl flex-col gap-3 sm:flex-row"
          >

            <label
              htmlFor="search"
              className="sr-only"
            >
              Search articles
            </label>

            <input
              id="search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search stories..."
              autoComplete="off"
              className="min-h-14 flex-1 border border-black/15 bg-white px-5 text-base outline-none transition-colors placeholder:text-[#999999] focus:border-[#F22B2B]"
            />

            <button
              type="submit"
              className="min-h-14 border border-[#0A0A0A] bg-[#0A0A0A] px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
            >
              Search
            </button>

          </form>
        </Reveal>

      </section>

      {/* =====================================
          RESULTS HEADER
      ====================================== */}

      {query && (
        <section className="mx-auto max-w-7xl px-6 pt-12 lg:px-8 lg:pt-16">

          <Reveal>
            <div className="flex flex-col gap-3 border-b border-black/10 pb-5 sm:flex-row sm:items-end sm:justify-between">

              <div>

                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Search Results
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  Results for “{query}”
                </h2>

              </div>

              <p className="text-xs uppercase tracking-[0.14em] text-[#999999]">
                {articles.length}{" "}
                {articles.length === 1
                  ? "story"
                  : "stories"}
              </p>

            </div>
          </Reveal>

        </section>
      )}

      {/* =====================================
          RESULTS
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">

        {!query ? (
          /* =================================
             INITIAL STATE
          ================================== */

          <Reveal>
            <div className="border border-black/10 px-6 py-20 text-center">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Start Exploring
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                What are you looking for?
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#666666]">
                Search for a topic, story or idea
                to discover another angle.
              </p>

            </div>
          </Reveal>
        ) : articles.length === 0 ? (
          /* =================================
             NO RESULTS
          ================================== */

          <Reveal>
            <div className="border border-black/10 px-6 py-20 text-center">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                No Results
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                Nothing matched your search.
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#666666]">
                Try a different keyword or search
                for a broader topic.
              </p>

              <Link
                href="/latest"
                className="mt-8 inline-flex border border-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
              >
                Explore Latest Stories →
              </Link>

            </div>
          </Reveal>
        ) : (
          /* =================================
             ARTICLE RESULTS
          ================================== */

          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">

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

                      {/* CONTENT */}

                      <div className="pt-5">

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">

                          {category?.name && (
                            <Link
                              href={`/category/${category.slug}`}
                              className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F22B2B] hover:underline"
                            >
                              {category.name}
                            </Link>
                          )}

                        </div>

                        <Link
                          href={`/story/${article.slug}`}
                        >
                          <h2 className="mt-3 text-2xl font-bold leading-[1.15] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B]">
                            {article.title}
                          </h2>
                        </Link>

                        {article.subtitle && (
                          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#666666]">
                            {article.subtitle}
                          </p>
                        )}

                        {article.excerpt && (
                          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#777777]">
                            {article.excerpt}
                          </p>
                        )}

                        {/* META */}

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