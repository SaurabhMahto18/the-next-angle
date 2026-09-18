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
  if (!relation) {
    return null;
  }

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}

export default function FeaturedStories({
  articles,
}: FeaturedStoriesProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const total = articles.length;

  /*
   * Automatic rotation.
   * 4 seconds gives enough reading time while
   * keeping the homepage dynamic.
   */
  useEffect(() => {
    if (total <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) =>
        current === total - 1 ? 0 : current + 1
      );
    }, 4000);

    return () => {
      window.clearInterval(interval);
    };
  }, [total]);

  if (!articles.length) {
    return null;
  }

  const activeArticle =
    articles[activeIndex] ?? articles[0];

  const category = getRelation(
    activeArticle.categories
  );

  const author = getRelation(
    activeArticle.authors
  );

  return (
    <div className="w-full">
      {/* ================================= */}
      {/* FEATURED STORY */}
      {/* ================================= */}

      <div className="overflow-hidden border-y border-black/10 bg-white">
        <div className="relative">
          <div
            key={activeArticle.id}
            className="animate-featured-enter"
          >
            <Link
              href={`/story/${activeArticle.slug}`}
              className="group block w-full"
            >
              <div className="flex w-full flex-row">
                {/* ========================= */}
                {/* IMAGE — LEFT */}
                {/* ========================= */}

                <div className="relative h-[210px] w-[43%] shrink-0 overflow-hidden bg-[#E8E5DE] sm:h-[300px] sm:w-[48%] lg:h-[430px] lg:w-[58%]">
                  <SafeImage
                    src={activeArticle.cover_image_url}
                    alt={activeArticle.title}
                    fill
                    quality={65}
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                    sizes="(max-width: 640px) 43vw, (max-width: 1024px) 48vw, 58vw"
                  />

                  {/* IMAGE INDEX */}

                  <div className="absolute left-3 top-3 border border-white/50 bg-black/55 px-2 py-1 text-[8px] font-black uppercase tracking-[0.12em] text-white backdrop-blur-sm sm:left-4 sm:top-4 sm:px-2.5 sm:py-1.5 sm:text-[9px]">
                    {String(activeIndex + 1).padStart(
                      2,
                      "0"
                    )}{" "}
                    /{" "}
                    {String(total).padStart(2, "0")}
                  </div>
                </div>

                {/* ========================= */}
                {/* CONTENT — RIGHT */}
                {/* ========================= */}

                <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
                  {/* CATEGORY */}

                  {category?.name && (
                    <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#F22B2B] sm:text-[10px]">
                      {category.name}
                    </p>
                  )}

                  {/* TITLE */}

                  <h2 className="mt-2 line-clamp-3 text-[19px] font-black leading-[1.02] tracking-[-0.045em] sm:mt-3 sm:text-3xl sm:leading-[1.02] lg:text-[44px]">
                    {activeArticle.title}
                  </h2>

                  {/* SUBTITLE */}

                  {activeArticle.subtitle && (
                    <p className="mt-3 line-clamp-3 text-[10px] leading-4 text-black/60 sm:mt-4 sm:max-w-xl sm:text-sm sm:leading-6 lg:text-base">
                      {activeArticle.subtitle}
                    </p>
                  )}

                  {/* AUTHOR */}

                  {author?.name && (
                    <p className="mt-4 text-[9px] font-medium text-black/50 sm:mt-6 sm:text-[10px]">
                      By {author.name}
                    </p>
                  )}

                  {/* READ STORY */}

                  <div className="mt-4 flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.14em] sm:mt-7 sm:text-[9px]">
                    <span className="text-[#F22B2B]">
                      Read Story
                    </span>

                    <span className="text-base leading-none transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* ================================= */}
        {/* STORY CONTROLS */}
        {/* ================================= */}

        {total > 1 && (
          <div className="flex items-center justify-between border-t border-black/10 px-4 py-3 sm:px-6 sm:py-4 lg:px-10">
            {/* PROGRESS */}

            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              {articles.map((article, index) => (
                <button
                  key={article.id}
                  type="button"
                  aria-label={`Show featured story ${
                    index + 1
                  }`}
                  aria-current={
                    index === activeIndex
                      ? "true"
                      : undefined
                  }
                  onClick={() =>
                    setActiveIndex(index)
                  }
                  className="group h-4 flex-1 cursor-pointer"
                >
                  <span
                    className={`block h-[2px] w-full transition-all duration-300 ${
                      index === activeIndex
                        ? "bg-[#F22B2B]"
                        : "bg-black/15 group-hover:bg-black/35"
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* NEXT */}

            <button
              type="button"
              onClick={() =>
                setActiveIndex((current) =>
                  current === total - 1
                    ? 0
                    : current + 1
                )
              }
              aria-label="Next featured story"
              className="ml-4 border-l border-black/10 pl-4 text-sm font-black transition-transform duration-200 hover:translate-x-1 sm:ml-6 sm:pl-6"
            >
              →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}