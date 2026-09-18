"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type FeaturedArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image_url: string | null;
  categories:
    | { name: string; slug: string }
    | { name: string; slug: string }[]
    | null;
};

type FeaturedEditorialProps = {
  articles: FeaturedArticle[];
};

/* ================================= */
/* RELATION HELPER */
/* ================================= */

function getRelation<T>(
  relation:
    | T
    | T[]
    | null
    | undefined
): T | null {
  if (!relation) {
    return null;
  }

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}

/* ================================= */
/* FEATURED EDITORIAL */
/* ================================= */

export default function FeaturedEditorial({
  articles,
}: FeaturedEditorialProps) {
  const [activeIndex, setActiveIndex] =
    useState(0);

  const [isPaused, setIsPaused] =
    useState(false);

  const total = articles.length;

  /* ================================= */
  /* AUTO SCROLL */
  /* ================================= */

  useEffect(() => {
    if (total <= 1 || isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) =>
        current >= total - 1
          ? 0
          : current + 1
      );
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [total, isPaused]);

  /* ================================= */
  /* EMPTY */
  /* ================================= */

  if (!articles.length) {
    return (
      <div className="pt-7 sm:pt-9">
        <div className="border border-black/10 px-6 py-16 text-center">
          <p className="text-sm text-black/55">
            More stories are coming soon.
          </p>
        </div>
      </div>
    );
  }

  /* ================================= */
  /* ACTIVE ARTICLE */
  /* ================================= */

  const activeArticle =
    articles[activeIndex];

  /* ================================= */
  /* LEFT STORY */
  /* ================================= */

  const leftIndex =
    (activeIndex - 1 + total) % total;

  const leftArticle =
    articles[leftIndex];

  /* ================================= */
  /* RIGHT STORY */
  /* ================================= */

  const rightIndex =
    (activeIndex + 1) % total;

  const rightArticle =
    articles[rightIndex];

  /* ================================= */
  /* CATEGORIES */
  /* ================================= */

  const activeCategory =
    getRelation(
      activeArticle.categories
    );

  const leftCategory =
    getRelation(
      leftArticle.categories
    );

  const rightCategory =
    getRelation(
      rightArticle.categories
    );

  return (
    <div
      className="pt-7 sm:pt-9"
      onMouseEnter={() =>
        setIsPaused(true)
      }
      onMouseLeave={() =>
        setIsPaused(false)
      }
    >
      {/* ================================= */}
      {/* EDITORIAL THREE-COLUMN HERO */}
      {/* ================================= */}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.55fr)_minmax(0,0.8fr)] lg:items-start lg:gap-5 xl:gap-8">

        {/* ================================= */}
        {/* LEFT SIDE STORY */}
        {/* ================================= */}

        <article
          key={`left-${leftArticle.id}`}
          className="group border-t border-black/15 pt-3 lg:mt-10"
        >
          <Link
            href={`/story/${leftArticle.slug}`}
            className="block"
            aria-label={`Read ${leftArticle.title}`}
          >
            {/* IMAGE */}

            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8E5DE]">
              {leftArticle.cover_image_url ? (
                <Image
                  src={
                    leftArticle.cover_image_url
                  }
                  alt={leftArticle.title}
                  fill
                  quality={55}
                  sizes="(max-width: 1024px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center px-3 text-center">
                  <span className="text-[8px] font-black uppercase tracking-[0.14em] text-black/25">
                    The Next Angle
                  </span>
                </div>
              )}
            </div>

            {/* CONTENT */}

            <div className="mt-3">
              {leftCategory?.name && (
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
                  {leftCategory.name}
                </p>
              )}

              <h2 className="mt-2 line-clamp-3 text-xl font-black leading-[1.05] tracking-[-0.035em] transition-colors group-hover:text-[#F22B2B] sm:text-2xl">
                {leftArticle.title}
              </h2>
            </div>
          </Link>
        </article>

        {/* ================================= */}
        {/* MAIN FEATURED STORY */}
        {/* ================================= */}

        <article
          key={activeArticle.id}
          className="group border-t-2 border-[#0A0A0A] pt-3"
        >
          <Link
            href={`/story/${activeArticle.slug}`}
            className="block text-center"
            aria-label={`Read featured story: ${activeArticle.title}`}
          >
            {/* MAIN IMAGE */}

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E8E5DE]">
              {activeArticle.cover_image_url ? (
                <Image
                  src={
                    activeArticle.cover_image_url
                  }
                  alt={activeArticle.title}
                  fill
                  priority={activeIndex === 0}
                  quality={65}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span className="text-[9px] font-black uppercase tracking-[0.16em] text-black/25">
                    The Next Angle
                  </span>
                </div>
              )}
            </div>

            {/* MAIN CONTENT */}

            <div className="mx-auto mt-4 max-w-4xl">
              {activeCategory?.name && (
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B] sm:text-[10px]">
                  {activeCategory.name}
                </p>
              )}

              <h2 className="mt-2 text-3xl font-black leading-[0.98] tracking-[-0.05em] sm:text-4xl lg:text-[42px] xl:text-[48px]">
                {activeArticle.title}
              </h2>

              {activeArticle.subtitle && (
                <p className="mx-auto mt-4 line-clamp-2 max-w-2xl text-sm leading-5 text-black/60 sm:text-base sm:leading-6">
                  {activeArticle.subtitle}
                </p>
              )}

              <span className="mt-5 inline-flex items-center border border-black/20 px-5 py-2.5 text-[9px] font-black uppercase tracking-[0.14em] transition-colors group-hover:border-[#0A0A0A] group-hover:bg-[#0A0A0A] group-hover:text-white">
                Read Story →
              </span>
            </div>
          </Link>
        </article>

        {/* ================================= */}
        {/* RIGHT SIDE STORY */}
        {/* ================================= */}

        <article
          key={`right-${rightArticle.id}`}
          className="group border-t border-black/15 pt-3 lg:mt-10"
        >
          <Link
            href={`/story/${rightArticle.slug}`}
            className="block"
            aria-label={`Read ${rightArticle.title}`}
          >
            {/* IMAGE */}

            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8E5DE]">
              {rightArticle.cover_image_url ? (
                <Image
                  src={
                    rightArticle.cover_image_url
                  }
                  alt={rightArticle.title}
                  fill
                  quality={55}
                  sizes="(max-width: 1024px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center px-3 text-center">
                  <span className="text-[8px] font-black uppercase tracking-[0.14em] text-black/25">
                    The Next Angle
                  </span>
                </div>
              )}
            </div>

            {/* CONTENT */}

            <div className="mt-3">
              {rightCategory?.name && (
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
                  {rightCategory.name}
                </p>
              )}

              <h2 className="mt-2 line-clamp-3 text-xl font-black leading-[1.05] tracking-[-0.035em] transition-colors group-hover:text-[#F22B2B] sm:text-2xl">
                {rightArticle.title}
              </h2>
            </div>
          </Link>
        </article>
      </div>

      {/* ================================= */}
      {/* CAROUSEL NAVIGATION */}
      {/* ================================= */}

      {total > 1 && (
        <div
          className="mt-7 flex items-center justify-center gap-2"
          aria-label="Featured story navigation"
        >
          {articles.map(
            (article, index) => (
              <button
                key={article.id}
                type="button"
                aria-label={`Show featured story ${index + 1}`}
                aria-current={
                  index === activeIndex
                    ? "true"
                    : undefined
                }
                onClick={() =>
                  setActiveIndex(index)
                }
                className={`h-1.5 transition-all duration-300 ${
                  index === activeIndex
                    ? "w-8 bg-[#0A0A0A]"
                    : "w-3 bg-black/20 hover:bg-black/45"
                }`}
              />
            )
          )}
        </div>
      )}

      {/* ================================= */}
      {/* AUTO PLAY STATUS */}
      {/* ================================= */}

      {total > 1 && (
        <div className="mt-3 text-center">
          <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-black/35">
            {isPaused
              ? "Paused"
              : "Stories update automatically"}
          </span>
        </div>
      )}
    </div>
  );
}