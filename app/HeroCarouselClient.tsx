"use client";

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

export default function HeroCarouselClient({
  articles,
  initialIndex = 0,
}: {
  articles: HeroArticle[];
  initialIndex?: number;
}) {
  const [active, setActive] = useState(initialIndex);

  useEffect(() => {
    if (articles.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActive((current) =>
        current + 1 >= articles.length ? 0 : current + 1
      );
    }, 6000);

    return () => {
      window.clearInterval(timer);
    };
  }, [articles.length]);

  if (articles.length <= 1) {
    return null;
  }

  return (
    <div className="mt-7 flex items-center justify-between border-t border-black/10 pt-4">
      <div className="flex items-center gap-2">
        {articles.map((article, index) => (
          <Link
            key={article.id}
            href={`/story/${article.slug}`}
            aria-label={`Show featured story ${index + 1}`}
            aria-current={index === active ? "true" : undefined}
            onClick={(event) => {
              event.preventDefault();
              setActive(index);
            }}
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
  );
}