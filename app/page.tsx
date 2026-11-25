
import type { Metadata } from "next";
import Link from "next/link";
import { Home, Compass, Clock3, TrendingUp, Newspaper, UserRound } from "lucide-react";

import SafeImage from "@/app/SafeImage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "The Next Angle | See The Story Differently",
  description:
    "The Next Angle brings India news, global stories, ideas, explainers and perspectives with a different angle. Go beyond the headline and see the story differently.",
  alternates: {
    canonical: "https://thenextangle.vercel.app",
  },
  openGraph: {
    type: "website",
    url: "https://thenextangle.vercel.app",
    siteName: "The Next Angle",
    title: "The Next Angle | See The Story Differently",
    description:
      "India news, global stories, ideas and explainers with a different angle.",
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
    title: "The Next Angle | See The Story Differently",
    description:
      "India news, global stories, ideas and explainers with a different angle.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

/* =========================================================
   TYPES
========================================================= */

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

  is_photo_story: boolean | null;
  is_visual_story: boolean | null;

  categories: Relation | Relation[] | null;
  authors: Relation | Relation[] | null;
};

type CategoryInfo = {
  name: string;
  slug: string;
};

/* =========================================================
   CATEGORY ORDER

   These categories appear first when available.
   Other categories are automatically added after them.
========================================================= */

const preferredCategoryOrder = [
  "india",
  "world",
  "business-economy",
  "ai-and-technology",
  "geopolitics",
  "culture",
  "entertainment",
  "science",
  "education",
  "health-and-wellness",
  "startups",
  "explainer",
  "environment",
  "history",
  "society",
  "lifestyle",
  "travel",
];

/* =========================================================
   FETCH ARTICLES
========================================================= */

async function getHomepageArticles(): Promise<HomepageArticle[]> {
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
      is_photo_story,
      is_visual_story,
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
      nullsFirst: false,
    })
    .limit(300);

  if (error) {
    console.error("Failed to fetch homepage articles:", error);
    return [];
  }

  return (data ?? []) as unknown as HomepageArticle[];
}

/* =========================================================
   HOMEPAGE
========================================================= */

export default async function HomePage() {
  const articles = await getHomepageArticles();

  /* -------------------------------------------------------
     GLOBAL DEDUPLICATION

     An article can appear only once on the homepage.
  ------------------------------------------------------- */

  const usedArticleIds = new Set<string>();

  function claimArticles(
    candidates: HomepageArticle[],
    limit: number
  ): HomepageArticle[] {
    const selected: HomepageArticle[] = [];

    for (const article of candidates) {
      if (selected.length >= limit) break;

      if (usedArticleIds.has(article.id)) continue;

      usedArticleIds.add(article.id);
      selected.push(article);
    }

    return selected;
  }

  /* -------------------------------------------------------
     CONTENT TYPE SEPARATION
  ------------------------------------------------------- */

  const photoCandidates = articles.filter(
    (article) => article.is_photo_story === true
  );

  const visualCandidates = articles.filter(
    (article) =>
      article.is_visual_story === true &&
      article.is_photo_story !== true
  );

  const normalArticles = articles.filter(
    (article) =>
      article.is_photo_story !== true &&
      article.is_visual_story !== true
  );

  /* -------------------------------------------------------
     1. FEATURED STORIES
  ------------------------------------------------------- */

  const featuredCandidates = [
    ...normalArticles.filter(
      (article) => article.is_featured === true
    ),
    ...normalArticles.filter(
      (article) => article.is_featured !== true
    ),
  ];

  const featuredStories = claimArticles(featuredCandidates, 5);

  /* -------------------------------------------------------
     2. TRENDING
  ------------------------------------------------------- */

  const trendingArticles = claimArticles(
    normalArticles.filter(
      (article) => article.is_trending === true
    ),
    4
  );

  /* -------------------------------------------------------
     3. LATEST
  ------------------------------------------------------- */

  const latestArticles = claimArticles(normalArticles, 6);

  /* -------------------------------------------------------
     4. AUTOMATIC CATEGORY DISCOVERY

     Categories are collected from published articles.
     No fixed seven-category limitation.
  ------------------------------------------------------- */

  const categoryMap = new Map<string, CategoryInfo>();

  for (const article of normalArticles) {
    const relations = getCategoryRelations(article.categories);

    for (const category of relations) {
      if (!category?.slug || !category?.name) continue;

      const slug = category.slug.toLowerCase();

      if (!categoryMap.has(slug)) {
        categoryMap.set(slug, {
          name: category.name,
          slug,
        });
      }
    }
  }

  const allCategories = Array.from(categoryMap.values()).sort(
    (a, b) => {
      const aIndex = preferredCategoryOrder.indexOf(a.slug);
      const bIndex = preferredCategoryOrder.indexOf(b.slug);

      const aPriority =
        aIndex === -1 ? Number.MAX_SAFE_INTEGER : aIndex;

      const bPriority =
        bIndex === -1 ? Number.MAX_SAFE_INTEGER : bIndex;

      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }

      return a.name.localeCompare(b.name);
    }
  );

  /* -------------------------------------------------------
     5. CATEGORY EDITORIAL SECTIONS

     Each category:
     1 large lead story
     4 visual cards
     Up to 3 more stories in the side panel
  ------------------------------------------------------- */

  const categorySections = allCategories
    .map((category) => {
      const candidates = normalArticles.filter((article) => {
        const relations = getCategoryRelations(article.categories);

        return relations.some(
          (item) => item.slug?.toLowerCase() === category.slug
        );
      });

      const categoryArticles = claimArticles(candidates, 8);

      return {
        ...category,
        articles: categoryArticles,
      };
    })
    .filter((section) => section.articles.length > 0);

  /* -------------------------------------------------------
     6. DAILY ANGLE
  ------------------------------------------------------- */

  const dailyArticles = claimArticles(
    normalArticles.filter(
      (article) => article.is_daily === true
    ),
    3
  );

  /* -------------------------------------------------------
     7. MOST READ
  ------------------------------------------------------- */

  const mostReadArticles = claimArticles(
    [...normalArticles].sort(
      (a, b) => (b.views ?? 0) - (a.views ?? 0)
    ),
    4
  );

  /* -------------------------------------------------------
     8. PHOTO STORIES
  ------------------------------------------------------- */

  const photoStories = claimArticles(photoCandidates, 4);

  /* -------------------------------------------------------
     9. VISUAL STORIES
  ------------------------------------------------------- */

  const visualStories = claimArticles(visualCandidates, 4);

  // Themed homepage modules. Sections render even when their article pool is empty.
  const dealsArticles = articles
    .filter((article) => {
      const categorySlugs = getCategoryRelations(article.categories).map((item) =>
        item.slug.toLowerCase()
      );
      return (
        categorySlugs.some((slug) =>
          ["business-economy", "business", "technology", "startups"].includes(slug)
        ) || /deal|offer|price|rate|market|economy/i.test(article.title)
      );
    })
    .slice(0, 5);

  const mostReadModuleArticles = [...articles]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 4);

  function getThemedArticles(slugs: string[], keywords: RegExp) {
    return articles
      .filter((article) => {
        const categorySlugs = getCategoryRelations(article.categories).map((item) =>
          item.slug.toLowerCase()
        );
        return categorySlugs.some((slug) => slugs.includes(slug)) ||
          keywords.test(article.title);
      })
      .slice(0, 3);
  }

  const educationArticles = getThemedArticles(
    ["education", "career-jobs", "careers"],
    /education|career|exam|school|college|university|upsc|neet/i
  );
  const movieArticles = getThemedArticles(
    ["entertainment", "movies", "movie-reviews", "film"],
    /movie|film|trailer|review|box office|cinema/i
  );

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#F7F5F0] pb-24 font-sans text-[#202020] antialiased xl:pb-0"
    >
      {/* ===================================================
          TOP STORIES — replaces the old hero completely
      =================================================== */}

      {featuredStories.length > 0 ? (
        <TopStoriesSection articles={featuredStories.slice(0, 5)} />
      ) : (
        <section className="border-b border-black/10 bg-[#F5F6F8]">
          <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6 lg:px-8">
            <EmptyState />
          </div>
        </section>
      )}

      {/* ===================================================
          TRENDING STORIES
      =================================================== */}

      {trendingArticles.length > 0 && (
        <section className="border-b border-black/10 bg-[#F5F6F8]">
          <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">

            <SectionHeading
              eyebrow="What People Are Reading"
              title="Trending Stories"
              href="/trending"
              linkText="More Trending"
            />

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {trendingArticles.map((article) => (
                <EditorialCard
                  key={article.id}
                  article={article}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================
          LATEST STORIES
      =================================================== */}

      {latestArticles.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">

            <SectionHeading
              eyebrow="Newsroom"
              title="The Latest"
              href="/latest"
              linkText="View All Latest"
            />

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((article) => (
                <EditorialCard
                  key={article.id}
                  article={article}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================
          ALL CATEGORY SECTIONS

          Each category appears as the visitor scrolls.
      =================================================== */}

      {categorySections.map((section, index) => (
        <CategoryEditorialSection
          key={section.slug}
          category={section}
          index={index}
        />
      ))}

      {/* ===================================================
          DAILY ANGLE
      =================================================== */}

      {dailyArticles.length > 0 && (
        <section className="border-b border-black/10 bg-[#171717] text-white">
          <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">

            <SectionHeading
              eyebrow="The Daily Angle"
              title="Beyond the Headlines"
              href="/daily-angle"
              linkText="Explore Analysis"
              inverse
            />

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dailyArticles.map((article) => (
                <EditorialCard
                  key={article.id}
                  article={article}
                  dark
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================
          PHOTO STORIES
      =================================================== */}

      {photoStories.length > 0 && (
        <section className="border-b border-black/10 bg-[#F5F6F8]">
          <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">

            <SectionHeading
              eyebrow="Photo Journalism"
              title="Stories Through Images"
              href="/photo-stories"
              linkText="More Photo Stories"
            />

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {photoStories.map((article) => (
                <VisualStoryCard
                  key={article.id}
                  article={article}
                  type="photo"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================
          VISUAL STORIES
      =================================================== */}

      {visualStories.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">

            <SectionHeading
              eyebrow="Visual Journalism"
              title="See It Differently"
              href="/visual-stories"
              linkText="More Visual Stories"
            />

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visualStories.map((article) => (
                <VisualStoryCard
                  key={article.id}
                  article={article}
                  type="visual"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================
          DEALS OF THE DAY — horizontal editorial rail
      =================================================== */}
      <DealsOfTheDaySection articles={dealsArticles} />

      {/* ===================================================
          MOST READ — two-column newsroom list
      =================================================== */}
      <MostReadModule articles={mostReadModuleArticles} />

      {/* ===================================================
          FEATURED DESKS — always visible, even with no stories
      =================================================== */}
      <FeaturedDeskModules
        educationArticles={educationArticles}
        movieArticles={movieArticles}
      />

      {/* ===================================================
          WEBSITE STRUCTURED DATA
      =================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": "https://thenextangle.vercel.app/#website",
            name: "The Next Angle",
            url: "https://thenextangle.vercel.app",
            description: "See the story differently.",
            inLanguage: "en-IN",
            publisher: {
              "@id":
                "https://thenextangle.vercel.app/#organization",
            },
          }),
        }}
      />

      {/* ===================================================
          ORGANIZATION STRUCTURED DATA
      =================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsMediaOrganization",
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
   HOMEPAGE EDITORIAL MODULES
========================================================= */

function ModuleEmptyState({ label }: { label: string }) {
  return (
    <div className="flex min-h-[150px] items-center justify-center border border-dashed border-black/15 bg-white px-5 text-center">
      <div>
        <p className="font-serif text-lg font-bold text-[#292929]">{label}</p>
        <p className="mt-1 text-xs text-[#777]">Stories will appear here when published.</p>
      </div>
    </div>
  );
}

function DealsOfTheDaySection({ articles }: { articles: HomepageArticle[] }) {
  return (
    <section className="border-b border-black/10 bg-[#F3F4F6]">
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <SectionHeading eyebrow="Handpicked updates" title="Deals Of The Day" href="/deals" linkText="More Deals" />
        {articles.length ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {articles.map((article) => (
              <Link key={article.id} href={`/story/${article.slug}`} className="group min-w-0">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#E5E5E5]">
                  <SafeImage src={article.cover_image_url} alt={article.title} fill quality={80} className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 640px) 50vw, 240px" />
                </div>
                <h3 className="mt-2 line-clamp-3 font-serif text-[14px] font-bold leading-[1.3] text-[#171717] group-hover:text-[#C52B32] sm:text-[15px]">{article.title}</h3>
              </Link>
            ))}
          </div>
        ) : <div className="mt-4"><ModuleEmptyState label="Deals desk is ready" /></div>}
      </div>
    </section>
  );
}

function MostReadModule({ articles }: { articles: HomepageArticle[] }) {
  return (
    <section className="border-b border-black/10 bg-white">
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <SectionHeading eyebrow="Reader favourites" title="Most Read" href="/trending" linkText="Trending Now" />
        {articles.length ? (
          <div className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {articles.map((article, index) => (
              <Link key={article.id} href={`/story/${article.slug}`} className="group flex min-w-0 gap-3 border-b border-black/10 py-3 first:pt-0">
                <span className="w-7 shrink-0 font-sans text-2xl font-black text-black/20">{String(index + 1).padStart(2, "0")}</span>
                <div className="relative h-[82px] w-[92px] shrink-0 overflow-hidden bg-[#E5E5E5]">
                  <SafeImage src={article.cover_image_url} alt={article.title} fill quality={75} className="object-cover" sizes="92px" />
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#C52B32]">{getRelation(article.categories)?.name ?? "Latest"}</p>
                  <h3 className="mt-1 line-clamp-2 font-serif text-[15px] font-bold leading-[1.25] text-[#171717] group-hover:text-[#C52B32]">{article.title}</h3>
                  {article.subtitle && <p className="mt-1 line-clamp-2 text-[11px] leading-[1.4] text-[#707070]">{article.subtitle}</p>}
                </div>
              </Link>
            ))}
          </div>
        ) : <div className="mt-4"><ModuleEmptyState label="Most Read" /></div>}
      </div>
    </section>
  );
}

function FeaturedDeskCard({
  title,
  href,
  articles,
}: {
  title: string;
  href: string;
  articles: HomepageArticle[];
}) {
  const [lead, ...rest] = articles;
  return (
    <section className="min-w-0 border border-[#E0E2E6] bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.035)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#E0E2E6] pb-3">
        <h2 className="font-serif text-[20px] font-bold text-[#171717] sm:text-[22px]">{title}</h2>
        <Link href={href} className="shrink-0 text-[9px] font-extrabold uppercase tracking-wide text-[#626A75] hover:text-[#C52B32]">More {title} ›</Link>
      </div>
      {lead ? (
        <>
          <Link href={`/story/${lead.slug}`} className="group block">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#E5E5E5]">
              <SafeImage src={lead.cover_image_url} alt={lead.title} fill quality={85} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
            <h3 className="mt-3 font-serif text-[17px] font-bold leading-[1.25] text-[#171717] group-hover:text-[#C52B32]">{lead.title}</h3>
            {lead.subtitle && <p className="mt-2 line-clamp-3 text-[12px] leading-[1.55] text-[#666]">{lead.subtitle}</p>}
          </Link>
          {rest.map((article) => (
            <Link key={article.id} href={`/story/${article.slug}`} className="group mt-4 flex items-start justify-between gap-3 border-t border-black/10 pt-3">
              <span className="font-serif text-[14px] font-bold leading-[1.3] text-[#222] group-hover:text-[#C52B32]">{article.title}</span>
              <span className="relative h-12 w-16 shrink-0 overflow-hidden bg-[#E5E5E5]">
                <SafeImage src={article.cover_image_url} alt={article.title} fill className="object-cover" sizes="64px" />
              </span>
            </Link>
          ))}
        </>
      ) : <ModuleEmptyState label={`${title} desk is ready`} />}
    </section>
  );
}

function FeaturedDeskModules({
  educationArticles,
  movieArticles,
}: {
  educationArticles: HomepageArticle[];
  movieArticles: HomepageArticle[];
}) {
  return (
    <section className="border-b border-black/10 bg-[#F3F4F6]">
      <div className="mx-auto grid max-w-[1340px] grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-8">
        <FeaturedDeskCard title="Education & Career" href="/category/education" articles={educationArticles} />
        <FeaturedDeskCard title="Movie Reviews" href="/category/entertainment" articles={movieArticles} />
      </div>
    </section>
  );
}

/* =========================================================
   TOP STORIES — LEAD + FOUR SUPPORTING STORIES
========================================================= */


function TopStoriesSection({
  articles,
}: {
  articles: HomepageArticle[];
}) {
  const [leadArticle, ...supportingArticles] = articles;
  const leadCategory = getRelation(leadArticle?.categories);

  return (
    <section className="border-b border-[#E7E5E1] bg-[#F7F7F5]">
      <div className="mx-auto max-w-[1340px] px-4 py-7 sm:px-6 sm:py-9 lg:px-10 lg:py-11">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#DADAD5] pb-4 sm:mb-7">
          <div>
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#C52B32]">The Next Angle <span className="text-[#999]">/</span> Daily briefing</p>
            <h1 className="font-sans text-[32px] font-black leading-[0.98] tracking-[-0.055em] text-[#111827] sm:text-[42px] lg:text-[48px]">Top Stories</h1>
          </div>
          <Link href="/latest" className="mb-1 inline-flex shrink-0 items-center gap-2  border border-[#D5D5D0] bg-white px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#252525] transition hover:border-[#C52B32] hover:text-[#C52B32] sm:px-4 sm:text-[11px]">
            All stories <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {leadArticle && (
            <article className="group min-w-0 lg:col-span-8">
              <Link href={`/story/${leadArticle.slug}`} className="block">
                <div className="relative isolate aspect-[4/3] overflow-hidden  bg-[#D9D9D5] sm:aspect-[16/9] lg:aspect-[1.62/1]">
                  <SafeImage src={leadArticle.cover_image_url} alt={leadArticle.title} fill priority quality={90} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" sizes="(max-width: 1024px) 100vw, 68vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/5" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7 lg:p-9">
                    {leadCategory?.name && <span className="mb-3 inline-flex  bg-[#C52B32] px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.15em] text-white sm:text-[10px]">{leadCategory.name}</span>}
                    <h2 className="max-w-4xl font-sans text-[27px] font-black leading-[1.06] tracking-[-0.045em] drop-shadow-sm sm:text-[38px] lg:text-[48px]">{leadArticle.title}</h2>
                    {leadArticle.subtitle && <p className="mt-3 hidden max-w-2xl text-[14px] font-medium leading-[1.55] text-white/85 sm:block sm:text-[15px]">{leadArticle.subtitle}</p>}
                    <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.13em] text-white/70">{leadArticle.published_at ? formatDate(leadArticle.published_at) : "Top story"}{leadArticle.reading_time ? `  ·  ${leadArticle.reading_time} min read` : ""}</p>
                  </div>
                </div>
              </Link>
            </article>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-[#E1E1DC]">
            {supportingArticles.slice(0, 4).map((article, index) => {
              const category = getRelation(article.categories);
              return (
                <article key={article.id} className="group min-w-0  border border-[#E6E6E1] bg-white p-2.5 transition hover:border-[#C9C9C2] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]  lg:border-0 lg:bg-transparent lg:p-3 lg:first:pt-0 lg:last:pb-0 lg:hover:shadow-none">
                  <Link href={`/story/${article.slug}`} className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[120px_minmax(0,1fr)] lg:grid-cols-[112px_minmax(0,1fr)] lg:gap-3">
                    <div className="relative aspect-[4/3] overflow-hidden  bg-[#E5E5E0]">
                      <SafeImage src={article.cover_image_url} alt={article.title} fill quality={82} className="object-cover transition-transform duration-500 group-hover:scale-[1.06]" sizes="120px" />
                    </div>
                    <div className="min-w-0">
                      {category?.name && <p className="mb-1.5 text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#C52B32]">{category.name}</p>}
                      <h3 className="line-clamp-3 font-sans text-[14px] font-extrabold leading-[1.22] tracking-[-0.025em] text-[#17191D] transition-colors group-hover:text-[#C52B32] sm:text-[15px] lg:text-[15px]">{article.title}</h3>
                      <p className="mt-2 text-[8px] font-semibold uppercase tracking-[0.08em] text-[#898B8D]">{article.published_at ? formatDate(article.published_at) : `Top story ${index + 2}`}</p>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   CATEGORY EDITORIAL SECTION

   Layout:
   Desktop:
   [ Large Lead Story ] [ 4 Story Cards ] [ More Stories ]

   Mobile:
   [ Lead Story ]
   [ Story Cards ]
   [ More Stories ]
========================================================= */

function CategoryEditorialSection({
  category,
  index,
}: {
  category: CategoryInfo & { articles: HomepageArticle[] };
  index: number;
}) {
  const [leadArticle, ...remainingArticles] = category.articles;
  const secondaryArticles = remainingArticles.slice(0, 4);
  const moreArticles = remainingArticles.slice(4, 7);
  const background = index % 2 === 0 ? "bg-white" : "bg-[#F5F6F8]";

  return (
    <section
      id={`category-${category.slug}`}
      className={`scroll-mt-16 border-b border-[#E1E3E7] ${background}`}
    >
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 sm:py-7 lg:px-10 lg:py-9">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#DDE0E5] pb-2.5">
          <h2 className="font-sans text-[27px] font-black leading-tight tracking-[-0.03em] text-[#17191D] sm:text-[28px]">
            {category.name}
            <span className="mt-2 block h-[3px] w-16 bg-[#D52B2B]" />
          </h2>
          <Link
            href={`/category/${category.slug}`}
            className="shrink-0 text-[10px] font-bold uppercase tracking-[0.06em] text-[#626A75] hover:text-[#D52B2B] sm:text-[11px]"
          >
            More {category.name} <span className="ml-1">›</span>
          </Link>
        </div>

        {category.slug === "world" ? (
          <WorldCategoryLayout
            leadArticle={leadArticle}
            stories={remainingArticles.slice(0, 4)}
          />
        ) : category.slug === "entertainment" ? (
          <EntertainmentCategoryLayout
            leadArticle={leadArticle}
            secondaryArticles={secondaryArticles}
            specialArticles={moreArticles}
            category={category}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6">
            {leadArticle && (
              <article className="group min-w-0 lg:col-span-6">
                <Link href={`/story/${leadArticle.slug}`} className="block">
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#E5E2DC] sm:aspect-[16/8.5]">
                    <SafeImage src={leadArticle.cover_image_url} alt={leadArticle.title} fill quality={88} className="object-cover transition-transform duration-700 group-hover:scale-[1.035]" sizes="(max-width: 1024px) 100vw, 58vw" />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
                  </div>
                  <h3 className="mt-4 font-serif text-[25px] font-bold leading-[1.12] tracking-[-0.025em] text-[#171717] transition-colors group-hover:text-[#C52B32] sm:text-[30px] lg:text-[32px]">
                    {leadArticle.title}
                  </h3>
                  {leadArticle.subtitle && <p className="mt-3 line-clamp-3 max-w-4xl font-serif text-[14px] leading-[1.7] text-[#686868] sm:text-[15px]">{leadArticle.subtitle}</p>}
                  <ArticleMeta article={leadArticle} />
                </Link>
              </article>
            )}

            <div className="min-w-0 border-t border-[#DADADA] lg:col-span-3 lg:border-t-0">
              {secondaryArticles.map((article, articleIndex) => (
                <article key={article.id} className="group border-b border-[#DADADA] py-4 first:pt-0 last:border-b-0">
                  <Link href={`/story/${article.slug}`} className="grid grid-cols-[minmax(0,1fr)_88px] items-start gap-2.5 xl:grid-cols-[minmax(0,1fr)_100px]">
                    <div className="min-w-0">
                      <h3 className="font-serif text-[15px] font-bold leading-[1.18] text-[#171717] transition-colors group-hover:text-[#C52B32] xl:text-[16px]">{article.title}</h3>
                      {article.subtitle && <p className="mt-2 line-clamp-2 font-serif text-[11px] leading-[1.5] text-[#707070]">{article.subtitle}</p>}
                      <p className="mt-2 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#929292]">{article.published_at ? formatDate(article.published_at) : `Story ${articleIndex + 2}`}</p>
                    </div>
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#E5E2DC]">
                      <SafeImage src={article.cover_image_url} alt={article.title} fill quality={78} className="object-cover transition-transform duration-500 group-hover:scale-[1.06]" sizes="100px" />
                    </div>
                  </Link>
                </article>
              ))}
            </div>

            {moreArticles.length > 0 && (
              <aside className="min-w-0 self-start border-t-[3px] border-[#D52B2B] bg-[#FCEFF2] p-3 sm:p-4 lg:col-span-3">
                <div className="mb-3 border-b border-black/10 pb-2.5 text-center">
                  <h3 className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#17191D]">
                    {category.name} Specials
                  </h3>
                  <span className="mx-auto mt-2 block h-[3px] w-10 bg-[#D52B2B]" />
                </div>
                <div className="divide-y divide-black/10">
                  {moreArticles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/story/${article.slug}`}
                      className="group block py-3 first:pt-1 last:pb-1"
                    >
                      <h4 className="font-serif text-[16px] font-bold leading-[1.3] text-[#171717] transition-colors group-hover:text-[#C52B32]">
                        {article.title}
                      </h4>
                    </Link>
                  ))}
                </div>
                <Link
                  href={`/category/${category.slug}`}
                  className="mt-3 block border border-black/15 py-2 text-center text-[9px] font-bold uppercase tracking-wider text-[#252525] transition-colors hover:bg-black hover:text-white"
                >
                  More {category.name} ↗
                </Link>
              </aside>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function WorldCategoryLayout({
  leadArticle,
  stories,
}: {
  leadArticle?: HomepageArticle;
  stories: HomepageArticle[];
}) {
  const [topStory, ...otherStories] = stories;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
      {/* Lead story — large image and headline */}
      {leadArticle && (
        <article className="group min-w-0 lg:col-span-6">
          <Link href={`/story/${leadArticle.slug}`} className="block">
            <div className="relative aspect-[16/8.6] overflow-hidden bg-[#E8E8E8]">
              <SafeImage
                src={leadArticle.cover_image_url}
                alt={leadArticle.title}
                fill
                quality={80}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                sizes="(max-width: 1024px) 100vw, 52vw"
              />
            </div>
            <h3 className="mt-2.5 font-sans text-[22px] font-black leading-[1.16] tracking-[-0.015em] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[25px] lg:text-[27px]">
              {leadArticle.title}
            </h3>
            {leadArticle.subtitle && (
              <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.5] text-[#626A75] sm:text-[14px]">
                {leadArticle.subtitle}
              </p>
            )}
            <ArticleMeta article={leadArticle} />
          </Link>
        </article>
      )}

      {/* Supporting headlines — image thumbnail on the right */}
      <div className="min-w-0 lg:col-span-6">
        {[topStory, ...otherStories].filter(Boolean).map((article, index) => (
          <article
            key={article!.id}
            className="border-b border-[#DDE0E5] py-3 first:pt-0 last:border-b-0"
          >
            <Link
              href={`/story/${article!.slug}`}
              className="group grid grid-cols-[minmax(0,1fr)_104px] items-start gap-3 sm:grid-cols-[minmax(0,1fr)_120px] lg:grid-cols-[minmax(0,1fr)_120px]"
            >
              <div className="min-w-0">
                <h3 className="font-sans text-[16px] font-extrabold leading-[1.2] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[18px]">
                  {article!.title}
                </h3>
                {article!.subtitle && (
                  <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.5] text-[#68707A] sm:text-[13px]">
                    {article!.subtitle}
                  </p>
                )}
                <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.07em] text-[#8A9099]">
                  {article!.published_at ? formatDate(article!.published_at) : "Latest"}
                </p>
              </div>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E8E8]">
                <SafeImage
                  src={article!.cover_image_url}
                  alt={article!.title}
                  fill
                  quality={72}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  sizes="120px"
                />
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

function EntertainmentCategoryLayout({
  leadArticle,
  secondaryArticles,
  specialArticles,
  category,
}: {
  leadArticle?: HomepageArticle;
  secondaryArticles: HomepageArticle[];
  specialArticles: HomepageArticle[];
  category: CategoryInfo;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
      {/* Main feature */}
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-[1.05fr_1fr] md:gap-4 xl:col-span-9">
        {leadArticle && (
          <article className="group min-w-0">
            <Link href={`/story/${leadArticle.slug}`} className="block">
              <div className="relative aspect-[16/9.5] overflow-hidden bg-[#E8E8E8]">
                <SafeImage
                  src={leadArticle.cover_image_url}
                  alt={leadArticle.title}
                  fill
                  quality={80}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 48vw, 36vw"
                />
              </div>
              <h3 className="mt-2.5 font-sans text-[23px] font-black leading-[1.13] tracking-[-0.02em] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[26px] lg:text-[28px]">
                {leadArticle.title}
              </h3>
              {leadArticle.subtitle && (
                <p className="mt-1.5 line-clamp-3 text-[13px] leading-[1.55] text-[#626A75]">
                  {leadArticle.subtitle}
                </p>
              )}
              <ArticleMeta article={leadArticle} />
            </Link>
          </article>
        )}

        {/* 2 x 2 visual story grid */}
        <div className="grid grid-cols-2 content-start gap-x-3 gap-y-4 sm:gap-x-4 sm:gap-y-5">
          {secondaryArticles.slice(0, 4).map((article) => (
            <article key={article.id} className="group min-w-0">
              <Link href={`/story/${article.slug}`} className="block">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E8E8]">
                  <SafeImage
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    quality={75}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    sizes="(max-width: 640px) 46vw, (max-width: 1280px) 24vw, 20vw"
                  />
                </div>
                <h3 className="mt-2 font-sans text-[14px] font-extrabold leading-[1.2] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[16px] lg:text-[17px]">
                  {article.title}
                </h3>
                <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.07em] text-[#858B94]">
                  {article.published_at ? formatDate(article.published_at) : "Latest"}
                </p>
              </Link>
            </article>
          ))}
        </div>
      </div>

      {/* Specials panel — right column on desktop, compact list on mobile */}
      {specialArticles.length > 0 && (
        <aside className="min-w-0 border-t-[3px] border-[#D52B2B] bg-[#F9EDF0] p-3 sm:p-4 xl:col-span-3">
          <div className="mb-2.5 border-b border-black/10 pb-2.5 text-center">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#17191D]">
              {category.name} Specials
            </h3>
            <span className="mx-auto mt-2 block h-[3px] w-10 bg-[#D52B2B]" />
          </div>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 xl:grid-cols-1">
            {specialArticles.slice(0, 3).map((article) => (
              <article
                key={article.id}
                className="border-b border-black/10 py-2.5 first:pt-0 last:border-0"
              >
                <Link
                  href={`/story/${article.slug}`}
                  className="font-sans text-[15px] font-extrabold leading-[1.23] text-[#17191D] hover:text-[#D52B2B] sm:text-[16px]"
                >
                  {article.title}
                </Link>
              </article>
            ))}
          </div>
          <Link
            href={`/category/${category.slug}`}
            className="mt-2 block border border-black/15 py-2 text-center text-[9px] font-bold uppercase tracking-wider hover:bg-black hover:text-white"
          >
            More Entertainment ↗
          </Link>
        </aside>
      )}
    </div>
  );
}

/* =========================================================
   LEAD ARTICLE CARD
========================================================= */


function LeadArticleCard({ article }: { article: HomepageArticle }) {
  const category = getRelation(article.categories);
  const author = getRelation(article.authors);
  return (
    <article className="group h-full overflow-hidden  border border-[#E8E8E3] bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.07)]">
      <Link href={`/story/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E8E3]">
          <SafeImage src={article.cover_image_url} alt={article.title} fill quality={85} className="object-cover transition-transform duration-700 group-hover:scale-[1.045]" sizes="(max-width: 1024px) 100vw, 42vw" />
          {category?.name && <span className="absolute left-3 top-3  bg-[#C52B32] px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.13em] text-white">{category.name}</span>}
        </div>
        <div className="p-4 sm:p-5">
          <h3 className="font-sans text-[23px] font-black leading-[1.12] tracking-[-0.04em] text-[#17191D] transition-colors group-hover:text-[#C52B32] sm:text-[27px] lg:text-[30px]">{article.title}</h3>
          {article.subtitle && <p className="mt-2.5 line-clamp-3 text-[13px] leading-[1.6] text-[#686B70] sm:text-[14px]">{article.subtitle}</p>}
          <ArticleMeta article={article} author={author?.name} />
        </div>
      </Link>
    </article>
  );
}

/* =========================================================
   SECONDARY ARTICLE CARD
========================================================= */


function SecondaryArticleCard({ article }: { article: HomepageArticle }) {
  const category = getRelation(article.categories);
  return (
    <article className="group min-w-0 overflow-hidden  border border-[#E8E8E3] bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.07)]">
      <Link href={`/story/${article.slug}`} className="block">
        <div className="relative aspect-[5/3] overflow-hidden bg-[#E8E8E3]">
          <SafeImage src={article.cover_image_url} alt={article.title} fill quality={82} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" sizes="(max-width: 640px) 45vw, (max-width: 1024px) 40vw, 20vw" />
        </div>
        <div className="p-3 sm:p-3.5">
          {category?.name && <p className="mb-1.5 text-[8px] font-extrabold uppercase tracking-[0.15em] text-[#C52B32]">{category.name}</p>}
          <h3 className="line-clamp-3 font-sans text-[14px] font-extrabold leading-[1.24] tracking-[-0.025em] text-[#202226] transition-colors group-hover:text-[#C52B32] sm:text-[16px]">{article.title}</h3>
          {article.published_at && <p className="mt-2.5 text-[8px] font-bold uppercase tracking-[0.08em] text-[#8A8C90]">{formatDate(article.published_at)}</p>}
        </div>
      </Link>
    </article>
  );
}

/* =========================================================
   COMPACT MORE ARTICLE
========================================================= */

function CompactArticle({
  article,
  index,
}: {
  article: HomepageArticle;
  index: number;
}) {
  return (
    <article className="border-b border-black/10 py-2.5 last:border-b-0">
      <Link
        href={`/story/${article.slug}`}
        className="group flex gap-3"
      >
        <span className="pt-0.5 font-sans text-xl font-bold text-black/20">
          {String(index).padStart(2, "0")}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-4 font-sans text-[14px] font-extrabold leading-[1.22] transition-colors group-hover:text-[#D52B2B]">
            {article.title}
          </h3>

          {article.published_at && (
            <p className="mt-2 text-[9px] text-black/40">
              {formatDate(article.published_at)}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

/* =========================================================
   GENERAL EDITORIAL CARD
========================================================= */


function EditorialCard({ article, dark = false }: { article: HomepageArticle; dark?: boolean }) {
  const category = getRelation(article.categories);
  return (
    <article className={`group min-w-0 overflow-hidden  border transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.09)] ${dark ? "border-white/10 bg-[#222]" : "border-[#E7E7E2] bg-white"}`}>
      <Link href={`/story/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E8E3]">
          <SafeImage src={article.cover_image_url} alt={article.title} fill quality={82} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" dark={dark} />
        </div>
        <div className="p-3.5 sm:p-4">
          {category?.name && <p className="mb-2 text-[8px] font-extrabold uppercase tracking-[0.16em] text-[#C52B32]">{category.name}</p>}
          <h3 className={`line-clamp-3 font-sans text-[17px] font-extrabold leading-[1.2] tracking-[-0.03em] transition-colors group-hover:text-[#C52B32] sm:text-[19px] ${dark ? "text-white" : "text-[#17191D]"}`}>{article.title}</h3>
          {article.subtitle && <p className={`mt-2 line-clamp-2 text-[12px] leading-[1.55] sm:text-[13px] ${dark ? "text-white/60" : "text-[#6E7074]"}`}>{article.subtitle}</p>}
          <p className={`mt-3 text-[8px] font-bold uppercase tracking-[0.1em] ${dark ? "text-white/45" : "text-[#8A8C90]"}`}>{article.published_at ? formatDate(article.published_at) : "Latest story"}{article.reading_time ? `  ·  ${article.reading_time} min read` : ""}</p>
        </div>
      </Link>
    </article>
  );
}

/* =========================================================
   RANKED ARTICLE
========================================================= */

function RankedArticle({
  article,
  rank,
}: {
  article: HomepageArticle;
  rank: number;
}) {
  const category = getRelation(article.categories);

  return (
    <article className="border-t border-black/15 py-4">
      <Link
        href={`/story/${article.slug}`}
        className="group flex items-center gap-4"
      >
        <span className="font-sans text-4xl font-bold text-black/15">
          {String(rank).padStart(2, "0")}
        </span>

        <div className="min-w-0 flex-1">
          {category?.name && (
            <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-2 font-sans text-base font-extrabold leading-5 transition-colors group-hover:text-[#D52B2B] sm:text-lg">
            {article.title}
          </h3>

          <p className="mt-1 text-[9px] text-black/40">
            {formatViews(article.views)} reads
          </p>
        </div>
      </Link>
    </article>
  );
}

/* =========================================================
   PHOTO / VISUAL STORY CARD
========================================================= */

function VisualStoryCard({ article, type }: { article: HomepageArticle; type: "photo" | "visual" }) {
  const category = getRelation(article.categories);
  return (
    <article className="group overflow-hidden  border border-[#E7E7E2] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)]">
      <Link href={`/story/${article.slug}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E8E3]">
          <SafeImage src={article.cover_image_url} alt={article.title} fill quality={82} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent opacity-70" />
          <span className="absolute left-3 top-3  bg-[#C52B32] px-2.5 py-1.5 text-[8px] font-extrabold uppercase tracking-[0.13em] text-white">{type === "photo" ? "Photo story" : "Visual story"}</span>
        </div>
        <div className="p-3.5">
          {category?.name && <p className="mb-1.5 text-[8px] font-extrabold uppercase tracking-[0.15em] text-[#C52B32]">{category.name}</p>}
          <h3 className="line-clamp-3 font-sans text-[16px] font-extrabold leading-[1.22] tracking-[-0.025em] text-[#17191D] transition-colors group-hover:text-[#C52B32] sm:text-[18px]">{article.title}</h3>
          {article.published_at && <p className="mt-2.5 text-[8px] font-bold uppercase tracking-[0.08em] text-[#8A8C90]">{formatDate(article.published_at)}</p>}
        </div>
      </Link>
    </article>
  );
}

/* =========================================================
   SECTION HEADING
========================================================= */

function SectionHeading({
  eyebrow,
  title,
  href,
  linkText,
  inverse = false,
}: {
  eyebrow: string;
  title: string;
  href: string;
  linkText: string;
  inverse?: boolean;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-current/15 pb-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
          {eyebrow}
        </p>

        <h2
          className={`mt-1 font-sans text-[27px] font-black tracking-[-0.03em] sm:text-[34px] ${
            inverse ? "text-white" : "text-[#151515]"
          }`}
        >
          {title}
        </h2>
      </div>

      <Link
        href={href}
        className={`inline-flex w-fit items-center gap-2 text-[9px] font-bold uppercase tracking-wider transition-colors ${
          inverse
            ? "text-white/60 hover:text-white"
            : "text-black/55 hover:text-[#D52B2B]"
        }`}
      >
        {linkText}
        <span>›</span>
      </Link>
    </div>
  );
}

/* =========================================================
   ARTICLE META
========================================================= */

function ArticleMeta({
  article,
  author,
}: {
  article: HomepageArticle;
  author?: string;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-black/45">
      {author && <span>By {author}</span>}

      {article.published_at && (
        <span>{formatDate(article.published_at)}</span>
      )}

      {article.reading_time && (
        <span>{article.reading_time} min read</span>
      )}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState() {
  return (
    <div className="border border-black/10 px-6 py-12 text-center">
      <p className="font-sans text-lg font-bold">
        More stories are coming soon.
      </p>
      <p className="mt-2 text-sm text-black/50">
        Check back for the latest updates.
      </p>
    </div>
  );
}

/* =========================================================
   RELATION HELPERS
========================================================= */

function getRelation<T>(
  relation: T | T[] | null | undefined
): T | null {
  if (!relation) return null;

  return Array.isArray(relation)
    ? relation[0] ?? null
    : relation;
}

function getCategoryRelations(
  relation: Relation | Relation[] | null
): Relation[] {
  if (!relation) return [];

  return Array.isArray(relation)
    ? relation
    : [relation];
}

/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

/* =========================================================
   VIEWS FORMAT
========================================================= */

function formatViews(value: number | null) {
  if (value === null || value === undefined) return "0";

  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
