
import type { Metadata } from "next";
import Link from "next/link";

import FeaturedStories from "@/app/FeaturedStories";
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

  const featuredStories = claimArticles(featuredCandidates, 6);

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

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#F5F6F8] text-[#151515]"
    >
      {/* ===================================================
          HERO
      =================================================== */}

      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-[1340px] px-4 py-7 sm:px-6 lg:px-8 lg:py-10">

          <div className="flex flex-col justify-between gap-4 border-b border-black/15 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                The Next Angle
              </p>

              <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                See the story differently.
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-black/55">
                News, ideas and perspectives beyond the headlines.
              </p>
            </div>

            <Link
              href="/latest"
              className="inline-flex w-fit items-center gap-2 border border-black/20 px-5 py-3 text-[10px] font-bold uppercase tracking-wider transition-colors hover:bg-black hover:text-white"
            >
              Latest Stories
              <span>↗</span>
            </Link>
          </div>

          {featuredStories.length > 0 ? (
            <div className="pt-6 lg:pt-8">
              <FeaturedStories articles={featuredStories} />
            </div>
          ) : (
            <EmptyState />
          )}
        </div>
      </section>

      {/* ===================================================
          TRENDING STORIES
      =================================================== */}

      {trendingArticles.length > 0 && (
        <section className="border-b border-black/10 bg-[#F5F6F8]">
          <div className="mx-auto max-w-[1340px] px-4 py-9 sm:px-6 lg:px-8 lg:py-12">

            <SectionHeading
              eyebrow="What People Are Reading"
              title="Trending Stories"
              href="/trending"
              linkText="More Trending"
            />

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
          <div className="mx-auto max-w-[1340px] px-4 py-9 sm:px-6 lg:px-8 lg:py-12">

            <SectionHeading
              eyebrow="Newsroom"
              title="The Latest"
              href="/latest"
              linkText="View All Latest"
            />

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="mx-auto max-w-[1340px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">

            <SectionHeading
              eyebrow="The Daily Angle"
              title="Beyond the Headlines"
              href="/daily-angle"
              linkText="Explore Analysis"
              inverse
            />

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          MOST READ
      =================================================== */}

      {mostReadArticles.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">

            <SectionHeading
              eyebrow="Reader's Choice"
              title="Most Read Stories"
              href="/trending"
              linkText="Explore More"
            />

            <div className="mt-6 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {mostReadArticles.map((article, index) => (
                <RankedArticle
                  key={article.id}
                  article={article}
                  rank={index + 1}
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
          <div className="mx-auto max-w-[1340px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">

            <SectionHeading
              eyebrow="Photo Journalism"
              title="Stories Through Images"
              href="/photo-stories"
              linkText="More Photo Stories"
            />

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
          <div className="mx-auto max-w-[1340px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">

            <SectionHeading
              eyebrow="Visual Journalism"
              title="See It Differently"
              href="/visual-stories"
              linkText="More Visual Stories"
            />

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
  category: CategoryInfo & {
    articles: HomepageArticle[];
  };
  index: number;
}) {
  const [leadArticle, ...remainingArticles] = category.articles;

  const secondaryArticles = remainingArticles.slice(0, 4);
  const moreArticles = remainingArticles.slice(4, 7);

  const background =
    index % 2 === 0 ? "bg-white" : "bg-[#F5F6F8]";

  return (
    <section
      id={`category-${category.slug}`}
      className={`scroll-mt-16 border-b border-black/10 ${background}`}
    >
      <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">

        {/* SECTION HEADER */}

        <div className="mb-5 flex items-center justify-between gap-4 border-b border-black/10 pb-3">
          <div>
            <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
              The Editorial Desk
            </p>

            <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              {category.name}
            </h2>
          </div>

          <Link
            href={`/category/${category.slug}`}
            className="flex shrink-0 items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-black/60 transition-colors hover:text-[#D52B2B] sm:text-[10px]"
          >
            <span className="hidden sm:inline">
              More {category.name}
            </span>
            <span className="sm:hidden">More</span>
            <span>›</span>
          </Link>
        </div>

        {/* EDITORIAL GRID */}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">

          {/* LARGE LEAD STORY */}

          {leadArticle && (
            <div className="lg:col-span-5">
              <LeadArticleCard article={leadArticle} />
            </div>
          )}

          {/* FOUR SECONDARY CARDS */}

          {secondaryArticles.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-5 lg:col-span-5">
              {secondaryArticles.map((article) => (
                <SecondaryArticleCard
                  key={article.id}
                  article={article}
                />
              ))}
            </div>
          )}

          {/* MORE STORIES SIDEBAR */}

          {moreArticles.length > 0 && (
            <aside className="lg:col-span-2">
              <div className="h-full bg-[#F9EDF0] p-4 sm:p-5">
                <div className="mb-4 border-b border-black/10 pb-3 text-center">
                  <p className="text-[10px] font-black uppercase tracking-[0.1em]">
                    More in {category.name}
                  </p>

                  <span className="mx-auto mt-3 block h-[3px] w-10 bg-[#D52B2B]" />
                </div>

                <div className="space-y-0">
                  {moreArticles.map((article, articleIndex) => (
                    <CompactArticle
                      key={article.id}
                      article={article}
                      index={articleIndex + 1}
                    />
                  ))}
                </div>

                <Link
                  href={`/category/${category.slug}`}
                  className="mt-4 flex items-center justify-center gap-2 border border-black/15 py-2.5 text-[9px] font-bold uppercase tracking-wider transition-colors hover:bg-black hover:text-white"
                >
                  Explore Section
                  <span>↗</span>
                </Link>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   LEAD ARTICLE CARD
========================================================= */

function LeadArticleCard({
  article,
}: {
  article: HomepageArticle;
}) {
  const category = getRelation(article.categories);
  const author = getRelation(article.authors);

  return (
    <article className="group h-full">
      <Link
        href={`/story/${article.slug}`}
        className="block"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E8E8]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={75}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes="(max-width: 1024px) 100vw, 42vw"
          />
        </div>

        <div className="pt-3">
          {category?.name && (
            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="font-serif text-[23px] font-bold leading-[1.17] tracking-[-0.025em] transition-colors group-hover:text-[#D52B2B] sm:text-[26px] lg:text-[29px]">
            {article.title}
          </h3>

          {article.subtitle && (
            <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-black/60 sm:text-sm">
              {article.subtitle}
            </p>
          )}

          <ArticleMeta
            article={article}
            author={author?.name}
          />
        </div>
      </Link>
    </article>
  );
}

/* =========================================================
   SECONDARY ARTICLE CARD
========================================================= */

function SecondaryArticleCard({
  article,
}: {
  article: HomepageArticle;
}) {
  const category = getRelation(article.categories);

  return (
    <article className="group min-w-0">
      <Link
        href={`/story/${article.slug}`}
        className="block"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E8E8]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={70}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 40vw, 20vw"
          />
        </div>

        <div className="pt-2.5">
          {category?.name && (
            <p className="mb-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-4 font-serif text-[15px] font-bold leading-[1.25] transition-colors group-hover:text-[#D52B2B] sm:text-[17px]">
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
    <article className="border-b border-black/10 py-3 last:border-b-0">
      <Link
        href={`/story/${article.slug}`}
        className="group flex gap-3"
      >
        <span className="pt-0.5 font-serif text-xl font-bold text-black/20">
          {String(index).padStart(2, "0")}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-4 font-serif text-[14px] font-bold leading-[1.3] transition-colors group-hover:text-[#D52B2B]">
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

function EditorialCard({
  article,
  dark = false,
}: {
  article: HomepageArticle;
  dark?: boolean;
}) {
  const category = getRelation(article.categories);

  return (
    <article className="group min-w-0">
      <Link
        href={`/story/${article.slug}`}
        className="block"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E8E8]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={70}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            dark={dark}
          />
        </div>

        <div className="pt-3">
          {category?.name && (
            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.13em] text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3
            className={`line-clamp-3 font-serif text-lg font-bold leading-[1.25] transition-colors group-hover:text-[#D52B2B] ${
              dark ? "text-white" : "text-[#151515]"
            }`}
          >
            {article.title}
          </h3>

          {article.subtitle && (
            <p
              className={`mt-2 line-clamp-2 text-xs leading-5 ${
                dark ? "text-white/55" : "text-black/55"
              }`}
            >
              {article.subtitle}
            </p>
          )}

          <p
            className={`mt-3 text-[9px] uppercase tracking-wider ${
              dark ? "text-white/40" : "text-black/40"
            }`}
          >
            {article.published_at
              ? formatDate(article.published_at)
              : "Latest Story"}
          </p>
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
        <span className="font-serif text-4xl font-bold text-black/15">
          {String(rank).padStart(2, "0")}
        </span>

        <div className="min-w-0 flex-1">
          {category?.name && (
            <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-2 font-serif text-base font-bold leading-5 transition-colors group-hover:text-[#D52B2B] sm:text-lg">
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

function VisualStoryCard({
  article,
  type,
}: {
  article: HomepageArticle;
  type: "photo" | "visual";
}) {
  const category = getRelation(article.categories);

  return (
    <article className="group">
      <Link
        href={`/story/${article.slug}`}
        className="block"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E8E8]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={75}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />

          <div className="absolute left-3 top-3 bg-black px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-wider text-white">
            {type === "photo" ? "Photo Story" : "Visual Story"}
          </div>
        </div>

        <div className="pt-3">
          {category?.name && (
            <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-3 font-serif text-lg font-bold leading-[1.25] transition-colors group-hover:text-[#D52B2B]">
            {article.title}
          </h3>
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
          className={`mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl ${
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
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-black/45">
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
      <p className="font-serif text-lg font-bold">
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
