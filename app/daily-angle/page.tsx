import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Daily Angle | Today's Story With More Context | The Next Angle",
  description:
    "One story worth slowing down for. The Daily Angle brings more context, perspective and insight to the stories that matter today.",
  keywords: [
    "Daily Angle",
    "today's news",
    "daily news analysis",
    "news context",
    "news perspective",
    "India news",
    "The Next Angle",
  ],
  alternates: {
    canonical: "/daily-angle",
  },
  openGraph: {
    title: "Daily Angle | The Next Angle India News",
    description:
      "One story worth slowing down for. More context, perspective and insight behind the day's story.",
    type: "website",
    url: "/daily-angle",
    siteName: "The Next Angle India News",
  },
  twitter: {
    card: "summary_large_image",
    title: "Daily Angle | The Next Angle",
    description:
      "One story worth slowing down for. More context, perspective and insight behind the day's story.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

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
    console.error("Failed to fetch Daily Angle:", error);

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
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      {/* =====================================
          PAGE INTRO
      ====================================== */}

      <section className="border-b border-black/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
          <Reveal>
            <div className="max-w-4xl">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                The Next Angle · Daily
              </p>

              <h1 className="text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-5xl lg:text-7xl">
                Daily Angle
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-white/60 sm:text-lg sm:leading-8">
                One story. A little more context. A different way of looking
                at what matters today.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================
    DAILY STORY
====================================== */}

      <section className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
        {article ? (
          <Reveal>
            <article className="group flex h-[220px] w-full overflow-hidden border-y border-black/10 bg-white sm:h-[240px] lg:h-[260px]">
              {/* IMAGE */}

              <Link
                href={`/story/${article.slug}`}
                className="relative block h-full w-[38%] shrink-0 overflow-hidden bg-[#E8E5DE]"
              >
                {article.cover_image_url ? (
                  <Image
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    priority
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 38vw, (max-width: 1024px) 38vw, 35vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-4 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35">
                      The Next Angle
                    </span>
                  </div>
                )}
              </Link>

              {/* CONTENT */}

              <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6 lg:p-8">
                {/* LABELS */}

                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B] sm:text-xs">
                    Today&apos;s Angle
                  </span>

                  {category?.name && (
                    <>
                      <span className="text-black/20">•</span>

                      <Link
                        href={`/category/${category.slug}`}
                        className="shrink-0 text-[9px] font-bold uppercase tracking-[0.14em] text-black/45 transition-colors hover:text-[#F22B2B] sm:text-[10px]"
                      >
                        {category.name}
                      </Link>
                    </>
                  )}
                </div>

                {/* TITLE */}

                <Link
                  href={`/story/${article.slug}`}
                  className="min-w-0"
                >
                  <h2 className="mt-3 line-clamp-3 text-xl font-black leading-[1.08] tracking-[-0.03em] transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-2xl lg:text-3xl">
                    {article.title}
                  </h2>
                </Link>

                {/* SUBTITLE / EXCERPT */}

                {(article.subtitle || article.excerpt) && (
                  <p className="mt-3 line-clamp-2 text-xs leading-5 text-black/60 sm:text-sm sm:leading-6">
                    {article.subtitle || article.excerpt}
                  </p>
                )}

                {/* META */}

                <div className="mt-auto border-t border-black/10 pt-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-bold uppercase tracking-[0.08em] text-black/40 sm:text-[10px]">
                    {author?.name && (
                      <>
                        <Link
                          href={`/author/${author.slug}`}
                          className="max-w-[110px] truncate transition-colors hover:text-[#F22B2B] sm:max-w-[150px]"
                        >
                          {author.name}
                        </Link>

                        <span className="text-black/20">•</span>
                      </>
                    )}

                    {article.published_at && (
                      <span>
                        {new Date(article.published_at).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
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

                {/* READ */}

                <Link
                  href={`/story/${article.slug}`}
                  className="mt-4 inline-flex w-fit border border-black px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white sm:px-5 sm:py-3 sm:text-[10px]"
                >
                  Read Today&apos;s Angle →
                </Link>
              </div>
            </article>
          </Reveal>
        ) : (
          /* =================================
             EMPTY STATE
          ================================== */

          <Reveal>
            <div className="border border-black/10 px-5 py-16 text-center sm:px-6 sm:py-20">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Daily Angle
              </p>

              <h2 className="mt-4 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
                Today&apos;s angle is coming soon.
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#666666]">
                We are preparing today&apos;s story with a little more context,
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
    </main>
  );
}