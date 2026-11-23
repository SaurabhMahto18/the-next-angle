import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowUpRight, Clock3, BookOpen, Compass } from "lucide-react";

import Reveal from "@/app/Reveal";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Search News & Stories | The Next Angle India News",
  description:
    "Search The Next Angle for reporting, perspectives, analysis and updates across technology, business, geopolitics, culture, history and more.",
  keywords: [
    "The Next Angle search",
    "India news search",
    "latest news",
    "news stories",
    "news analysis",
    "The Next Angle",
  ],
  alternates: { canonical: "/search" },
  openGraph: {
    title: "Search News & Stories | The Next Angle India News",
    description:
      "Search stories, perspectives, analysis and updates from The Next Angle.",
    type: "website",
    url: "/search",
    siteName: "The Next Angle India News",
  },
  twitter: {
    card: "summary_large_image",
    title: "Search News & Stories | The Next Angle",
    description:
      "Search stories, perspectives, analysis and updates from The Next Angle.",
  },
  robots: { index: false, follow: true },
};

type SearchArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  published_at: string | null;
  reading_time: number | null;
  cover_image_url: string | null;
  is_featured: boolean | null;
  is_trending: boolean | null;
  is_daily: boolean | null;
  categories:
    | { name: string; slug: string }
    | { name: string; slug: string }[]
    | null;
  authors:
    | { name: string; slug: string }
    | { name: string; slug: string }[]
    | null;
};

type Relation<T> = T | T[] | null;

function getRelation<T>(relation: Relation<T>): T | null {
  if (!relation) return null;
  return Array.isArray(relation) ? relation[0] ?? null : relation;
}

async function searchArticles(query: string): Promise<SearchArticle[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  const supabase = await createClient();
  const searchPattern = `%${cleanQuery}%`;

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
      is_featured,
      is_trending,
      is_daily,
      categories ( name, slug ),
      authors ( name, slug )
    `)
    .eq("status", "published")
    .or(
      `title.ilike.${searchPattern},subtitle.ilike.${searchPattern},excerpt.ilike.${searchPattern}`,
    )
    .order("published_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Search error:", error);
    return [];
  }

  return (data ?? []) as SearchArticle[];
}

type Props = {
  searchParams: Promise<{ q?: string }>;
};

function formatDate(value: string | null) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function SearchResult({ article, index }: { article: SearchArticle; index: number }) {
  const category = getRelation(article.categories);
  const author = getRelation(article.authors);
  const date = formatDate(article.published_at);

  return (
    <Reveal delay={Math.min(index * 0.025, 0.15)}>
      <article className="group grid grid-cols-[112px_minmax(0,1fr)] gap-4 border-b border-black/15 py-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6 sm:py-6 lg:grid-cols-[190px_minmax(0,1fr)]">
        <Link
          href={`/story/${article.slug}`}
          aria-label={`Read ${article.title}`}
          className="relative block aspect-[4/3] overflow-hidden bg-[#E8E5DE]"
        >
          {article.cover_image_url ? (
            <Image
              src={article.cover_image_url}
              alt={article.title}
              fill
              unoptimized
              sizes="(max-width: 640px) 112px, (max-width: 1024px) 160px, 190px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[#171717] px-2 text-center text-[8px] font-bold uppercase tracking-[0.15em] text-white/55">
              The Next Angle
            </div>
          )}
        </Link>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-bold uppercase tracking-[0.13em] sm:text-[10px]">
            {category && (
              <Link
                href={`/category/${category.slug}`}
                className="text-[#D52B2B] hover:text-black"
              >
                {category.name}
              </Link>
            )}
            {article.is_featured && <span className="text-black/40">Featured</span>}
            {article.is_trending && <span className="text-black/40">Trending</span>}
            {article.is_daily && <span className="text-black/40">Daily Angle</span>}
          </div>

          <Link href={`/story/${article.slug}`} className="mt-2">
            <h2 className="line-clamp-2 text-[17px] font-bold leading-[1.16] tracking-[-0.025em] text-[#171717] transition-colors group-hover:text-[#D52B2B] sm:text-[20px] lg:text-[22px]">
              {article.title}
            </h2>
          </Link>

          {(article.subtitle || article.excerpt) && (
            <p className="mt-2 line-clamp-2 text-[11px] leading-[1.65] text-black/55 sm:text-[13px]">
              {article.subtitle || article.excerpt}
            </p>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-[9px] font-medium uppercase tracking-[0.08em] text-black/40 sm:text-[10px]">
            {author?.name && (
              <Link
                href={`/author/${author.slug}`}
                className="transition-colors hover:text-[#D52B2B]"
              >
                {author.name}
              </Link>
            )}
            {author?.name && date && <span>·</span>}
            {date && <span>{date}</span>}
            {article.reading_time && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 size={11} />
                  {article.reading_time} min read
                </span>
              </>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const articles = await searchArticles(query);

  return (
    <main className="min-h-screen bg-[#F7F6F0] text-[#171717]">
      <section className="border-b border-black/15">
        <div className="mx-auto max-w-[1240px] px-5 pb-8 pt-9 sm:px-8 sm:pb-10 sm:pt-11 lg:px-10">
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
            <span className="h-[2px] w-6 bg-[#D52B2B]" />
            The Next Angle / Search
          </div>

          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_0.55fr] lg:items-end">
            <div>
              <h1 className="max-w-3xl font-serif text-[38px] leading-[0.98] tracking-[-0.045em] sm:text-[48px] lg:text-[58px]">
                Search beyond
                <br className="hidden sm:block" /> the headlines.
              </h1>
              <p className="mt-3 max-w-xl text-[13px] leading-6 text-black/55 sm:text-sm">
                Find reporting, ideas and perspectives across the stories that matter.
              </p>
            </div>

            <form
              action="/search"
              method="GET"
              className="flex min-w-0 border-b-2 border-[#171717] bg-white"
            >
              <label htmlFor="search-page-input" className="sr-only">
                Search stories
              </label>
              <div className="flex min-w-0 flex-1 items-center gap-3 px-4">
                <Search size={17} className="shrink-0 text-black/40" />
                <input
                  id="search-page-input"
                  type="search"
                  name="q"
                  defaultValue={query}
                  placeholder="Search stories, topics or keywords"
                  autoComplete="off"
                  className="h-[52px] min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-black/35 sm:text-sm"
                />
              </div>
              <button
                type="submit"
                className="flex shrink-0 items-center gap-2 bg-[#171717] px-5 text-[9px] font-bold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#D52B2B] sm:px-7"
              >
                Search <ArrowUpRight size={14} />
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        {!query ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <div>
              <div className="border-b border-black pb-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  Start here
                </p>
                <h2 className="mt-1 font-serif text-[25px] tracking-[-0.025em] sm:text-[30px]">
                  What are you curious about?
                </h2>
              </div>
              <p className="mt-4 max-w-2xl text-[13px] leading-6 text-black/55">
                Search for a subject, person, event or idea. You can also explore the latest coverage and editorial sections.
              </p>
              <div className="mt-7 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                {[
                  ["Latest Stories", "/latest"],
                  ["Trending", "/trending"],
                  ["Daily Angle", "/daily-angle"],
                  ["All Categories", "/categories"],
                  ["Photo Stories", "/photo-stories"],
                  ["Visual Stories", "/visual-stories"],
                ].map(([label, href], index) => (
                  <Link
                    key={href}
                    href={href}
                    className="group flex items-center justify-between border-b border-black/15 py-4 text-[13px] font-semibold transition-colors hover:text-[#D52B2B]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-[9px] font-bold text-black/30">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {label}
                    </span>
                    <ArrowUpRight size={15} className="text-black/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#D52B2B]" />
                  </Link>
                ))}
              </div>
            </div>

            <aside className="border-t border-black/15 pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              <div className="flex items-center gap-2 text-[#D52B2B]">
                <Compass size={15} />
                <p className="text-[9px] font-bold uppercase tracking-[0.18em]">
                  Explore The Next Angle
                </p>
              </div>
              <h3 className="mt-3 font-serif text-[23px] leading-tight">
                Every story has another side.
              </h3>
              <p className="mt-3 text-[12px] leading-6 text-black/55">
                Go beyond the first impression with context, analysis and thoughtful reporting.
              </p>
              <Link
                href="/about"
                className="mt-5 inline-flex items-center gap-2 border-b border-[#D52B2B] pb-1 text-[9px] font-bold uppercase tracking-[0.14em] hover:text-[#D52B2B]"
              >
                About the publication <ArrowUpRight size={13} />
              </Link>
            </aside>
          </div>
        ) : (
          <>
            <div className="mb-2 flex flex-wrap items-end justify-between gap-3 border-b border-black pb-4">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  Search results
                </p>
                <h2 className="mt-2 break-words font-serif text-[26px] leading-tight tracking-[-0.025em] sm:text-[32px]">
                  “{query}”
                </h2>
              </div>
              <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-black/45">
                {articles.length} {articles.length === 1 ? "story" : "stories"} found
              </p>
            </div>

            {articles.length > 0 ? (
              <div className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div>
                  {articles.map((article, index) => (
                    <SearchResult key={article.id} article={article} index={index} />
                  ))}
                </div>

                <aside className="mt-8 h-fit border-t border-black/20 pt-5 lg:sticky lg:top-20 lg:mt-6 lg:border-l lg:border-t-0 lg:pl-6">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                    Keep exploring
                  </p>
                  <h3 className="mt-2 font-serif text-[23px] leading-tight">
                    More from The Next Angle
                  </h3>
                  <div className="mt-4 space-y-0">
                    {[
                      ["Latest Stories", "/latest"],
                      ["Trending Now", "/trending"],
                      ["Daily Angle", "/daily-angle"],
                      ["Browse Categories", "/categories"],
                    ].map(([label, href]) => (
                      <Link
                        key={href}
                        href={href}
                        className="group flex items-center justify-between border-t border-black/15 py-3 text-[12px] font-semibold hover:text-[#D52B2B]"
                      >
                        {label}
                        <ArrowUpRight size={14} className="text-black/35 group-hover:text-[#D52B2B]" />
                      </Link>
                    ))}
                  </div>
                  <div className="mt-6 bg-[#EDEAE0] p-4">
                    <BookOpen size={17} className="text-[#D52B2B]" />
                    <p className="mt-3 text-[12px] font-semibold">
                      The headline is only the beginning.
                    </p>
                    <p className="mt-2 text-[11px] leading-5 text-black/55">
                      Discover the context behind the news.
                    </p>
                  </div>
                </aside>
              </div>
            ) : (
              <div className="grid gap-6 py-12 sm:grid-cols-[150px_1fr] sm:py-16">
                <div className="flex h-[110px] items-center justify-center bg-[#171717] font-serif text-[54px] text-[#D52B2B] sm:h-[140px]">
                  0
                </div>
                <div className="max-w-xl">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                    No matching stories
                  </p>
                  <h2 className="mt-2 font-serif text-[27px] leading-tight sm:text-[34px]">
                    We couldn’t find a match for “{query}”.
                  </h2>
                  <p className="mt-3 text-[13px] leading-6 text-black/55">
                    Try a shorter keyword, a broader topic or a different spelling.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href="/latest" className="bg-[#171717] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#D52B2B]">
                      Browse latest stories
                    </Link>
                    <Link href="/categories" className="border border-black/25 px-5 py-3 text-[9px] font-bold uppercase tracking-[0.14em] hover:border-[#D52B2B] hover:text-[#D52B2B]">
                      Explore categories
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <section className="border-t border-white/10 bg-[#111111] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
              The Next Angle
            </p>
            <p className="mt-1 font-serif text-[20px]">
              See the story differently.
            </p>
          </div>
          <Link
            href="/latest"
            className="inline-flex w-fit items-center gap-2 border border-white/30 px-5 py-3 text-[9px] font-bold uppercase tracking-[0.14em] transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B]"
          >
            Explore latest stories <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
    </main>
  );
}
