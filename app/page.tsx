
import type { Metadata } from "next";
import Link from "next/link";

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
      className="min-h-screen bg-[#F5F6F8] font-sans text-[#17191D] antialiased"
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
          MOST READ
      =================================================== */}

      {mostReadArticles.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">

            <SectionHeading
              eyebrow="Reader's Choice"
              title="Most Read Stories"
              href="/trending"
              linkText="Explore More"
            />

            <div className="mt-4 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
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
    <section className="border-b border-black/10 bg-[#F5F6F8]">
      <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="mb-5 flex items-end justify-between gap-4 border-b border-black/10 pb-3">
          <div>
            <h1 className="font-serif text-[26px] font-bold leading-tight tracking-[-0.025em] text-[#17191D] sm:text-[30px]">
              Top Stories
            </h1>
            <span className="mt-2 block h-[3px] w-28 bg-[#D52B2B]" />
          </div>
          <Link
            href="/latest"
            className="mb-1 flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.07em] text-[#59616D] hover:text-[#D52B2B] sm:text-[11px]"
          >
            More Top Stories <span aria-hidden="true">›</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7">
          {leadArticle && (
            <article className="group min-w-0 lg:col-span-7">
              <Link href={`/story/${leadArticle.slug}`} className="block">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E6E7E9] sm:aspect-[16/9] lg:aspect-[860/538]">
                  <SafeImage
                    src={leadArticle.cover_image_url}
                    alt={leadArticle.title}
                    fill
                    priority
                    quality={80}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                  />
                </div>
                <div className="pt-3">
                  {leadCategory?.name && (
                    <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#D52B2B]">
                      {leadCategory.name}
                    </p>
                  )}
                  <h2 className="font-serif text-[25px] font-bold leading-[1.16] tracking-[-0.025em] text-[#17191D] transition-colors group-hover:text-[#D52B2B] sm:text-[29px] lg:text-[30px]">
                    {leadArticle.title}
                  </h2>
                  {leadArticle.subtitle && (
                    <p className="mt-2 line-clamp-2 max-w-3xl text-[13px] leading-[1.55] text-[#59616D] sm:text-[14px]">
                      {leadArticle.subtitle}
                    </p>
                  )}
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#7A818B]">
                    {leadArticle.published_at
                      ? formatDate(leadArticle.published_at)
                      : "Top Story"}
                    {leadArticle.reading_time
                      ? ` · ${leadArticle.reading_time} min read`
                      : ""}
                  </p>
                </div>
              </Link>
            </article>
          )}

          <div className="grid grid-cols-2 content-start gap-x-4 gap-y-5 sm:gap-x-5 lg:col-span-5 lg:gap-x-5 lg:gap-y-5">
            {supportingArticles.slice(0, 4).map((article) => {
              const category = getRelation(article.categories);
              return (
                <article key={article.id} className="group min-w-0">
                  <Link href={`/story/${article.slug}`} className="block">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#E6E7E9]">
                      <SafeImage
                        src={article.cover_image_url}
                        alt={article.title}
                        fill
                        quality={75}
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 45vw, 24vw"
                      />
                    </div>
                    <div className="pt-2">
                      {category?.name && (
                        <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#D52B2B]">
                          {category.name}
                        </p>
                      )}
                      <h3 className="line-clamp-3 font-serif text-[15px] font-bold leading-[1.24] text-[#17191D] transition-colors group-hover:text-[#D52B2B] sm:text-[17px]">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 text-[9px] font-medium text-[#7A818B]">
                        {article.published_at
                          ? formatDate(article.published_at)
                          : "Latest"}
                      </p>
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
      <div className="mx-auto max-w-[1340px] px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#DDE0E5] pb-2.5">
          <h2 className="font-[Georgia,Times_New_Roman,serif] text-[25px] font-bold leading-tight tracking-[-0.02em] text-[#17191D] sm:text-[28px]">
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
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-5">
            {leadArticle && (
              <div className="lg:col-span-5">
                <LeadArticleCard article={leadArticle} />
              </div>
            )}
            {secondaryArticles.length > 0 && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 lg:col-span-5">
                {secondaryArticles.map((article) => (
                  <SecondaryArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}
            {moreArticles.length > 0 && (
              <aside className="lg:col-span-2">
                <div className="h-full border-t-[3px] border-[#D52B2B] bg-[#F9EDF0] p-3 sm:p-4">
                  <div className="mb-2 border-b border-black/10 pb-2 text-center">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.08em]">
                      More in {category.name}
                    </p>
                  </div>
                  {moreArticles.map((article, articleIndex) => (
                    <CompactArticle
                      key={article.id}
                      article={article}
                      index={articleIndex + 1}
                    />
                  ))}
                  <Link
                    href={`/category/${category.slug}`}
                    className="mt-2 flex items-center justify-center border border-black/15 py-2 text-[9px] font-bold uppercase tracking-wider hover:bg-black hover:text-white"
                  >
                    Explore Section ↗
                  </Link>
                </div>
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
            <h3 className="mt-2.5 font-[Georgia,Times_New_Roman,serif] text-[22px] font-bold leading-[1.16] tracking-[-0.015em] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[25px] lg:text-[27px]">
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
                <h3 className="font-[Georgia,Times_New_Roman,serif] text-[16px] font-bold leading-[1.2] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[18px]">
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
              <h3 className="mt-2.5 font-[Georgia,Times_New_Roman,serif] text-[23px] font-bold leading-[1.13] tracking-[-0.02em] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[26px] lg:text-[28px]">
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
                <h3 className="mt-2 font-[Georgia,Times_New_Roman,serif] text-[14px] font-bold leading-[1.2] text-[#17191D] group-hover:text-[#D52B2B] sm:text-[16px] lg:text-[17px]">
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
                  className="font-[Georgia,Times_New_Roman,serif] text-[15px] font-bold leading-[1.23] text-[#17191D] hover:text-[#D52B2B] sm:text-[16px]"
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

        <div className="pt-2">
          {category?.name && (
            <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="font-[Georgia,Times_New_Roman,serif] text-[23px] font-bold leading-[1.15] tracking-[-0.025em] transition-colors group-hover:text-[#D52B2B] sm:text-[26px] lg:text-[29px]">
            {article.title}
          </h3>

          {article.subtitle && (
            <p className="mt-1.5 line-clamp-3 text-[13px] leading-[1.5] text-black/60 sm:text-sm">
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

        <div className="pt-2">
          {category?.name && (
            <p className="mb-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-4 font-[Georgia,Times_New_Roman,serif] text-[15px] font-bold leading-[1.2] transition-colors group-hover:text-[#D52B2B] sm:text-[17px]">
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
    <article className="border-b border-black/10 py-2.5 last:border-b-0">
      <Link
        href={`/story/${article.slug}`}
        className="group flex gap-3"
      >
        <span className="pt-0.5 font-serif text-xl font-bold text-black/20">
          {String(index).padStart(2, "0")}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-4 font-[Georgia,Times_New_Roman,serif] text-[14px] font-bold leading-[1.22] transition-colors group-hover:text-[#D52B2B]">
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

        <div className="pt-2">
          {category?.name && (
            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.13em] text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3
            className={`line-clamp-3 font-[Georgia,Times_New_Roman,serif] text-lg font-bold leading-[1.2] transition-colors group-hover:text-[#D52B2B] ${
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

          <h3 className="line-clamp-2 font-[Georgia,Times_New_Roman,serif] text-base font-bold leading-5 transition-colors group-hover:text-[#D52B2B] sm:text-lg">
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

        <div className="pt-2">
          {category?.name && (
            <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-[#D52B2B]">
              {category.name}
            </p>
          )}

          <h3 className="line-clamp-3 font-[Georgia,Times_New_Roman,serif] text-lg font-bold leading-[1.2] transition-colors group-hover:text-[#D52B2B]">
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
          className={`mt-1 font-[Georgia,Times_New_Roman,serif] text-2xl font-bold tracking-tight sm:text-3xl ${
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
