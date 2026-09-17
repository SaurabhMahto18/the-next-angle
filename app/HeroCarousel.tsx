import Image from "next/image";
import Link from "next/link";
import HeroCarouselClient from "@/app/HeroCarouselClient";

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

export default function HeroCarousel({
  articles,
}: {
  articles: HeroArticle[];
}) {
  if (!articles || articles.length === 0) {
    return (
      <div className="border border-black/10 px-6 py-20 text-center">
        <p className="text-sm text-[#666666]">
          No published stories yet.
        </p>
      </div>
    );
  }

  const firstArticle = articles[0];

  const category = getRelation(firstArticle.categories);
  const author = getRelation(firstArticle.authors);

  return (
    <div className="group">
      <Link
        href={`/story/${firstArticle.slug}`}
        className="block"
      >
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
          <div className="relative aspect-[16/9] overflow-hidden bg-[#E8E5DE]">
            {firstArticle.cover_image_url ? (
              <Image
                src={firstArticle.cover_image_url}
                alt={firstArticle.title}
                fill
                priority
                quality={70}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                sizes="(max-width: 1024px) 100vw, 70vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="text-sm uppercase tracking-[0.15em] text-[#999999]">
                  The Next Angle
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            {category && (
              <div className="mb-5">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  {category.name}
                </span>
              </div>
            )}

            <h1 className="text-2xl font-bold leading-[1.05] tracking-tight transition-colors duration-300 group-hover:text-[#F22B2B] sm:text-3xl lg:text-4xl">
              {firstArticle.title}
            </h1>

            {firstArticle.subtitle && (
              <p className="mt-6 text-lg leading-relaxed text-[#666666] lg:text-xl">
                {firstArticle.subtitle}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-sm font-medium">
                {author?.name ?? "The Next Angle"}
              </span>

              <span className="text-[#999999]">·</span>

              <span className="text-xs text-[#666666]">
                {firstArticle.reading_time ?? 5} min read
              </span>
            </div>

            <div className="mt-8 border-t border-black/10 pt-5 text-xs font-semibold uppercase tracking-[0.15em]">
              Read Story →
            </div>
          </div>
        </div>
      </Link>

      {articles.length > 1 && (
        <HeroCarouselClient
          articles={articles}
          initialIndex={0}
        />
      )}
    </div>
  );
}