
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
      categories:categories!articles_category_id_fkey (
        name,
        slug
      ),
      authors:authors!articles_author_id_fkey (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(500);

  if (error) {
    console.error("Failed to fetch homepage articles:", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });
    return [];
  }

  const rows = (data ?? []) as unknown as HomepageArticle[];
  if (!rows.length) return [];

  // Load all many-to-many category assignments so secondary categories
  // participate in homepage discovery and category-specific story lists.
  const { data: assignments, error: assignmentError } = await supabase
    .from("article_categories")
    .select("article_id, category_id")
    .in("article_id", rows.map((article) => article.id));

  if (assignmentError) {
    // Keep the homepage functional on projects that have not enabled the
    // junction-table migration yet; legacy primary categories still work.
    console.error("Failed to fetch article category assignments:", {
      message: assignmentError.message,
      code: assignmentError.code,
      details: assignmentError.details,
      hint: assignmentError.hint,
    });
    return rows;
  }

  const categoryIds = Array.from(new Set((assignments ?? []).map((row) => row.category_id).filter(Boolean)));
  if (!categoryIds.length) return rows;

  const { data: categoryRows, error: categoryError } = await supabase
    .from("categories")
    .select("id, name, slug")
    .in("id", categoryIds);

  if (categoryError) {
    console.error("Failed to fetch homepage categories:", {
      message: categoryError.message,
      code: categoryError.code,
      details: categoryError.details,
      hint: categoryError.hint,
    });
    return rows;
  }

  const categoryById = new Map((categoryRows ?? []).map((category) => [category.id, category]));
  const categoryIdsByArticle = new Map<string, string[]>();
  for (const assignment of assignments ?? []) {
    const current = categoryIdsByArticle.get(assignment.article_id) ?? [];
    current.push(assignment.category_id);
    categoryIdsByArticle.set(assignment.article_id, current);
  }

  return rows.map((article) => {
    const junctionCategories = (categoryIdsByArticle.get(article.id) ?? [])
      .map((id) => categoryById.get(id))
      .filter((category): category is NonNullable<typeof category> => Boolean(category))
      .map(({ name, slug }) => ({ name, slug }));
    const legacyCategories = getCategoryRelations(article.categories);
    const merged = new Map<string, Relation>();
    for (const category of [...legacyCategories, ...junctionCategories]) {
      if (category?.slug) merged.set(category.slug.toLowerCase(), category);
    }
    return {
      ...article,
      categories: Array.from(merged.values()),
    };
  });
}

/* =========================================================
   HOMEPAGE
========================================================= */

export default async function HomePage() {
  const articles = await getHomepageArticles();

  // Content pools are database-driven. A story may appear in more than one
  // category when it has multiple category assignments.
  const normalArticles = articles.filter(
    (article) => article.is_photo_story !== true && article.is_visual_story !== true
  );
  const photoCandidates = articles.filter((article) => article.is_photo_story === true);
  const visualCandidates = articles.filter(
    (article) => article.is_visual_story === true && article.is_photo_story !== true
  );

  const byEditorialPriority = (a: HomepageArticle, b: HomepageArticle) => {
    const aFeatured = a.is_featured ? 1 : 0;
    const bFeatured = b.is_featured ? 1 : 0;
    if (aFeatured !== bFeatured) return bFeatured - aFeatured;
    const aTrending = a.is_trending ? 1 : 0;
    const bTrending = b.is_trending ? 1 : 0;
    if (aTrending !== bTrending) return bTrending - aTrending;
    const viewsDifference = (b.views ?? 0) - (a.views ?? 0);
    if (viewsDifference !== 0) return viewsDifference;
    return new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime();
  };
  const byNewest = (a: HomepageArticle, b: HomepageArticle) =>
    new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime();

  const featuredStories = [...normalArticles].sort(byEditorialPriority).slice(0, 5);
  const trendingArticles = [...normalArticles]
    .filter((article) => article.is_trending === true)
    .sort((a, b) => {
      const viewsDifference = (b.views ?? 0) - (a.views ?? 0);
      return viewsDifference || byNewest(a, b);
    })
    .slice(0, 4);
  const latestArticles = [...normalArticles].sort(byNewest).slice(0, 6);
  const mostReadArticles = [...normalArticles]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0) || byNewest(a, b))
    .slice(0, 5);

  // Discover category sections from live article-category assignments.
  const categoryMap = new Map<string, CategoryInfo>();
  for (const article of articles) {
    for (const category of getCategoryRelations(article.categories)) {
      if (!category?.name || !category?.slug) continue;
      const slug = category.slug.toLowerCase();
      if (!categoryMap.has(slug)) categoryMap.set(slug, { name: category.name, slug });
    }
  }

  const categorySections = Array.from(categoryMap.values())
    .map((category) => {
      const categoryArticles = articles
        .filter((article) => getCategoryRelations(article.categories).some(
          (item) => item.slug?.toLowerCase() === category.slug
        ))
        .sort((a, b) => {
          const aTrending = a.is_trending ? 1 : 0;
          const bTrending = b.is_trending ? 1 : 0;
          if (aTrending !== bTrending) return bTrending - aTrending;
          const viewsDifference = (b.views ?? 0) - (a.views ?? 0);
          return viewsDifference || byNewest(a, b);
        })
        .slice(0, 8);
      return { ...category, articles: categoryArticles };
    })
    .filter((section) => section.articles.length > 0)
    .sort((a, b) => {
      // Most active categories appear first; names break ties consistently.
      if (a.articles.length !== b.articles.length) return b.articles.length - a.articles.length;
      return a.name.localeCompare(b.name);
    });

  const dailyArticles = [...normalArticles]
    .filter((article) => article.is_daily === true)
    .sort(byNewest)
    .slice(0, 3);
  const photoStories = [...photoCandidates].sort(byNewest).slice(0, 4);
  const visualStories = [...visualCandidates].sort(byNewest).slice(0, 4);

  return (
    <main
      id="main-content"
      className="min-h-screen overflow-x-clip bg-[#F7F6F2] pb-24 font-sans text-[#171717] antialiased xl:pb-0"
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

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Most-read ranking is calculated from the live database view count. */}
      {mostReadArticles.length > 0 && <MostReadModule articles={mostReadArticles} />}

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

function MostReadModule({ articles }: { articles: HomepageArticle[] }) {
  return (
    <section className="border-b border-black/10 bg-white">
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <SectionHeading eyebrow="Reader activity · Live ranking" title="Most Read" href="/trending" linkText="Explore Trending" />
        {articles.length ? (
          <div className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {articles.map((article, index) => (
              <Link key={article.id} href={`/story/${article.slug}`} className="group flex min-w-0 gap-3 border-b border-black/10 py-3 first:pt-0">
                <span className="w-7 shrink-0 font-sans text-2xl font-black text-black/20">{String(index + 1).padStart(2, "0")}</span>
                <div className="relative h-[82px] w-[92px] shrink-0 overflow-hidden bg-[#E5E5E5]">
                  <SafeImage src={article.cover_image_url} alt={article.title} fill quality={75} className="object-cover" sizes="92px" />
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#C52B32]">{getRelation(article.categories)?.name ?? "Latest"}{article.views ? ` · ${article.views.toLocaleString("en-IN")} reads` : ""}</p>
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

/* =========================================================
   TOP STORIES — LEAD + FOUR SUPPORTING STORIES
========================================================= */


function TopStoriesSection({
  articles,
}: {
  articles: HomepageArticle[];
}) {
  const [lead, ...supporting] = articles;
  const leadCategory = getRelation(lead?.categories);

  return (
    <section className="border-b border-[#D8D5CE] bg-[#F4F2ED]">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-5 sm:px-5 sm:py-7 lg:px-7 lg:py-9">
        <div className="mb-4 flex items-end justify-between gap-3 border-b-2 border-[#171717] pb-3 sm:mb-5">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.24em] text-[#C9232C] sm:text-[9px]">TNA / The daily edition</p>
            <h1 className="mt-1 font-serif text-[30px] font-black leading-[0.98] tracking-[-0.045em] sm:text-[38px] lg:text-[44px]">The stories that <span className="text-[#C9232C]">matter.</span></h1>
          </div>
          <Link href="/latest" className="mb-1 shrink-0 border-b border-[#C9232C] pb-1 text-[8px] font-black uppercase tracking-[0.12em] sm:text-[9px]">All coverage ↗</Link>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
          {lead && (
            <article className="group min-w-0 lg:col-span-7">
              <Link href={`/story/${lead.slug}`} className="block">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#D9D6CF] sm:aspect-[16/9] lg:aspect-[1.48/1]">
                  <SafeImage src={lead.cover_image_url} alt={lead.title} fill priority quality={90} className="object-cover transition-transform duration-700 group-hover:scale-[1.035]" sizes="(max-width: 1024px) 100vw, 58vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6 lg:p-7">
                    {leadCategory?.name && <span className="inline-block border-l-[3px] border-[#E23A43] bg-black/55 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.16em]">{leadCategory.name}</span>}
                    <h2 className="mt-2 max-w-3xl font-serif text-[25px] font-black leading-[1.04] tracking-[-0.035em] sm:text-[34px] lg:text-[40px]">{lead.title}</h2>
                    {lead.subtitle && <p className="mt-2 hidden max-w-2xl text-[12px] leading-[1.5] text-white/75 sm:block sm:text-[13px]">{lead.subtitle}</p>}
                    <ArticleMeta article={lead} light />
                  </div>
                </div>
              </Link>
            </article>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-[#D5D1C8]">
            {supporting.slice(0, 4).map((article, index) => {
              const category = getRelation(article.categories);
              return (
                <article key={article.id} className="group min-w-0 border border-[#E2DED6] bg-white p-2.5 lg:border-0 lg:bg-transparent lg:px-0 lg:py-3 first:lg:pt-0 last:lg:pb-0">
                  <Link href={`/story/${article.slug}`} className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[112px_minmax(0,1fr)] lg:grid-cols-[116px_minmax(0,1fr)]">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#DDD9D1]">
                      <SafeImage src={article.cover_image_url} alt={article.title} fill quality={82} className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="116px" />
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1 text-[7px] font-black uppercase tracking-[0.15em] text-[#C9232C]">{category?.name ?? "Latest"}</p>
                      <h3 className="line-clamp-3 font-sans text-[13px] font-extrabold leading-[1.2] tracking-[-0.02em] group-hover:text-[#C9232C] sm:text-[14px] lg:text-[15px]">{article.title}</h3>
                      <p className="mt-1.5 text-[7px] font-bold uppercase tracking-wider text-[#888]">{article.published_at ? formatDate(article.published_at) : `Story ${index + 2}`}</p>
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
  const [lead, ...rest] = category.articles;
  const special = rest.slice(0, 4);
  const more = rest.slice(4, 7);
  const slug = category.slug.toLowerCase();
  const isCulture = ["entertainment", "movies", "movie-reviews", "film", "culture"].includes(slug);
  const isSport = ["sports", "sport", "cricket"].includes(slug);
  const isWorld = ["world", "international", "global"].includes(slug);
  const dark = false;

  if (isWorld) {
    return (
      <section className="border-b border-[#D7DDE4] bg-[#EEF1F4]">
        <div className="mx-auto max-w-[1340px] px-3 py-6 sm:px-5 sm:py-8 lg:px-7">
          <SectionHeading eyebrow="Across borders" title={category.name} href={`/category/${category.slug}`} linkText={`More ${category.name}`} />
          <WorldCategoryLayout leadArticle={lead} stories={special} />
        </div>
      </section>
    );
  }

  if (isCulture) {
    const cultureArticles = category.articles;
    return (
      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-[1340px] px-3 py-6 sm:px-5 sm:py-8 lg:px-7">
          <div className="mb-4 flex items-center gap-3 border-b border-[#D9D6CF] pb-2.5">
            <h2 className="shrink-0 font-sans text-[24px] font-black tracking-[-0.045em] text-[#171717] sm:text-[29px]">
              {category.name}<span className="ml-2 text-[#C9232C]">›</span>
            </h2>
            <span className="h-px flex-1 bg-[#D9D6CF]" />
            <Link href={`/category/${category.slug}`} className="shrink-0 text-[8px] font-black uppercase tracking-wider text-[#C9232C] hover:text-black">More stories ↗</Link>
          </div>
          <div className={`grid grid-cols-1 gap-4 ${cultureArticles.length === 1 ? "lg:grid-cols-1" : cultureArticles.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {cultureArticles.slice(0, 3).map((article, articleIndex) => (
              <Link key={article.id} href={`/story/${article.slug}`} className={`group min-w-0 border border-[#E8E5DE] bg-white shadow-[0_3px_12px_rgba(20,20,20,0.055)] transition-shadow hover:shadow-[0_10px_26px_rgba(20,20,20,0.11)] ${cultureArticles.length === 1 ? "grid grid-cols-1 sm:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]" : ""}`}>
                <div className="relative aspect-[16/9] overflow-hidden bg-[#E4E1DA]">
                  <SafeImage src={article.cover_image_url} alt={article.title} fill quality={86} className="object-cover transition-transform duration-500 group-hover:scale-[1.035]" sizes={cultureArticles.length === 1 ? "(max-width: 640px) 100vw, 65vw" : "(max-width: 640px) 100vw, 33vw"} />
                </div>
                <div className="p-3 sm:p-4">
                  <p className="mb-1.5 text-[8px] font-black uppercase tracking-[0.14em] text-[#C9232C]">{getRelation(article.categories)?.name ?? category.name}</p>
                  <h3 className="font-serif text-[17px] font-bold leading-[1.22] text-[#171717] transition-colors group-hover:text-[#C9232C] sm:text-[19px]">{article.title}</h3>
                  {article.subtitle && <p className="mt-2 line-clamp-2 text-[11px] leading-[1.5] text-black/55">{article.subtitle}</p>}
                  <ArticleMeta article={article} />
                </div>
              </Link>
            ))}
          </div>
          {cultureArticles.length > 3 && (
            <div className="mt-4 grid grid-cols-1 gap-x-5 border-t border-[#E1DED6] sm:grid-cols-2 lg:grid-cols-3">
              {cultureArticles.slice(3).map((article) => (
                <Link key={article.id} href={`/story/${article.slug}`} className="border-b border-[#E1DED6] py-3 font-serif text-[14px] font-bold leading-[1.25] text-[#171717] hover:text-[#C9232C]">{article.title}</Link>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (isSport) {
    return (
      <section className="border-b border-black/10 bg-[#FAFAF8]">
        <div className="mx-auto max-w-[1340px] px-3 py-6 sm:px-5 sm:py-8 lg:px-7">
          <div className="mb-4 flex items-center justify-between border-b border-black/15 pb-2">
            <h2 className="text-[12px] font-black uppercase tracking-[0.18em]">{category.name}<span className="ml-2 text-[#C9232C]">›</span></h2>
            <Link href={`/category/${category.slug}`} className="text-[8px] font-black uppercase tracking-wider text-black/55">All {category.name} ↗</Link>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Link href={`/story/${lead.slug}`} className="group lg:col-span-5">
              <h3 className="font-serif text-[22px] font-bold leading-[1.12] group-hover:text-[#C9232C] sm:text-[28px]">{lead.title}</h3>
              {lead.subtitle && <p className="mt-2 text-[12px] leading-relaxed text-black/60">{lead.subtitle}</p>}
              <ArticleMeta article={lead} />
            </Link>
            <div className="grid grid-cols-2 gap-2 lg:col-span-7">
              <Link href={`/story/${lead.slug}`}><div className="relative aspect-[4/3] overflow-hidden"><SafeImage src={lead.cover_image_url} alt={lead.title} fill className="object-cover" sizes="40vw" /></div></Link>
              {special[0] && <Link href={`/story/${special[0].slug}`}><div className="relative aspect-[4/3] overflow-hidden"><SafeImage src={special[0].cover_image_url} alt={special[0].title} fill className="object-cover" sizes="40vw" /></div></Link>}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-x-5 border-t border-black/15 sm:grid-cols-2">{special.slice(1).map((article) => <Link key={article.id} href={`/story/${article.slug}`} className="border-b border-black/10 py-3 font-serif text-[15px] font-bold leading-[1.22] hover:text-[#C9232C]">{article.title}</Link>)}</div>
        </div>
      </section>
    );
  }

  return (
    <section className={`border-b border-black/10 ${dark ? "bg-[#202020] text-white" : index % 2 ? "bg-[#F7F6F2] text-[#171717]" : "bg-white text-[#171717]"}`}>
      <div className="mx-auto max-w-[1340px] px-3 py-6 sm:px-5 sm:py-8 lg:px-7">
        <div className={`mb-4 flex items-end justify-between gap-3 border-b pb-3 ${dark ? "border-white/20" : "border-black/15"}`}>
          <div>
            <p className={`mb-1 text-[8px] font-black uppercase tracking-[0.2em] ${dark ? "text-[#F06A70]" : "text-[#C9232C]"}`}>The TNA desk / {String(index + 1).padStart(2, "0")}</p>
            <h2 className="font-sans text-[25px] font-black leading-none tracking-[-0.04em] sm:text-[31px]">{category.name}</h2>
          </div>
          <Link href={`/category/${category.slug}`} className={`shrink-0 text-[8px] font-black uppercase tracking-wider ${dark ? "text-white/65 hover:text-white" : "text-black/55 hover:text-[#C9232C]"}`}>Explore section ↗</Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-5">
          <Link href={`/story/${lead.slug}`} className="group min-w-0 border border-[#E8E5DE] bg-white p-2 shadow-[0_3px_12px_rgba(20,20,20,0.055)] lg:col-span-5">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#DAD7D0]">
              <SafeImage src={lead.cover_image_url} alt={lead.title} fill quality={86} className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" sizes="(max-width: 1024px) 100vw, 42vw" />
            </div>
            <p className={`mt-2 text-[8px] font-black uppercase tracking-wider ${dark ? "text-[#F06A70]" : "text-[#C9232C]"}`}>{getRelation(lead.categories)?.name ?? category.name}</p>
            <h3 className={`font-serif text-[21px] font-bold leading-[1.13] group-hover:text-[#E44A51] sm:text-[25px] ${dark ? "text-white" : "text-[#171717]"}`}>{lead.title}</h3>
            {lead.subtitle && <p className={`mt-2 line-clamp-2 text-[12px] leading-[1.5] ${dark ? "text-white/60" : "text-black/55"}`}>{lead.subtitle}</p>}
            <ArticleMeta article={lead} light={dark} />
          </Link>

          <div className="min-w-0 self-start content-start grid grid-cols-1 gap-x-4 gap-y-0 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {special.map((article, i) => (
              <Link key={article.id} href={`/story/${article.slug}`} className={`group grid grid-cols-[minmax(0,1fr)_88px] gap-3 border-b bg-white px-2 py-3 shadow-[0_2px_8px_rgba(20,20,20,0.035)] first:pt-2 ${dark ? "border-white/15" : "border-black/10"}`}>
                <div className="min-w-0">
                  <p className={`mb-1 text-[7px] font-black uppercase tracking-wider ${dark ? "text-[#F06A70]" : "text-[#C9232C]"}`}>{getRelation(article.categories)?.name ?? category.name}</p>
                  <h3 className={`line-clamp-3 font-serif text-[14px] font-bold leading-[1.2] group-hover:text-[#E44A51] sm:text-[15px] ${dark ? "text-white" : "text-[#171717]"}`}>{article.title}</h3>
                  <p className={`mt-1.5 text-[7px] font-bold uppercase tracking-wider ${dark ? "text-white/40" : "text-black/40"}`}>{article.published_at ? formatDate(article.published_at) : `Story ${i + 2}`}</p>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#DAD7D0]"><SafeImage src={article.cover_image_url} alt={article.title} fill className="object-cover" sizes="88px" /></div>
              </Link>
            ))}
          </div>

          {more.length > 0 && (
            <aside className={`self-start border-t-[3px] p-3 lg:col-span-3 lg:border-t-[3px] ${dark ? "border-[#E0444B] bg-white/5" : "border-[#C9232C] bg-[#F8EDEF]"}`}>
              <p className={`mb-2 text-[8px] font-black uppercase tracking-[0.17em] ${dark ? "text-[#F06A70]" : "text-[#C9232C]"}`}>More from {category.name}</p>
              {more.map((article) => <Link key={article.id} href={`/story/${article.slug}`} className={`block border-b py-3 font-serif text-[14px] font-bold leading-[1.25] last:border-0 ${dark ? "border-white/15 text-white hover:text-[#FF858A]" : "border-black/10 text-[#171717] hover:text-[#C9232C]"}`}>{article.title}</Link>)}
            </aside>
          )}
        </div>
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
    <article className={`group min-w-0 overflow-hidden border-b transition-colors duration-300 ${dark ? "border-white/15 bg-[#222]" : "border-[#E1DED6] bg-white"}`}>
      <Link href={`/story/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E8E3]">
          <SafeImage src={article.cover_image_url} alt={article.title} fill quality={82} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" dark={dark} />
        </div>
        <div className="px-2.5 py-3 sm:px-3">
          {category?.name && <p className="mb-2 text-[8px] font-extrabold uppercase tracking-[0.16em] text-[#C52B32]">{category.name}</p>}
          <h3 className={`line-clamp-3 font-serif text-[14px] font-bold leading-[1.22] tracking-[-0.015em] transition-colors group-hover:text-[#C52B32] sm:text-[16px] ${dark ? "text-white" : "text-[#17191D]"}`}>{article.title}</h3>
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
            {article.published_at ? formatDate(article.published_at) : "Latest story"}
            {article.reading_time ? ` · ${article.reading_time} min read` : ""}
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
  light = false,
}: {
  article: HomepageArticle;
  author?: string;
  light?: boolean;
}) {
  return (
    <div className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] ${light ? "text-white/60" : "text-black/45"}`}>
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

