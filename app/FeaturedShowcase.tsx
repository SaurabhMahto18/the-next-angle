"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type FeaturedArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  published_at: string | null;
  cover_image_url: string | null;
  categories:
    | { name: string; slug: string }
    | { name: string; slug: string }[]
    | null;
};

export default function FeaturedShowcase({
  articles,
}: {
  articles: FeaturedArticle[];
}) {
  const items = useMemo(
    () => articles.slice(0, 6),
    [articles]
  );

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [failedImages, setFailedImages] =
    useState<Record<string, boolean>>({});

  /*
   * AUTO ROTATION
   *
   * Every 4.5 seconds.
   * Fast enough to feel alive,
   * slow enough to read the headline.
   */

  useEffect(() => {
    if (items.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) =>
        current + 1 >= items.length
          ? 0
          : current + 1
      );
    }, 4500);

    return () => {
      window.clearInterval(timer);
    };
  }, [items.length]);

  /*
   * Reset index if data changes.
   */

  useEffect(() => {
    if (activeIndex >= items.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, items.length]);

  if (!items.length) {
    return null;
  }

  const activeArticle =
    items[activeIndex] ?? items[0];

  const leftStories = items.filter(
    (_, index) =>
      index !== activeIndex
  );

  const sideArticles = [
    leftStories[0],
    leftStories[1],
  ].filter(Boolean);

  const category = getRelation(
    activeArticle.categories
  );

  return (
    <div className="w-full">
      {/* ================================= */}
      {/* DESKTOP / TABLET FEATURED */}
      {/* ================================= */}

      <div className="hidden gap-5 lg:grid lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.45fr)_minmax(0,0.72fr)]">
        {/* LEFT STORY */}

        <SideStory
          article={sideArticles[0]}
          failedImages={failedImages}
          setFailedImages={setFailedImages}
        />

        {/* MAIN FEATURED */}

        <main className="min-w-0">
          <Link
            href={`/story/${activeArticle.slug}`}
            className="group block"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E8E5DE]">
              {activeArticle.cover_image_url &&
              !failedImages[activeArticle.id] ? (
                <img
                  src={activeArticle.cover_image_url}
                  alt={activeArticle.title}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  onError={() =>
                    setFailedImages(
                      (current) => ({
                        ...current,
                        [activeArticle.id]:
                          true,
                      })
                    )
                  }
                />
              ) : (
                <FeaturedFallback />
              )}
            </div>

            <div className="pt-4 text-center">
              {category?.name && (
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                  {category.name}
                </p>
              )}

              <h2 className="mx-auto mt-2 max-w-4xl text-3xl font-black leading-[0.98] tracking-[-0.055em] sm:text-4xl lg:text-[42px] xl:text-[48px]">
                {activeArticle.title}
              </h2>

              {activeArticle.subtitle && (
                <p className="mx-auto mt-3 max-w-2xl line-clamp-2 text-sm leading-6 text-black/60">
                  {activeArticle.subtitle}
                </p>
              )}

              <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.14em] text-black/45">
                Read Story →
              </p>
            </div>
          </Link>
        </main>

        {/* RIGHT STORY */}

        <SideStory
          article={sideArticles[1]}
          failedImages={failedImages}
          setFailedImages={setFailedImages}
        />
      </div>

      {/* ================================= */}
      {/* MOBILE */}
      {/* ================================= */}

      <div className="lg:hidden">
        <Link
          href={`/story/${activeArticle.slug}`}
          className="group block"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E8E5DE]">
            {activeArticle.cover_image_url &&
            !failedImages[activeArticle.id] ? (
              <img
                src={activeArticle.cover_image_url}
                alt={activeArticle.title}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                onError={() =>
                  setFailedImages(
                    (current) => ({
                      ...current,
                      [activeArticle.id]:
                        true,
                    })
                  )
                }
              />
            ) : (
              <FeaturedFallback />
            )}
          </div>

          <div className="pt-4">
            {category?.name && (
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                {category.name}
              </p>
            )}

            <h2 className="mt-2 text-3xl font-black leading-[0.98] tracking-[-0.055em] sm:text-4xl">
              {activeArticle.title}
            </h2>

            {activeArticle.subtitle && (
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-black/60">
                {activeArticle.subtitle}
              </p>
            )}

            <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.14em] text-black/45">
              Read Story →
            </p>
          </div>
        </Link>

        {/* MOBILE SIDE STORIES */}

        {sideArticles.length > 0 && (
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-black/10 pt-5">
            {sideArticles.map(
              (article) => (
                <MiniStory
                  key={article.id}
                  article={article}
                  failedImages={failedImages}
                  setFailedImages={
                    setFailedImages
                  }
                />
              )
            )}
          </div>
        )}
      </div>

      {/* ================================= */}
      {/* ROTATION INDICATOR */}
      {/* ================================= */}

      {items.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {items.map((article, index) => (
            <button
              key={article.id}
              type="button"
              aria-label={`Show featured story ${index + 1}`}
              aria-current={
                index === activeIndex
              }
              onClick={() =>
                setActiveIndex(index)
              }
              className={`h-1 transition-all duration-300 ${
                index === activeIndex
                  ? "w-8 bg-[#F22B2B]"
                  : "w-3 bg-black/20 hover:bg-black/45"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ================================= */
/* SIDE STORY */
/* ================================= */

function SideStory({
  article,
  failedImages,
  setFailedImages,
}: {
  article:
    | FeaturedArticle
    | undefined;
  failedImages: Record<string, boolean>;
  setFailedImages: React.Dispatch<
    React.SetStateAction<
      Record<string, boolean>
    >
  >;
}) {
  if (!article) {
    return (
      <div className="hidden lg:block" />
    );
  }

  const category = getRelation(
    article.categories
  );

  return (
    <Link
      href={`/story/${article.slug}`}
      className="group block"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8E5DE]">
        {article.cover_image_url &&
        !failedImages[article.id] ? (
          <img
            src={article.cover_image_url}
            alt={article.title}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            onError={() =>
              setFailedImages(
                (current) => ({
                  ...current,
                  [article.id]: true,
                })
              )
            }
          />
        ) : (
          <FeaturedFallback />
        )}
      </div>

      <div className="pt-3">
        {category?.name && (
          <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
            {category.name}
          </p>
        )}

        <h3 className="mt-1.5 line-clamp-3 text-xl font-black leading-[1.02] tracking-[-0.04em] transition-colors group-hover:text-[#F22B2B]">
          {article.title}
        </h3>
      </div>
    </Link>
  );
}

/* ================================= */
/* MINI MOBILE STORY */
/* ================================= */

function MiniStory({
  article,
  failedImages,
  setFailedImages,
}: {
  article: FeaturedArticle;
  failedImages: Record<string, boolean>;
  setFailedImages: React.Dispatch<
    React.SetStateAction<
      Record<string, boolean>
    >
  >;
}) {
  const category = getRelation(
    article.categories
  );

  return (
    <Link
      href={`/story/${article.slug}`}
      className="group block"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E5DE]">
        {article.cover_image_url &&
        !failedImages[article.id] ? (
          <img
            src={article.cover_image_url}
            alt={article.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
            onError={() =>
              setFailedImages(
                (current) => ({
                  ...current,
                  [article.id]: true,
                })
              )
            }
          />
        ) : (
          <FeaturedFallback />
        )}
      </div>

      {category?.name && (
        <p className="mt-2 text-[8px] font-black uppercase tracking-[0.14em] text-[#F22B2B]">
          {category.name}
        </p>
      )}

      <h3 className="mt-1 line-clamp-2 text-sm font-black leading-[1.08] tracking-[-0.025em] transition-colors group-hover:text-[#F22B2B]">
        {article.title}
      </h3>
    </Link>
  );
}

/* ================================= */
/* FEATURED FALLBACK */
/* ================================= */

function FeaturedFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#E8E5DE]">
      <span className="text-[9px] font-black uppercase tracking-[0.18em] text-black/25">
        The Next Angle
      </span>
    </div>
  );
}

/* ================================= */
/* RELATION HELPER */
/* ================================= */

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