import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import HeroCarousel from "@/app/HeroCarousel";
import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "The Next Angle - See the Story Differently",
  description:
    "Discover thoughtful stories, culture, technology, ideas and perspectives from the next angle.",
  alternates: {
    canonical: "https://thenextangle.vercel.app",
  },
  openGraph: {
    type: "website",
    url: "https://thenextangle.vercel.app",
    siteName: "the next angle.",
    title: "See the Story Differently | the next angle.",
    description:
      "Discover thoughtful stories, culture, technology, ideas and perspectives from the next angle.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "the next angle.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "See the Story Differently | the next angle.",
    description:
      "Discover thoughtful stories, culture, technology, ideas and perspectives from the next angle.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

type HomepageArticle = {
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
    | {
        name: string;
        slug: string;
      }
    | {
        name: string;
        slug: string;
      }[]
    | null;

  authors:
    | {
        name: string;
        slug: string;
      }
    | {
        name: string;
        slug: string;
      }[]
    | null;
};

type MostReadArticle = {
  id: string;
  title: string;
  slug: string;
  published_at: string | null;
  views: number | null;
  reading_time: number | null;
  cover_image_url: string | null;

  categories:
    | {
        name: string;
        slug: string;
      }
    | {
        name: string;
        slug: string;
      }[]
    | null;

  authors:
    | {
        name: string;
        slug: string;
      }
    | {
        name: string;
        slug: string;
      }[]
    | null;
};

/* =========================================================
   FETCH HOMEPAGE ARTICLES
========================================================= */

async function getHomepageArticles() {
  const supabase = await createClient();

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
      categories (
        name,
        slug
      ),
      authors (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .order("published_at", {
      ascending: false,
    });

  if (error) {
    console.error("Failed to fetch homepage articles:", error);
    return [];
  }

  return (data ?? []) as unknown as HomepageArticle[];
}

/* =========================================================
   FETCH MOST READ
========================================================= */

async function getMostReadArticles(limit = 4) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      published_at,
      views,
      reading_time,
      cover_image_url,
      categories (
        name,
        slug
      ),
      authors (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .order("views", {
      ascending: false,
    })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch most read articles:", error);
    return [];
  }

  return (data ?? []) as unknown as MostReadArticle[];
}

/* =========================================================
   HOMEPAGE
========================================================= */

export default async function HomePage() {
  const [articles, mostReadArticles] = await Promise.all([
    getHomepageArticles(),
    getMostReadArticles(4),
  ]);

  const featured =
    articles.find((article) => article.is_featured) ?? articles[0];

  const latestArticles = articles
    .filter((article) => article.id !== featured?.id)
    .slice(0, 4);

  const trendingArticles = articles
    .filter(
      (article) =>
        article.is_trending &&
        article.id !== featured?.id
    )
    .slice(0, 4);

  const dailyArticles = articles
    .filter(
      (article) =>
        article.is_daily &&
        article.id !== featured?.id
    )
    .slice(0, 4);

  /*
   * Category sections.
   *
   * We use both slug and name matching so the section still works
   * if your Supabase category naming is slightly different.
   */
  const sectionConfigs = [
    {
      title: "India",
      slugs: ["india"],
      names: ["india"],
    },
    {
      title: "World",
      slugs: ["world", "international"],
      names: ["world", "international"],
    },
    {
      title: "Business & Economy",
      slugs: ["business-economy", "business", "economy"],
      names: ["business & economy", "business", "economy"],
    },
    {
      title: "Technology & AI",
      slugs: [
        "ai-and-technology",
        "technology",
        "artificial-intelligence",
        "ai",
      ],
      names: [
        "ai & technology",
        "technology",
        "artificial intelligence",
        "ai",
      ],
    },
    {
      title: "Geopolitics",
      slugs: ["geopolitics"],
      names: ["geopolitics"],
    },
    {
      title: "Culture",
      slugs: ["culture"],
      names: ["culture"],
    },
    {
      title: "Science",
      slugs: ["science"],
      names: ["science"],
    },
  ];

  const categorySections = sectionConfigs
    .map((section) => {
      const sectionArticles = articles
        .filter((article) => {
          const category = getRelation(article.categories);

          if (!category) {
            return false;
          }

          const slug = category.slug?.toLowerCase();
          const name = category.name?.toLowerCase();

          return (
            section.slugs.includes(slug) ||
            section.names.includes(name)
          );
        })
        .slice(0, 4);

      return {
        ...section,
        articles: sectionArticles,
      };
    })
    .filter((section) => section.articles.length > 0)
    .slice(0, 5);

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]"
    >
      {/* =====================================================
          HERO / LEAD STORY
      ====================================================== */}

      <section className="w-full border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-12">
          <Reveal>
            <div className="flex flex-col gap-4 border-b border-black/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B] sm:text-[11px]">
                  The Next Angle
                </p>

                <h1 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl lg:text-4xl">
                  See the story differently.
                </h1>
              </div>

              <Link
                href="/latest"
                className="inline-flex w-fit items-center justify-center border border-black/20 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:px-5 sm:py-3 sm:text-[11px]"
              >
                View Latest →
              </Link>
            </div>
          </Reveal>

          {articles.length > 0 ? (
            <Reveal delay={0.15}>
              <div className="pt-7 sm:pt-9">
                <HeroCarousel
                  articles={articles
                    .filter(
                      (article) =>
                        article.is_featured ||
                        article.is_trending
                    )
                    .slice(0, 5)}
                />
              </div>
            </Reveal>
          ) : (
            <div className="border border-black/10 px-6 py-16 text-center">
              <p className="text-sm text-black/55">
                More stories are coming soon.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          TRENDING NOW
      ====================================================== */}

      {trendingArticles.length > 0 && (
        <section className="w-full border-b border-black/10 bg-white">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-14">
            <SectionHeader
              label="Trending Now"
              title="Stories gaining attention."
              href="/trending"
              linkText="View More →"
            />

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {trendingArticles.map((article, index) => (
                <Reveal
                  key={article.id}
                  delay={(index % 3) * 0.05}
                >
                  <NewsCard
                    article={article}
                    featured={index === 0}
                    badge="Trending"
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          LATEST NEWS
      ====================================================== */}

      <section className="w-full border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <SectionHeader
            label="Latest News"
            title="What’s happening now."
            href="/latest"
            linkText="View More →"
          />

          {latestArticles.length > 0 ? (
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {latestArticles.map((article, index) => (
                <Reveal
                  key={article.id}
                  delay={(index % 3) * 0.04}
                >
                  <NewsCard article={article} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="border border-black/10 px-6 py-12 text-center">
              <p className="text-sm text-black/55">
                More stories are coming soon.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          CATEGORY NEWS SECTIONS
      ====================================================== */}

      {categorySections.map((section, sectionIndex) => (
        <section
          key={section.title}
          className={`w-full border-b border-black/10 ${
            sectionIndex % 2 === 0
              ? "bg-white"
              : "bg-[#F7F5F0]"
          }`}
        >
          <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
            <SectionHeader
              label="Section"
              title={section.title}
              href={`/category/${
                section.articles[0]
                  ? getRelation(
                      section.articles[0].categories
                    )?.slug ?? ""
                  : ""
              }`}
              linkText="View More →"
            />

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {section.articles.map((article, index) => (
                <Reveal
                  key={article.id}
                  delay={(index % 3) * 0.04}
                >
                  <NewsCard article={article} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* =====================================================
          MOST READ
      ====================================================== */}

      {mostReadArticles.length > 0 && (
        <section className="w-full border-b border-black/10 bg-white">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
            <SectionHeader
              label="Most Read"
              title="What readers are following."
              href="/trending"
              linkText="View More →"
            />

            <div className="mt-7 border-y border-black/10">
              {mostReadArticles.map((article, index) => {
                const category = getRelation(
                  article.categories
                );

                const author = getRelation(
                  article.authors
                );

                return (
                  <Reveal
                    key={article.id}
                    delay={index * 0.04}
                  >
                    <Link
                      href={`/story/${article.slug}`}
                      className="group grid min-h-[120px] grid-cols-[42px_minmax(0,1fr)] gap-4 border-b border-black/10 py-5 last:border-b-0 sm:grid-cols-[54px_minmax(0,1fr)_180px] sm:gap-5 sm:py-6 lg:grid-cols-[60px_minmax(0,1fr)_220px]"
                    >
                      {/* NUMBER */}

                      <span className="pt-1 text-3xl font-black leading-none tracking-[-0.07em] text-black/10 transition-colors group-hover:text-[#F22B2B]/40 sm:text-4xl">
                        {String(index + 1).padStart(
                          2,
                          "0"
                        )}
                      </span>

                      {/* CONTENT */}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[9px] font-black uppercase tracking-[0.14em]">
                          <span className="text-[#F22B2B]">
                            {category?.name ?? "Story"}
                          </span>

                          {article.views !== null && (
                            <>
                              <span className="text-black/20">
                                •
                              </span>

                              <span className="text-black/35">
                                {article.views.toLocaleString(
                                  "en-IN"
                                )}{" "}
                                views
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-2 line-clamp-2 text-lg font-black leading-[1.18] tracking-[-0.025em] transition-colors group-hover:text-[#F22B2B] sm:text-xl lg:text-2xl">
                          {article.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-black/40">
                          {author?.name && (
                            <>
                              <span className="font-semibold text-black/65">
                                {author.name}
                              </span>

                              <span>•</span>
                            </>
                          )}

                          <ArticleTime
                            publishedAt={
                              article.published_at
                            }
                            showExact={false}
                          />

                          {article.reading_time && (
                            <>
                              <span>•</span>

                              <span>
                                {article.reading_time} min
                                read
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* THUMBNAIL */}

                      <div className="relative hidden aspect-[16/9] overflow-hidden bg-[#E8E5DE] sm:block">
                        {article.cover_image_url ? (
                          <Image
                            src={
                              article.cover_image_url
                            }
                            alt={article.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            sizes="220px"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <span className="px-2 text-center text-[8px] font-bold uppercase tracking-[0.14em] text-black/30">
                              the next angle.
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          DAILY ANGLE
      ====================================================== */}

      {dailyArticles.length > 0 && (
        <section className="w-full border-b border-black/10 bg-[#0A0A0A] text-white">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-11 sm:px-6 sm:py-13 lg:px-8 lg:py-16">
            <Reveal>
              <div className="flex flex-col gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B] sm:text-[11px]">
                    The Daily Angle
                  </p>

                  <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                    One story. A little more context.
                  </h2>
                </div>

                <Link
                  href="/daily-angle"
                  className="inline-flex w-fit items-center justify-center border border-white/30 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0A] sm:px-5 sm:py-3 sm:text-[11px]"
                >
                  View More →
                </Link>
              </div>
            </Reveal>

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {dailyArticles.map((article, index) => (
                <Reveal
                  key={article.id}
                  delay={(index % 3) * 0.05}
                >
                  <DarkNewsCard article={article} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          EXPLORE CATEGORIES
      ====================================================== */}

      <section className="w-full border-b border-black/10 bg-[#F7F5F0]">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <SectionHeader
            label="Explore"
            title="Find your next angle."
            href="/categories"
            linkText="All Categories →"
          />

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: "AI & Technology",
                slug: "ai-and-technology",
                description:
                  "The ideas, systems and technologies shaping what comes next.",
                number: "01",
              },
              {
                name: "Business & Economy",
                slug: "business-economy",
                description:
                  "Markets, companies, money and the forces changing the economy.",
                number: "02",
              },
              {
                name: "Geopolitics",
                slug: "geopolitics",
                description:
                  "Power, diplomacy and the events reshaping the world.",
                number: "03",
              },
              {
                name: "Culture",
                slug: "culture",
                description:
                  "People, heritage, identity and the culture around us.",
                number: "04",
              },
            ].map((category, index) => (
              <Reveal
                key={category.slug}
                delay={index * 0.05}
              >
                <Link
                  href={`/category/${category.slug}`}
                  className="group flex min-h-[210px] flex-col justify-between border border-black/10 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:p-6"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-4xl font-black leading-none tracking-[-0.07em] text-black/10 transition-colors group-hover:text-white/20">
                      {category.number}
                    </span>

                    <span className="text-lg text-black/30 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#F22B2B]">
                      →
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black tracking-[-0.025em]">
                      {category.name}
                    </h3>

                    <p className="mt-3 text-sm leading-5 text-black/55 transition-colors group-hover:text-white/55">
                      {category.description}
                    </p>

                    <div className="mt-5 text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
                      Explore Stories
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          EDITORIAL BRAND STATEMENT
      ====================================================== */}

      <section className="w-full bg-[#F22B2B] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 sm:text-[11px]">
                  Our editorial idea
                </p>

                <h2 className="mt-4 max-w-5xl text-4xl font-black leading-[0.98] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
                  The headline is only the beginning.
                </h2>

                <p className="mt-5 max-w-2xl text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                  We look beyond what happened to understand
                  why it matters, what the evidence tells us and
                  what could come next.
                </p>
              </div>

              <Link
                href="/about"
                className="inline-flex w-fit border border-white px-6 py-3 text-[10px] font-black uppercase tracking-[0.16em] transition-colors hover:bg-white hover:text-[#0A0A0A]"
              >
                About The Next Angle →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          SEO / STRUCTURED DATA
      ====================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id":
              "https://thenextangle.vercel.app/#website",
            name: "the next angle.",
            url: "https://thenextangle.vercel.app",
            description:
              "See the story differently.",
            inLanguage: "en-IN",
            publisher: {
              "@type": "Organization",
              name: "The Next Angle",
              url: "https://thenextangle.vercel.app",
            },
          }),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id":
              "https://thenextangle.vercel.app/#organization",
            name: "The Next Angle",
            url: "https://thenextangle.vercel.app",
            description:
              "The Next Angle is an independent digital news and editorial platform focused on stories, context, ideas and perspectives.",
          }),
        }}
      />
    </main>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  label,
  title,
  href,
  linkText,
}: {
  label: string;
  title: string;
  href: string;
  linkText: string;
}) {
  return (
    <Reveal>
      <div className="flex flex-col gap-4 border-b border-black/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B] sm:text-[11px]">
            {label}
          </p>

          <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl lg:text-4xl">
            {title}
          </h2>
        </div>

        <Link
          href={href}
          className="inline-flex w-fit items-center justify-center border border-black/20 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:px-5 sm:py-3 sm:text-[11px]"
        >
          {linkText}
        </Link>
      </div>
    </Reveal>
  );
}

/* =========================================================
   NEWS CARD
   Reference style:
   IMAGE LEFT → CONTENT RIGHT
========================================================= */

function NewsCard({
  article,
  featured = false,
  badge,
}: {
  article: HomepageArticle;
  featured?: boolean;
  badge?: string;
}) {
  const category = getRelation(article.categories);
  const author = getRelation(article.authors);

  return (
    <article
      className={`group flex h-full min-h-[176px] flex-row border-t border-black/15 pt-4 ${
        featured ? "lg:min-h-[190px]" : ""
      }`}
    >
      {/* IMAGE */}

      <Link
        href={`/story/${article.slug}`}
        className="relative block h-[148px] w-[39%] shrink-0 overflow-hidden bg-[#E8E5DE] sm:h-[170px] sm:w-[40%] lg:h-[174px]"
      >
        {article.cover_image_url ? (
          <Image
            src={article.cover_image_url}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 40vw, (max-width: 1024px) 40vw, 220px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#E8E5DE] px-2 text-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-black/30">
              the next angle.
            </span>
          </div>
        )}
      </Link>

      {/* CONTENT */}

      <div className="flex min-w-0 flex-1 flex-col pl-4 sm:pl-5">
        <div className="flex min-h-[18px] flex-wrap items-center gap-x-2 gap-y-1">
          {category?.name && (
            <Link
              href={`/category/${category.slug}`}
              className="text-[10px] font-black uppercase tracking-[0.12em] text-[#F22B2B] transition-opacity hover:opacity-70 sm:text-[11px]"
            >
              {category.name}
            </Link>
          )}

          {badge && (
            <>
              <span className="text-black/25">
                •
              </span>

              <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-black/40">
                {badge}
              </span>
            </>
          )}

          {article.is_daily && !badge && (
            <>
              <span className="text-black/25">
                •
              </span>

              <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-black/40">
                Daily Angle
              </span>
            </>
          )}
        </div>

        <Link
          href={`/story/${article.slug}`}
          className="block"
        >
          <h3
            className={`mt-2 line-clamp-3 font-black leading-[1.13] tracking-[-0.025em] transition-colors group-hover:text-[#F22B2B] ${
              featured
                ? "text-[19px] sm:text-[21px]"
                : "text-[18px] sm:text-[20px]"
            }`}
          >
            {article.title}
          </h3>
        </Link>

        {article.subtitle && (
          <p className="mt-2 line-clamp-2 text-[12px] leading-[1.45] text-black/55 sm:text-[13px]">
            {article.subtitle}
          </p>
        )}

        {/* BOTTOM META */}

        <div className="mt-auto pt-3">
          <div className="border-t border-black/10 pt-2.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[9px] text-black/45 sm:text-[10px]">
              {author?.name && (
                <>
                  <Link
                    href={`/author/${author.slug}`}
                    className="max-w-[110px] truncate font-semibold text-black/70 transition-colors hover:text-[#F22B2B]"
                  >
                    {author.name}
                  </Link>

                  <span>•</span>
                </>
              )}

              <ArticleTime
                publishedAt={article.published_at}
                showExact={false}
              />

              {article.reading_time && (
                <>
                  <span>•</span>

                  <span>
                    {article.reading_time} min
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* =========================================================
   DARK NEWS CARD
========================================================= */

function DarkNewsCard({
  article,
}: {
  article: HomepageArticle;
}) {
  const category = getRelation(article.categories);

  return (
    <article className="group flex h-full min-h-[176px] flex-row border-t border-white/15 pt-4">
      {/* IMAGE */}

      <Link
        href={`/story/${article.slug}`}
        className="relative block h-[148px] w-[39%] shrink-0 overflow-hidden bg-white/10 sm:h-[170px] sm:w-[40%]"
      >
        {article.cover_image_url ? (
          <Image
            src={article.cover_image_url}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 40vw, (max-width: 1024px) 40vw, 220px"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-white/10 px-2 text-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-white/30">
              the next angle.
            </span>
          </div>
        )}
      </Link>

      {/* CONTENT */}

      <div className="flex min-w-0 flex-1 flex-col pl-4 sm:pl-5">
        <p className="min-h-[18px] text-[10px] font-black uppercase tracking-[0.12em] text-[#F22B2B]">
          {category?.name ?? "The Daily Angle"}
        </p>

        <Link
          href={`/story/${article.slug}`}
          className="block"
        >
          <h3 className="mt-2 line-clamp-3 text-[18px] font-black leading-[1.13] tracking-[-0.025em] transition-colors group-hover:text-[#F22B2B] sm:text-[20px]">
            {article.title}
          </h3>
        </Link>

        {article.subtitle && (
          <p className="mt-2 line-clamp-2 text-[12px] leading-[1.45] text-white/50 sm:text-[13px]">
            {article.subtitle}
          </p>
        )}

        <div className="mt-auto pt-3">
          <div className="border-t border-white/10 pt-2.5 text-[9px] text-white/40 sm:text-[10px]">
            <ArticleTime
              publishedAt={article.published_at}
              showExact={false}
            />

            {article.reading_time && (
              <>
                <span className="mx-2">
                  •
                </span>

                <span>
                  {article.reading_time} min
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/* =========================================================
   SUPABASE RELATION HELPER
========================================================= */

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