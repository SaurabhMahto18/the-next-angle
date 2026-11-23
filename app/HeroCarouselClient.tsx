"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type Relation = {
  name: string;
  slug: string;
};

type HeroArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  reading_time?: number | null;
  cover_image_url?: string | null;
  categories?: Relation | Relation[] | null;
  authors?: Relation | Relation[] | null;
};

type HeroCarouselClientProps = {
  articles: HeroArticle[];
};

function getRelation<T>(
  relation: T | T[] | null | undefined
): T | null {
  if (!relation) return null;

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}

export default function HeroCarouselClient({
  articles,
}: HeroCarouselClientProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const total = articles.length;
  const articleIds = articles.map((article) => article.id).join("|");
  const autoplayPaused = isPaused || isHovered || isFocused;

  // Reset the active story when the article list changes.
  useEffect(() => {
    setActiveIndex(0);
  }, [articleIds]);

  // Automatically rotate stories unless the reader is interacting.
  useEffect(() => {
    if (total <= 1 || autoplayPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [total, autoplayPaused]);

  if (total === 0) {
    return (
      <div className="border-y border-black/10 px-6 py-20 text-center">
        <p className="text-sm text-[#666666]">
          No published stories yet.
        </p>
      </div>
    );
  }

  const safeIndex = activeIndex % total;
  const activeArticle = articles[safeIndex];

  const category = getRelation(activeArticle.categories);
  const author = getRelation(activeArticle.authors);

  const goToNext = () => {
    setActiveIndex((current) => (current + 1) % total);
  };

  const goToPrevious = () => {
    setActiveIndex((current) => (current - 1 + total) % total);
  };

  return (
    <section
      aria-label="Featured stories"
      aria-roledescription="carousel"
      className="w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;

        if (
          !(nextTarget instanceof Node) ||
          !event.currentTarget.contains(nextTarget)
        ) {
          setIsFocused(false);
        }
      }}
    >
      <article
        aria-label={`Featured story ${safeIndex + 1} of ${total}`}
        className="group"
      >
        <Link
          href={`/story/${activeArticle.slug}`}
          aria-label={`Read story: ${activeArticle.title}`}
          className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F22B2B]"
        >
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
            {/* Featured image */}
            <div className="relative aspect-[16/9] overflow-hidden bg-[#E8E5DE]">
              {activeArticle.cover_image_url ? (
                <Image
                  src={activeArticle.cover_image_url}
                  alt={activeArticle.title}
                  fill
                  priority={safeIndex === 0}
                  quality={70}
                  sizes="(max-width: 1024px) 100vw, 70vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <span className="text-sm font-semibold uppercase tracking-[0.15em] text-[#999999]">
                    The Next Angle
                  </span>
                </div>
              )}

              {/* Story number */}
              <div className="absolute left-3 top-3 border border-white/50 bg-black/55 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm sm:left-4 sm:top-4">
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </div>
            </div>

            {/* Featured story details */}
            <div className="flex min-w-0 flex-col justify-center py-1 sm:py-2 lg:py-4">
              {category?.name && (
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B] sm:mb-5 sm:text-xs">
                  {category.name}
                </p>
              )}

              <h1 className="text-2xl font-bold leading-[1.08] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-3xl lg:text-4xl xl:text-[42px]">
                {activeArticle.title}
              </h1>

              {activeArticle.subtitle && (
                <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#666666] sm:mt-5 sm:text-base sm:leading-7 lg:text-lg">
                  {activeArticle.subtitle}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:mt-7 sm:text-sm">
                <span className="font-medium text-black">
                  {author?.name ?? "The Next Angle"}
                </span>

                <span
                  aria-hidden="true"
                  className="text-[#999999]"
                >
                  ·
                </span>

                <span className="text-[#666666]">
                  {activeArticle.reading_time ?? 5} min read
                </span>
              </div>

              <div className="mt-6 border-t border-black/10 pt-4 text-xs font-bold uppercase tracking-[0.15em] sm:mt-8 sm:pt-5">
                <span className="inline-flex items-center gap-2 text-black transition-colors group-hover:text-[#F22B2B]">
                  Read Story
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
              </div>
            </div>
          </div>
        </Link>
      </article>

      {/* Carousel controls */}
      {total > 1 && (
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-black/10 pt-4 sm:mt-8 sm:pt-5">
          {/* Story indicators */}
          <div
            className="flex min-w-0 flex-1 items-center gap-2"
            aria-label="Choose featured story"
          >
            {articles.map((article, index) => (
              <button
                key={article.id}
                type="button"
                aria-label={`Show featured story ${index + 1}: ${article.title}`}
                aria-current={index === safeIndex ? "true" : undefined}
                onClick={() => setActiveIndex(index)}
                className="group flex h-5 flex-1 cursor-pointer items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B]"
              >
                <span
                  className={`block h-[2px] w-full transition-colors ${
                    index === safeIndex
                      ? "bg-[#F22B2B]"
                      : "bg-black/15 group-hover:bg-black/40"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Previous, next, and autoplay controls */}
          <div className="flex shrink-0 items-center gap-3 border-l border-black/10 pl-3 sm:gap-4 sm:pl-4">
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous featured story"
              className="text-sm font-bold transition-colors hover:text-[#F22B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B]"
            >
              ←
            </button>

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next featured story"
              className="text-sm font-bold transition-colors hover:text-[#F22B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B]"
            >
              →
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-pressed={isPaused}
              aria-label={
                isPaused
                  ? "Resume featured stories autoplay"
                  : "Pause featured stories autoplay"
              }
              className="min-w-[42px] text-[9px] font-bold uppercase tracking-[0.08em] text-black/60 transition-colors hover:text-[#F22B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B]"
            >
              {isPaused ? "Play" : "Pause"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}