"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

function getRelation(relation) {
  if (!relation) {
    return null;
  }

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}

export default function HeroCarousel({ articles }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!articles || articles.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setActive((current) => (current + 1) % articles.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [articles]);

  useEffect(() => {
    if (articles && active >= articles.length) {
      setActive(0);
    }
  }, [active, articles]);

  if (!articles || articles.length === 0) {
    return (
      <div className="border border-black/10 px-6 py-20 text-center">
        <p className="text-sm text-[#666666]">
          No published stories yet.
        </p>
      </div>
    );
  }

  const article = articles[active];

  const category = getRelation(article.categories);
  const author = getRelation(article.authors);

  return (
    <div className="group">
      <Link
        href={`/story/${article.slug}`}
        className="block"
      >
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
          {/* IMAGE */}
          <div className="relative aspect-[16/9] overflow-hidden bg-[#E8E5DE]">
            {article.cover_image_url ? (
              <Image
                src={article.cover_image_url}
                alt={article.title}
                fill
                priority={active === 0}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                sizes="(max-width: 1024px) 100vw, 70vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="text-sm uppercase tracking-[0.15em] text-[#999999]">
                  the next angle.
                </span>
              </div>
            )}
          </div>

          {/* CONTENT */}
          <div className="flex flex-col justify-center">
            {category && (
              <div className="mb-5">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  {category.name}
                </span>
              </div>
            )}

            <h1 className="text-2xl font-bold leading-[1.05] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-3xl lg:text-4xl">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="mt-6 text-lg leading-relaxed text-[#666666] lg:text-xl">
                {article.subtitle}
              </p>
            )}

            {article.excerpt && (
              <p className="mt-5 text-sm leading-7 text-[#666666]">
                {article.excerpt}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-sm font-medium">
                {author?.name ?? "The Next Angle"}
              </span>

              <span className="text-[#999999]">
                ·
              </span>

              <span className="text-xs text-[#666666]">
                {article.reading_time ?? 5} min read
              </span>
            </div>

            <div className="mt-8 border-t border-black/10 pt-5 text-xs font-semibold uppercase tracking-[0.15em]">
              Read Story →
            </div>
          </div>
        </div>
      </Link>

      {/* CAROUSEL CONTROLS */}
      {articles.length > 1 && (
        <div className="mt-7 flex items-center justify-between border-t border-black/10 pt-4">
          <div className="flex items-center gap-2">
            {articles.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show featured story ${index + 1}`}
                aria-current={index === active}
                onClick={() => setActive(index)}
                className={`h-1.5 transition-all ${
                  index === active
                    ? "w-10 bg-[#F22B2B]"
                    : "w-4 bg-black/20 hover:bg-black/50"
                }`}
              />
            ))}
          </div>

          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#888888]">
            {String(active + 1).padStart(2, "0")} /{" "}
            {String(articles.length).padStart(2, "0")}
          </span>
        </div>
      )}
    </div>
  );
}