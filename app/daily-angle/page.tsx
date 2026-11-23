import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Reveal from "@/app/Reveal";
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
  alternates: { canonical: "/daily-angle" },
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
  robots: { index: true, follow: true },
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
      categories ( name, slug ),
      authors ( name, slug )
    `)
    .eq("status", "published")
    .eq("is_daily", true)
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch Daily Angle:", error);
    return null;
  }

  return data;
}

function formatPublishedDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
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
    <main className="min-h-screen overflow-hidden bg-[#F5F3ED] text-[#171717]">
      {/* PAGE INTRO */}
      <section className="border-b border-black/10 bg-[#F5F3ED]">
        <div className="mx-auto max-w-[1320px] px-5 pb-8 pt-8 sm:px-8 sm:pb-10 sm:pt-10 lg:px-10 lg:pt-12">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-[2px] w-8 bg-[#D52B2B]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D52B2B]">
                    The Next Angle / A Daily Read
                  </p>
                </div>
                <h1 className="font-serif text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.92] tracking-[-0.05em]">
                  The Daily <span className="italic text-[#D52B2B]">Angle.</span>
                </h1>
              </div>
              <p className="max-w-[300px] border-l border-black/20 pl-4 text-[13px] leading-6 text-black/60 md:mb-1">
                One story worth slowing down for. More context, a sharper perspective, and a clearer view of what matters.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURE STORY */}
      <section className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        {article ? (
          <Reveal>
            <article className="relative grid overflow-hidden bg-[#111111] text-white lg:min-h-[500px] lg:grid-cols-[1.2fr_0.8fr]">
              {/* IMAGE */}
              <Link
                href={`/story/${article.slug}`}
                aria-label={`Read ${article.title}`}
                className="group relative block min-h-[260px] overflow-hidden bg-[#292929] sm:min-h-[340px] lg:min-h-[500px]"
              >
                {article.cover_image_url ? (
                  <Image
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] items-center justify-center bg-[#242424]">
                    <span className="font-serif text-2xl text-white/40">The Next Angle</span>
                  </div>
                )}
                <span className="absolute left-4 top-4 bg-[#D52B2B] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white sm:left-6 sm:top-6">
                  Today&apos;s Story
                </span>
                <span className="absolute bottom-4 left-4 text-[9px] font-bold uppercase tracking-[0.16em] text-white/80 sm:bottom-6 sm:left-6">
                  Read the story <span aria-hidden="true">↗</span>
                </span>
              </Link>

              {/* STORY DETAILS */}
              <div className="flex flex-col justify-between p-5 sm:p-7 lg:p-8 xl:p-9">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white/45">
                    <span className="text-[#F07878]">Daily Edition</span>
                    {category?.name && (
                      <>
                        <span className="text-white/25">/</span>
                        <Link
                          href={`/category/${category.slug}`}
                          className="transition-colors hover:text-white"
                        >
                          {category.name}
                        </Link>
                      </>
                    )}
                  </div>

                  <Link href={`/story/${article.slug}`} className="group block">
                    <h2 className="mt-4 font-serif text-[clamp(1.55rem,2.7vw,2.5rem)] leading-[1.12] tracking-[-0.03em] text-white transition-colors group-hover:text-[#F07878]">
                      {article.title}
                    </h2>
                  </Link>

                  {(article.subtitle || article.excerpt) && (
                    <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/60 sm:text-sm">
                      {article.subtitle || article.excerpt}
                    </p>
                  )}
                </div>

                <div className="mt-7 border-t border-white/15 pt-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/45">
                    {author?.name && (
                      <>
                        <Link
                          href={`/author/${author.slug}`}
                          className="text-white/80 transition-colors hover:text-[#F07878]"
                        >
                          {author.name}
                        </Link>
                        <span className="text-white/20">·</span>
                      </>
                    )}
                    {article.published_at && <span>{formatPublishedDate(article.published_at)}</span>}
                    {article.reading_time && (
                      <>
                        <span className="text-white/20">·</span>
                        <span>{article.reading_time} min read</span>
                      </>
                    )}
                  </div>

                  <Link
                    href={`/story/${article.slug}`}
                    className="mt-4 inline-flex items-center gap-3 border-b border-[#D52B2B] pb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-white transition-colors hover:text-[#F07878]"
                  >
                    Explore today&apos;s angle
                    <span className="text-[#D52B2B]" aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>
        ) : (
          <Reveal>
            <div className="border-y border-black/15 py-16 text-center sm:py-24">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                Daily Edition
              </p>
              <h2 className="mx-auto mt-4 max-w-2xl font-serif text-3xl leading-tight tracking-[-0.03em] sm:text-5xl">
                Today&apos;s angle is taking shape.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-black/55">
                We are preparing a story with more context and perspective. In the meantime, explore the latest reporting.
              </p>
              <Link
                href="/latest"
                className="mt-8 inline-flex items-center gap-3 bg-[#171717] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#D52B2B]"
              >
                Explore latest stories <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </Reveal>
        )}
      </section>

      {/* EDITORIAL SIGN-OFF */}
      <section className="border-t border-black/10 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p className="font-serif text-lg italic text-black/65">
            A little more context changes everything.
          </p>
          <Link
            href="/latest"
            className="inline-flex w-fit items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#D52B2B] transition-colors hover:text-black"
          >
            More from The Next Angle <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
