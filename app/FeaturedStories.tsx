"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import SafeImage from "@/app/SafeImage";

type Relation = {
  name: string;
  slug: string;
};

type FeaturedArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  published_at: string | null;
  cover_image_url: string | null;
  categories: Relation | Relation[] | null;
  authors: Relation | Relation[] | null;
};

type FeaturedStoriesProps = {
  articles: FeaturedArticle[];
};

function getRelation<T>(
  relation: T | T[] | null | undefined
): T | null {
  if (!relation) return null;

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}

export default function FeaturedStories({
  articles,
}: FeaturedStoriesProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const total = articles.length;
  const articleIds = articles.map((article) => article.id).join("|");
  const autoplayPaused = isPaused || isHovered || isFocused;

  // Reset the active story when the featured article list changes.
  useEffect(() => {
    setActiveIndex(0);
  }, [articleIds]);

  // Autoplay runs only when the reader is not interacting with the carousel.
  useEffect(() => {
    if (total <= 1 || autoplayPaused) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total);
    }, 6000);

    return () => window.clearInterval(interval);
  }, [total, autoplayPaused]);

  if (total === 0) return null;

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
        if (
          !event.currentTarget.contains(
            event.relatedTarget as Node | null
          )
        ) {
          setIsFocused(false);
        }
      }}
    >
      <div className="overflow-hidden border-y border-black/10 bg-white">
        <div className="relative">
          <div
            key={activeArticle.id}
            className="animate-featured-enter"
          >
            <Link
              href={`/story/${activeArticle.slug}`}
              className="group block w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F22B2B]"
            >
              <div className="flex w-full flex-row">
                {/* Image */}
                <div className="relative h-[210px] w-[43%] shrink-0 overflow-hidden bg-[#E8E5DE] sm:h-[300px] sm:w-[48%] lg:h-[430px] lg:w-[58%]">
                  <SafeImage
                    src={activeArticle.cover_image_url}
                    alt={activeArticle.title}
                    fill
                    quality={65}
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                    sizes="(max-width: 640px) 43vw, (max-width: 1024px) 48vw, 58vw"
                  />

                  <div className="absolute left-3 top-3 border border-white/50 bg-black/55 px-2 py-1 text-[8px] font-black uppercase tracking-[0.12em] text-white backdrop-blur-sm sm:left-4 sm:top-4 sm:px-2.5 sm:py-1.5 sm:text-[9px]">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </div>
                </div>

                {/* Story content */}
                <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
                  {category?.name && (
                    <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#F22B2B] sm:text-[10px]">
                      {category.name}
                    </p>
                  )}

                  <h2 className="mt-2 line-clamp-3 text-[19px] font-black leading-[1.02] tracking-[-0.045em] sm:mt-3 sm:text-3xl sm:leading-[1.02] lg:text-[44px]">
                    {activeArticle.title}
                  </h2>

                  {activeArticle.subtitle && (
                    <p className="mt-3 line-clamp-3 text-[10px] leading-4 text-black/60 sm:mt-4 sm:max-w-xl sm:text-sm sm:leading-6 lg:text-base">
                      {activeArticle.subtitle}
                    </p>
                  )}

                  {author?.name && (
                    <p className="mt-4 text-[9px] font-medium text-black/50 sm:mt-6 sm:text-[10px]">
                      By {author.name}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.14em] sm:mt-7 sm:text-[9px]">
                    <span className="text-[#F22B2B]">Read Story</span>
                    <span
                      aria-hidden="true"
                      className="text-base leading-none transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Carousel controls */}
        {total > 1 && (
          <div className="flex items-center justify-between gap-4 border-t border-black/10 px-4 py-3 sm:px-6 sm:py-4 lg:px-10">
            {/* Story indicators */}
            <div
              className="flex min-w-0 flex-1 items-center gap-1.5"
              aria-label="Choose featured story"
            >
              {articles.map((article, index) => (
                <button
                  key={article.id}
                  type="button"
                  aria-label={`Show featured story ${index + 1}: ${article.title}`}
                  aria-current={index === safeIndex ? "true" : undefined}
                  onClick={() => setActiveIndex(index)}
                  className="group flex h-4 flex-1 cursor-pointer items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B]"
                >
                  <span
                    className={`block h-[2px] w-full transition-colors ${
                      index === safeIndex
                        ? "bg-[#F22B2B]"
                        : "bg-black/15 group-hover:bg-black/35"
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
                className="text-sm font-black transition-colors hover:text-[#F22B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B]"
              >
                ←
              </button>

              <button
                type="button"
                onClick={goToNext}
                aria-label="Next featured story"
                className="text-sm font-black transition-colors hover:text-[#F22B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B]"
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
                className="min-w-[42px] text-[8px] font-bold uppercase tracking-[0.08em] text-black/60 hover:text-[#F22B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F22B2B] sm:text-[9px]"
              >
                {isPaused ? "Play" : "Pause"}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}