import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

async function getDailyAngle() {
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
    .eq("is_daily", true)
    .order("published_at", {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(
      "Failed to fetch Daily Angle:",
      error
    );

    return null;
  }

  return data;
}

export default async function DailyAnglePage() {
  const article = await getDailyAngle();

  const category = article
    ? Array.isArray(article.categories)
      ? article.categories[0]
      : article.categories
    : null;

  const author = article
    ? Array.isArray(article.authors)
      ? article.authors[0]
      : article.authors
    : null;

  return (
    <main className="min-h-screen ">

      {/* =====================================
          PAGE INTRO
      ====================================== */}

      <section className="border-b border-black/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto max-w-[1440px] px-6 py-6 lg:px-8 lg:py-8">

          <Reveal>
            <div className="max-w-4xl">

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                The Next Angle · Daily
              </p>

              <h1 className="text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                Daily Angle
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#666666]">
                One story. A little more context.
                A different way of looking at
                what matters today.
              </p>

            </div>
          </Reveal>

        </div>
      </section>

      {/* =====================================
          DAILY STORY
      ====================================== */}

      <section className="mx-auto max-w-[1440px] px-6 py-8 lg:px-8 lg:py-01">

        {article ? (
          <Reveal>
            <article className="border-y border-black/10">

              <div className="grid lg:grid-cols-[1.25fr_0.75fr]">

                {/* IMAGE */}

                <Link
                  href={`/story/${article.slug}`}
                  className="group block lg:border-r lg:border-black/10"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E5DE] lg:aspect-[16/10]">

                    {article.cover_image_url ? (
                      <Image
                        src={
                          article.cover_image_url
                        }
                        alt={article.title}
                        fill
                        priority
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                        sizes="(max-width: 1024px) 100vw, 65vw"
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

                <div className="flex flex-col justify-center px-0 py-8 lg:px-10 lg:py-12">

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">

                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                      Today's Angle
                    </span>

                    {category?.name && (
                      <>
                        <span className="text-[#999999]">
                          ·
                        </span>

                        <Link
                          href={`/category/${category.slug}`}
                          className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666] hover:text-[#F22B2B]"
                        >
                          {category.name}
                        </Link>
                      </>
                    )}

                  </div>

                  <Link
                    href={`/story/${article.slug}`}
                  >
                    <h2 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight transition-colors duration-300 hover:text-[#F22B2B] sm:text-5xl">
                      {article.title}
                    </h2>
                  </Link>

                  {article.subtitle && (
                    <p className="mt-6 text-lg leading-8 text-[#666666]">
                      {article.subtitle}
                    </p>
                  )}

                  {article.excerpt && (
                    <p className="mt-5 text-sm leading-7 text-[#666666]">
                      {article.excerpt}
                    </p>
                  )}

                  {/* META */}

                  <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-black/10 pt-5">

                    {author?.name && (
                      <Link
                        href={`/author/${author.slug}`}
                        className="text-sm font-medium hover:text-[#F22B2B]"
                      >
                        {author.name}
                      </Link>
                    )}

                    <span className="text-[#999999]">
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
                        <span className="text-[#999999]">
                          ·
                        </span>

                        <span className="text-xs text-[#666666]">
                          {article.reading_time}{" "}
                          min read
                        </span>
                      </>
                    )}

                  </div>

                  {/* READ */}

                  <Link
                    href={`/story/${article.slug}`}
                    className="mt-8 inline-flex w-fit border border-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
                  >
                    Read Today's Angle →
                  </Link>

                </div>

              </div>

            </article>
          </Reveal>
        ) : (
          /* =================================
             EMPTY STATE
          ================================== */

          <Reveal>
            <div className="border border-black/10 px-6 py-20 text-center">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Daily Angle
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                Today's angle is coming soon.
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#666666]">
                We are preparing today's story
                with a little more context,
                perspective and insight.
              </p>

              <Link
                href="/latest"
                className="mt-8 inline-flex border border-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
              >
                Explore Latest Stories →
              </Link>

            </div>
          </Reveal>
        )}

      </section>

      {/* =====================================
          EDITORIAL IDEA
      ====================================== */}

      <section className="border-y border-black/10 bg-[#0A0A0A] text-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

          <Reveal>
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Why Daily Angle?
                </p>

                <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  Less noise.
                  <br />
                  More perspective.
                </h2>
              </div>

              <div className="max-w-2xl">

                <p className="text-lg leading-8 text-white/70">
                  Every day brings thousands of
                  headlines. The Daily Angle picks
                  one story worth slowing down for.
                </p>

                <p className="mt-5 text-sm leading-7 text-white/50">
                  Because knowing what happened is
                  only the beginning. The real value
                  is understanding why it matters,
                  what different perspectives reveal,
                  and what could happen next.
                </p>

              </div>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          EXPLORE CTA
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-16">

        <Reveal>
          <div className="flex flex-col gap-5 border-b border-black/10 pb-10 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#666666]">
                Keep Reading
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight">
                Find your next angle.
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">

              <Link
                href="/latest"
                className="border border-black/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
              >
                Latest
              </Link>

              <Link
                href="/trending"
                className="border border-black/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
              >
                Trending
              </Link>

            </div>

          </div>
        </Reveal>

      </section>

    </main>
  );
}