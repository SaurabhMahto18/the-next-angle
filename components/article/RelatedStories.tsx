import Link from "next/link";
import Image from "next/image";

interface RelatedArticle {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  cover_image?: string | null;
  category?: string | null;
}

interface RelatedStoriesProps {
  articles: RelatedArticle[];
}

export default function RelatedStories({
  articles,
}: RelatedStoriesProps) {
  if (!articles || articles.length === 0) {
    return null;
  }

  return (
    <aside className="lg:sticky lg:top-28">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
          Keep Reading
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0A0A0A]">
          Related Stories
        </h2>
      </div>

      <div className="space-y-5">
        {articles.slice(0, 3).map((article) => (
          <Link
            key={article.id}
            href={`/story/${article.slug}`}
            className="group block border-b border-black/10 pb-5"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
              {article.cover_image ? (
                <Image
                  src={article.cover_image}
                  alt={article.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 320px"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#888888]">
                  The Next Angle
                </div>
              )}
            </div>

            {article.category && (
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F22B2B]">
                {article.category}
              </p>
            )}

            <h3 className="mt-2 text-lg font-semibold leading-snug text-[#0A0A0A] transition-colors group-hover:text-[#F22B2B]">
              {article.title}
            </h3>

            {article.excerpt && (
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#666666]">
                {article.excerpt}
              </p>
            )}

            <span className="mt-3 inline-block text-xs font-semibold uppercase tracking-wider text-[#0A0A0A]">
              Read story →
            </span>
          </Link>
        ))}
      </div>
    </aside>
  );
}