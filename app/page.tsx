import type { Metadata } from "next";
import Link from "next/link";

import FeaturedStories from "@/app/FeaturedStories";
import SafeImage from "@/app/SafeImage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "The Next Angle | See The Story Differently",

  description:
    "The Next Angle brings India news, stories, ideas, explainers and perspectives with a different angle. Go beyond the headline and see the story differently.",

  alternates: {
    canonical: "https://thenextangle.vercel.app",
  },

  openGraph: {
    type: "website",
    url: "https://thenextangle.vercel.app",
    siteName: "The Next Angle",
    title:
      "The Next Angle News | See The Story Differently",
    description:
      "India news, stories, ideas and explainers with a different angle. Go beyond the headline and see the story differently.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "The Next Angle",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title:
      "The Next Angle News | See The Story Differently",
    description:
      "The Next Angle India news, stories, ideas and explainers with a different angle.",
    images: ["/opengraph-image"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

type Relation = {
  name: string;
  slug: string;
};

type HomepageArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  published_at: string | null;
  reading_time: number | null;
  views: number | null;
  cover_image_url: string | null;
  is_featured: boolean | null;
  is_trending: boolean | null;
  is_daily: boolean | null;
  categories: Relation | Relation[] | null;
  authors: Relation | Relation[] | null;
};

/* ================================= */
/* FETCH HOMEPAGE ARTICLES */
/* ================================= */

async function getHomepageArticles() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      subtitle,
      published_at,
      reading_time,
      views,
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
    })
    .limit(60);

  if (error) {
    console.error(
      "Failed to fetch homepage articles:",
      error
    );

    return [];
  }

  return (data ?? []) as unknown as HomepageArticle[];
}

/* ================================= */
/* HOMEPAGE */
/* ================================= */

export default async function HomePage() {
  const articles = await getHomepageArticles();

  /*
   * Latest 6 published articles power
   * the automatic homepage featured carousel.
   */

  const featuredStories = articles.slice(0, 6);

  const featured = featuredStories[0];

  /* -------------------------------- */
  /* LATEST */
  /* -------------------------------- */

  const latestArticles = articles
    .filter(
      (article) =>
        article.id !== featured?.id
    )
    .slice(0, 9);

  /* -------------------------------- */
  /* TRENDING */
  /* -------------------------------- */

  const trendingArticles = articles
    .filter(
      (article) =>
        article.is_trending &&
        article.id !== featured?.id
    )
    .slice(0, 9);

  /* -------------------------------- */
  /* DAILY ANGLE */
  /* -------------------------------- */

  const dailyArticles = articles
    .filter(
      (article) =>
        article.is_daily &&
        article.id !== featured?.id
    )
    .slice(0, 9);

  /* -------------------------------- */
  /* MOST READ */
  /* -------------------------------- */

  const mostReadArticles = [...articles]
    .filter(
      (article) =>
        article.id !== featured?.id
    )
    .sort(
      (a, b) =>
        (b.views ?? 0) -
        (a.views ?? 0)
    )
    .slice(0, 4);

  /* -------------------------------- */
  /* CATEGORY SECTIONS */
  /* -------------------------------- */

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
      slugs: [
        "business-economy",
        "business",
        "economy",
      ],
      names: [
        "business & economy",
        "business",
        "economy",
      ],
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
          const category = getRelation(
            article.categories
          );

          if (!category) {
            return false;
          }

          const slug =
            category.slug?.toLowerCase();

          const name =
            category.name?.toLowerCase();

          return (
            section.slugs.includes(slug) ||
            section.names.includes(name)
          );
        })
        .slice(0, 9);

      return {
        ...section,
        articles: sectionArticles,
      };
    })
    .filter(
      (section) =>
        section.articles.length >= 9
    );

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]"
    >
      {/* ===================================== */}
      {/* HERO / FEATURED STORIES */}
      {/* ===================================== */}

      <section className="w-full border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          {/* HERO HEADER */}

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
              className="inline-flex w-fit items-center justify-center border border-black/20 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:px-5 sm:py-3 sm:text-[11px]"
            >
              View Latest →
            </Link>
          </div>

          {/* ================================= */}
          {/* AUTO SCROLL HORIZONTAL HERO */}
          {/* ================================= */}

          {featuredStories.length > 0 ? (
            <div className="pt-5 sm:pt-7">
              <FeaturedStories
                articles={featuredStories}
              />
            </div>
          ) : (
            <div className="border border-black/10 px-6 py-16 text-center">
              <p className="text-sm text-black/55">
                More stories are coming soon.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ===================================== */}
      {/* TRENDING */}
      {/* ===================================== */}

      {trendingArticles.length > 0 && (
        <section className="w-full border-b border-black/10 bg-white">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-14">
            <SectionHeader
              label="Trending Now"
              title="Stories gaining attention."
              href="/trending"
              linkText="View More →"
            />

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trendingArticles.map(
                (article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                  />
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================================== */}
      {/* LATEST */}
      {/* ===================================== */}

      <section className="w-full border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-14">
          <SectionHeader
            label="Latest News"
            title="What’s happening now."
            href="/latest"
            linkText="View More →"
          />

          {latestArticles.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map(
                (article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                  />
                )
              )}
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

      {/* ===================================== */}
      {/* CATEGORY SECTIONS */}
      {/* ===================================== */}

      {categorySections.map(
        (section, sectionIndex) => {
          const firstCategory = getRelation(
            section.articles[0]?.categories
          );

          return (
            <section
              key={section.title}
              className={`w-full border-b border-black/10 ${
                sectionIndex % 2 === 0
                  ? "bg-white"
                  : "bg-[#F7F5F0]"
              }`}
            >
              <div className="mx-auto w-full max-w-[1440px] px-4 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-14">
                <SectionHeader
                  label="Section"
                  title={section.title}
                  href={
                    firstCategory?.slug
                      ? `/category/${firstCategory.slug}`
                      : "/categories"
                  }
                  linkText="View More →"
                />

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {section.articles.map(
                    (article) => (
                      <NewsCard
                        key={article.id}
                        article={article}
                      />
                    )
                  )}
                </div>
              </div>
            </section>
          );
        }
      )}

      {/* ===================================== */}
      {/* MOST READ */}
      {/* ===================================== */}

      {mostReadArticles.length > 0 && (
        <section className="w-full border-b border-black/10 bg-white">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-14">
            <SectionHeader
              label="Most Read"
              title="What readers are following."
              href="/trending"
              linkText="View More →"
            />

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mostReadArticles.map(
                (article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                  />
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================================== */}
      {/* DAILY ANGLE */}
      {/* ===================================== */}

      {dailyArticles.length > 0 && (
        <section className="w-full border-b border-white/10 bg-[#0A0A0A] text-white">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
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

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dailyArticles.map(
                (article) => (
                  <DarkNewsCard
                    key={article.id}
                    article={article}
                  />
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================================== */}
      {/* EXPLORE CATEGORIES */}
      {/* ===================================== */}

      <section className="w-full border-b border-black/10 bg-[#F7F5F0]">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <SectionHeader
            label="Explore"
            title="Find your next angle."
            href="/categories"
            linkText="All Categories →"
          />

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
            ].map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="group flex min-h-[190px] flex-col justify-between border border-black/10 bg-white p-5 transition-all duration-300 hover:bg-[#0A0A0A] hover:text-white"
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

                  <div className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
                    Explore Stories
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================== */}
      {/* EDITORIAL STATEMENT */}
      {/* ===================================== */}

      <section className="w-full bg-[#F22B2B] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-11 sm:px-6 sm:py-13 lg:px-8 lg:py-15">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 sm:text-[11px]">
                Our editorial idea
              </p>

              <h2 className="mt-4 max-w-5xl text-4xl font-black leading-[0.98] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
                The headline is only the beginning.
              </h2>

              <p className="mt-5 max-w-2xl text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                We look beyond what happened to
                understand why it matters, what the
                evidence tells us and what could come next.
              </p>
            </div>

            <Link
              href="/about"
              className="inline-flex w-fit border border-white px-6 py-3 text-[10px] font-black uppercase tracking-[0.16em] transition-colors hover:bg-white hover:text-[#0A0A0A]"
            >
              About The Next Angle →
            </Link>
          </div>
        </div>
      </section>

      {/* ===================================== */}
      {/* WEBSITE JSON-LD */}
      {/* ===================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id":
              "https://thenextangle.vercel.app/#website",
            name: "The Next Angle",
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

      {/* ===================================== */}
      {/* ORGANIZATION JSON-LD */}
      {/* ===================================== */}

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

/* ================================= */
/* SECTION HEADER */
/* ================================= */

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
    <div className="flex flex-col gap-3 border-b border-black/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B] sm:text-[11px]">
          {label}
        </p>

        <h2 className="mt-1.5 text-2xl font-black tracking-[-0.04em] sm:text-3xl lg:text-4xl">
          {title}
        </h2>
      </div>

      <Link
        href={href}
        className="inline-flex w-fit items-center justify-center border border-black/20 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:px-5 sm:py-2.5 sm:text-[10px]"
      >
        {linkText}
      </Link>
    </div>
  );
}

/* ================================= */
/* NORMAL HORIZONTAL CARD */
/* ================================= */

function NewsCard({
  article,
}: {
  article: HomepageArticle;
}) {
  const category = getRelation(
    article.categories
  );

  const author = getRelation(
    article.authors
  );

  return (
    <article className="group border-t border-black/15 pt-2.5">
      <Link
        href={`/story/${article.slug}`}
        className="flex min-h-[92px] w-full gap-3 sm:min-h-[104px] sm:gap-3.5"
      >
        <div className="relative h-[92px] w-[36%] shrink-0 overflow-hidden bg-[#E8E5DE] sm:h-[104px] sm:w-[38%]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={55}
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.035]"
            sizes="(max-width: 640px) 36vw, (max-width: 1024px) 18vw, 12vw"
          />
        </div>

        <div className="min-w-0 flex-1 self-center">
          {category?.name && (
            <p className="mb-1 text-[8px] font-black uppercase tracking-[0.13em] text-[#F22B2B] sm:text-[9px]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-2 text-[14px] font-black leading-[1.15] tracking-[-0.02em] transition-colors group-hover:text-[#F22B2B] sm:text-[16px]">
            {article.title}
          </h3>

          {author?.name && (
            <p className="mt-1.5 text-[9px] font-medium text-black/50 sm:text-[10px]">
              By {author.name}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

/* ================================= */
/* DARK HORIZONTAL CARD */
/* ================================= */

function DarkNewsCard({
  article,
}: {
  article: HomepageArticle;
}) {
  const category = getRelation(
    article.categories
  );

  const author = getRelation(
    article.authors
  );

  return (
    <article className="group border-t border-white/15 pt-2.5">
      <Link
        href={`/story/${article.slug}`}
        className="flex min-h-[92px] w-full gap-3 sm:min-h-[104px] sm:gap-3.5"
      >
        <div className="relative h-[92px] w-[36%] shrink-0 overflow-hidden bg-white/10 sm:h-[104px] sm:w-[38%]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={55}
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.035]"
            sizes="(max-width: 640px) 36vw, (max-width: 1024px) 18vw, 12vw"
            dark
          />
        </div>

        <div className="min-w-0 flex-1 self-center">
          {category?.name && (
            <p className="mb-1 text-[8px] font-black uppercase tracking-[0.13em] text-[#F22B2B] sm:text-[9px]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-2 text-[14px] font-black leading-[1.15] tracking-[-0.02em] transition-colors group-hover:text-[#F22B2B] sm:text-[16px]">
            {article.title}
          </h3>

          {author?.name && (
            <p className="mt-1.5 text-[9px] font-medium text-white/50 sm:text-[10px]">
              By {author.name}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

/* ================================= */
/* SUPABASE RELATION HELPER */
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