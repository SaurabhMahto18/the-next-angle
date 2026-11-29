import type { Metadata } from "next";
import Link from "next/link";

import SafeImage from "@/app/SafeImage";
import { createClient } from "@/lib/supabase/server";

const baseUrl = "https://thenextangle.vercel.app";

export const metadata: Metadata = {
  title: "The Next Angle | See The Story Differently",
  description:
    "The Next Angle brings India news, global stories, ideas, explainers and perspectives with a different angle. Go beyond the headline and see the story differently.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: baseUrl,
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
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

/* =========================================================
   TYPES & HELPERS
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

function getRelation(
  value: Relation | Relation[] | null | undefined
): Relation | null {
  if (!value) return null;
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

function getCategoryRelations(
  value: Relation | Relation[] | null | undefined
): Relation[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  return [value];
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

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
    .limit(200);

  if (error) {
    console.error("Failed to fetch homepage articles:", {
      message: error.message,
      code: error.code,
    });
    return [];
  }

  const rows = (data ?? []) as unknown as HomepageArticle[];
  if (rows.length === 0) return [];

  const articleIds = rows.map((article) => article.id);
  const { data: assignments, error: assignmentError } = await supabase
    .from("article_categories")
    .select("article_id, category_id")
    .in("article_id", articleIds);

  if (assignmentError) {
    console.error("Failed to fetch article category assignments:", {
      message: assignmentError.message,
      code: assignmentError.code,
    });
    return rows;
  }

  const categoryIds = Array.from(
    new Set((assignments ?? []).map((row) => row.category_id).filter(Boolean))
  );

  if (categoryIds.length === 0) return rows;

  const { data: categoryRows, error: categoryError } = await supabase
    .from("categories")
    .select("id, name, slug")
    .in("id", categoryIds);

  if (categoryError) {
    console.error("Failed to fetch homepage categories:", {
      message: categoryError.message,
      code: categoryError.code,
    });
    return rows;
  }

  const categoryById = new Map(
    (categoryRows ?? []).map((category) => [category.id, category])
  );
  const categoriesByArticle = new Map<string, Relation[]>();

  for (const assignment of assignments ?? []) {
    const category = categoryById.get(assignment.category_id);
    if (!category?.name || !category?.slug) continue;

    const existing = categoriesByArticle.get(assignment.article_id) ?? [];
    existing.push({ name: category.name, slug: category.slug });
    categoriesByArticle.set(assignment.article_id, existing);
  }

  return rows.map((article) => {
    const merged = new Map<string, Relation>();

    for (const category of getCategoryRelations(article.categories)) {
      if (category?.slug) merged.set(category.slug.toLowerCase(), category);
    }

    for (const category of categoriesByArticle.get(article.id) ?? []) {
      merged.set(category.slug.toLowerCase(), category);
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

  const normalArticles = articles.filter(
    (article) => article.is_photo_story !== true && article.is_visual_story !== true
  );
  const photoCandidates = articles.filter(
    (article) => article.is_photo_story === true
  );
  const visualCandidates = articles.filter(
    (article) =>
      article.is_visual_story === true && article.is_photo_story !== true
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
    return (
      new Date(b.published_at ?? 0).getTime() -
      new Date(a.published_at ?? 0).getTime()
    );
  };

  const byNewest = (a: HomepageArticle, b: HomepageArticle) =>
    new Date(b.published_at ?? 0).getTime() -
    new Date(a.published_at ?? 0).getTime();

  const featuredStories = [...normalArticles]
    .sort(byEditorialPriority)
    .slice(0, 5);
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

  const categoryMap = new Map<string, CategoryInfo>();
  const articlesByCategory = new Map<string, HomepageArticle[]>();

  for (const article of articles) {
    for (const category of getCategoryRelations(article.categories)) {
      if (!category?.name || !category?.slug) continue;

      const slug = category.slug.toLowerCase();

      if (!categoryMap.has(slug)) {
        categoryMap.set(slug, { name: category.name, slug });
      }

      const categoryArticles = articlesByCategory.get(slug) ?? [];
      categoryArticles.push(article);
      articlesByCategory.set(slug, categoryArticles);
    }
  }

  const categorySections = Array.from(categoryMap.values())
    .map((category) => {
      const categoryArticles = articlesByCategory.get(category.slug) ?? [];

      categoryArticles.sort((a, b) => {
        const trendingDifference =
          Number(Boolean(b.is_trending)) - Number(Boolean(a.is_trending));
        if (trendingDifference !== 0) return trendingDifference;

        const viewsDifference = (b.views ?? 0) - (a.views ?? 0);
        return viewsDifference || byNewest(a, b);
      });

      return {
        ...category,
        articles: categoryArticles.slice(0, 8),
      };
    })
    .filter((section) => section.articles.length > 0)
    .sort((a, b) => {
      if (a.articles.length !== b.articles.length) {
        return b.articles.length - a.articles.length;
      }
      return a.name.localeCompare(b.name);
    });

  const dailyArticles = [...normalArticles]
    .filter((article) => article.is_daily === true)
    .sort(byNewest)
    .slice(0, 3);
  const photoStories = [...photoCandidates].sort(byNewest).slice(0, 4);
  const visualStories = [...visualCandidates].sort(byNewest).slice(0, 4);

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: "The Next Angle",
    url: baseUrl,
    description: "See the story differently.",
    inLanguage: "en-IN",
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
  };

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": `${baseUrl}/#organization`,
    name: "The Next Angle",
    url: baseUrl,
    logo: {
      "@type": "ImageObject",
      url: `${baseUrl}/opengraph-image`,
      width: 1200,
      height: 630,
    },
    description:
      "The Next Angle is an independent digital news and editorial platform focused on stories, context, ideas and perspectives.",
  };

  return (
    <main
      id="main-content"
      className="min-h-screen overflow-x-clip bg-[#F7F6F2] pb-24 font-sans text-[#171717] antialiased xl:pb-0"
    >
      {featuredStories.length > 0 ? (
        <TopStoriesSection articles={featuredStories.slice(0, 5)} />
      ) : (
        <section className="border-b border-black/10 bg-[#F5F6F8]">
          <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6 lg:px-8">
            <EmptyState />
          </div>
        </section>
      )}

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
                <EditorialCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </section>
      )}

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
                <EditorialCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </section>
      )}

      {categorySections.map((section, index) => (
        <CategoryEditorialSection
          key={section.slug}
          category={section}
          index={index}
        />
      ))}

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
                <EditorialCard key={article.id} article={article} dark />
              ))}
            </div>
          </div>
        </section>
      )}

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

      {mostReadArticles.length > 0 && (
        <MostReadModule articles={mostReadArticles} />
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}

/* =========================================================
   UI COMPONENTS
========================================================= */

function EmptyState() {
  return (
    <div className="flex min-h-[160px] items-center justify-center border border-dashed border-black/15 bg-white px-5 text-center">
      <div>
        <p className="font-serif text-lg font-bold text-[#292929]">
          Stories Coming Soon
        </p>
        <p className="mt-1 text-xs text-[#777]">
          Published articles will appear here shortly.
        </p>
      </div>
    </div>
  );
}

function ModuleEmptyState({ label }: { label: string }) {
  return (
    <div className="flex min-h-[150px] items-center justify-center border border-dashed border-black/15 bg-white px-5 text-center">
      <div>
        <p className="font-serif text-lg font-bold text-[#292929]">{label}</p>
        <p className="mt-1 text-xs text-[#777]">
          Stories will appear here when published.
        </p>
      </div>
    </div>
  );
}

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
    <div
      className={`flex items-end justify-between gap-3 border-b pb-3 ${
        inverse ? "border-white/20" : "border-black/15"
      }`}
    >
      <div>
        <p
          className={`mb-1 text-[8px] font-black uppercase tracking-[0.2em] ${
            inverse ? "text-[#F06A70]" : "text-[#C9232C]"
          }`}
        >
          {eyebrow}
        </p>
        <h2 className="font-sans text-[24px] font-black leading-none tracking-[-0.04em] sm:text-[30px]">
          {title}
        </h2>
      </div>
      <Link
        href={href}
        className={`shrink-0 text-[8px] font-black uppercase tracking-wider ${
          inverse
            ? "text-white/70 hover:text-white"
            : "text-black/60 hover:text-[#C9232C]"
        }`}
      >
        {linkText} ↗
      </Link>
    </div>
  );
}

function ArticleMeta({
  article,
  light = false,
}: {
  article: HomepageArticle;
  light?: boolean;
}) {
  const author = getRelation(article.authors);
  const dateLabel = article.published_at ? formatDate(article.published_at) : "";

  return (
    <div
      className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-medium ${
        light ? "text-white/75" : "text-black/55"
      }`}
    >
      {author?.name && <span>By {author.name}</span>}
      {author?.name && dateLabel && <span>·</span>}
      {dateLabel && <span>{dateLabel}</span>}
      {article.reading_time ? (
        <>
          <span>·</span>
          <span>{article.reading_time} min read</span>
        </>
      ) : null}
    </div>
  );
}

function EditorialCard({
  article,
  dark = false,
}: {
  article: HomepageArticle;
  dark?: boolean;
}) {
  const category = getRelation(article.categories);

  return (
    <article
      className={`group flex min-w-0 flex-col border ${
        dark
          ? "border-white/15 bg-[#222222] text-white"
          : "border-[#E6E3DC] bg-white text-[#171717]"
      }`}
    >
      <Link href={`/story/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E5E5E5]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={82}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
          />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-3">
        {category?.name && (
          <p
            className={`mb-1 text-[8px] font-black uppercase tracking-[0.15em] ${
              dark ? "text-[#F06A70]" : "text-[#C9232C]"
            }`}
          >
            {category.name}
          </p>
        )}
        <Link href={`/story/${article.slug}`}>
          <h3
            className={`line-clamp-2 font-serif text-[15px] font-bold leading-[1.25] sm:text-[17px] ${
              dark
                ? "text-white group-hover:text-[#F06A70]"
                : "text-[#171717] group-hover:text-[#C9232C]"
            }`}
          >
            {article.title}
          </h3>
        </Link>
        {article.subtitle && (
          <p
            className={`mt-1.5 line-clamp-2 text-[11px] leading-[1.45] ${
              dark ? "text-white/65" : "text-black/60"
            }`}
          >
            {article.subtitle}
          </p>
        )}
        <div className="mt-auto pt-2">
          <ArticleMeta article={article} light={dark} />
        </div>
      </div>
    </article>
  );
}

function VisualStoryCard({
  article,
  type,
}: {
  article: HomepageArticle;
  type: "photo" | "visual";
}) {
  const category = getRelation(article.categories);

  return (
    <Link
      href={`/story/${article.slug}`}
      className="group flex min-w-0 flex-col border border-[#E2DFD7] bg-white"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#E5E5E5]">
        <SafeImage
          src={article.cover_image_url}
          alt={article.title}
          fill
          quality={82}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 50vw, 25vw"
        />
        <span className="absolute left-2 top-2 bg-black/75 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white">
          {type === "photo" ? "Photo Story" : "Visual Story"}
        </span>
      </div>
      <div className="p-3">
        <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#C9232C]">
          {category?.name ?? "Editorial"}
        </p>
        <h3 className="mt-1 line-clamp-2 font-serif text-[15px] font-bold leading-[1.25] text-[#171717] group-hover:text-[#C9232C]">
          {article.title}
        </h3>
      </div>
    </Link>
  );
}

function WorldCategoryLayout({
  leadArticle,
  stories,
}: {
  leadArticle?: HomepageArticle;
  stories: HomepageArticle[];
}) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
      {leadArticle && (
        <Link
          href={`/story/${leadArticle.slug}`}
          className="group border border-[#D7DDE4] bg-white p-3 lg:col-span-6"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-[#E5E5E5]">
            <SafeImage
              src={leadArticle.cover_image_url}
              alt={leadArticle.title}
              fill
              quality={85}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <h3 className="mt-3 font-serif text-[20px] font-bold leading-[1.2] text-[#171717] group-hover:text-[#C9232C]">
            {leadArticle.title}
          </h3>
          {leadArticle.subtitle && (
            <p className="mt-1.5 line-clamp-2 text-[12px] text-black/60">
              {leadArticle.subtitle}
            </p>
          )}
          <ArticleMeta article={leadArticle} />
        </Link>
      )}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-6">
        {stories.map((item) => (
          <Link
            key={item.id}
            href={`/story/${item.slug}`}
            className="group border border-[#D7DDE4] bg-white p-3 transition-colors hover:border-[#C9232C]"
          >
            <h4 className="line-clamp-2 font-serif text-[14px] font-bold leading-[1.3] text-[#171717] group-hover:text-[#C9232C]">
              {item.title}
            </h4>
            <ArticleMeta article={item} />
          </Link>
        ))}
      </div>
    </div>
  );
}

function MostReadModule({ articles }: { articles: HomepageArticle[] }) {
  return (
    <section className="border-b border-black/10 bg-white">
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <SectionHeading
          eyebrow="Reader activity · Live ranking"
          title="Most Read"
          href="/trending"
          linkText="Explore Trending"
        />
        {articles.length ? (
          <div className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {articles.map((article, index) => (
              <Link
                key={article.id}
                href={`/story/${article.slug}`}
                className="group flex min-w-0 gap-3 border-b border-black/10 py-3 first:pt-0"
              >
                <span className="w-7 shrink-0 font-sans text-2xl font-black text-black/20">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="relative h-[82px] w-[92px] shrink-0 overflow-hidden bg-[#E5E5E5]">
                  <SafeImage
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    quality={75}
                    className="object-cover"
                    sizes="92px"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#C52B32]">
                    {getRelation(article.categories)?.name ?? "Latest"}
                    {article.views
                      ? ` · ${article.views.toLocaleString("en-IN")} reads`
                      : ""}
                  </p>
                  <h3 className="mt-1 line-clamp-2 font-serif text-[15px] font-bold leading-[1.25] text-[#171717] group-hover:text-[#C52B32]">
                    {article.title}
                  </h3>
                  {article.subtitle && (
                    <p className="mt-1 line-clamp-2 text-[11px] leading-[1.4] text-[#707070]">
                      {article.subtitle}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <ModuleEmptyState label="Most Read" />
          </div>
        )}
      </div>
    </section>
  );
}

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
            <p className="text-[8px] font-black uppercase tracking-[0.24em] text-[#C9232C] sm:text-[9px]">
              TNA / The daily edition
            </p>
            <h1 className="mt-1 font-serif text-[30px] font-black leading-[0.98] tracking-[-0.045em] sm:text-[38px] lg:text-[44px]">
              The stories that <span className="text-[#C9232C]">matter.</span>
            </h1>
          </div>
          <Link
            href="/latest"
            className="mb-1 shrink-0 border-b border-[#C9232C] pb-1 text-[8px] font-black uppercase tracking-[0.12em] sm:text-[9px]"
          >
            All coverage ↗
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
          {lead && (
            <article className="group min-w-0 lg:col-span-7">
              <Link href={`/story/${lead.slug}`} className="block">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#D9D6CF] sm:aspect-[16/9] lg:aspect-[1.48/1]">
                  <SafeImage
                    src={lead.cover_image_url}
                    alt={lead.title}
                    fill
                    priority
                    quality={90}
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6 lg:p-7">
                    {leadCategory?.name && (
                      <span className="inline-block border-l-[3px] border-[#E23A43] bg-black/55 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.16em]">
                        {leadCategory.name}
                      </span>
                    )}
                    <h2 className="mt-2 max-w-3xl font-serif text-[25px] font-black leading-[1.04] tracking-[-0.035em] sm:text-[34px] lg:text-[40px]">
                      {lead.title}
                    </h2>
                    {lead.subtitle && (
                      <p className="mt-2 hidden max-w-2xl text-[12px] leading-[1.5] text-white/75 sm:block sm:text-[13px]">
                        {lead.subtitle}
                      </p>
                    )}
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
                <article
                  key={article.id}
                  className="group min-w-0 border border-[#E2DED6] bg-white p-2.5 lg:border-0 lg:bg-transparent lg:px-0 lg:py-3 first:lg:pt-0 last:lg:pb-0"
                >
                  <Link
                    href={`/story/${article.slug}`}
                    className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[112px_minmax(0,1fr)] lg:grid-cols-[116px_minmax(0,1fr)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#DDD9D1]">
                      <SafeImage
                        src={article.cover_image_url}
                        alt={article.title}
                        fill
                        quality={82}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="116px"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1 text-[7px] font-black uppercase tracking-[0.15em] text-[#C9232C]">
                        {category?.name ?? "Latest"}
                      </p>
                      <h3 className="line-clamp-3 font-sans text-[13px] font-extrabold leading-[1.2] tracking-[-0.02em] group-hover:text-[#C9232C] sm:text-[14px] lg:text-[15px]">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 text-[7px] font-bold uppercase tracking-wider text-[#888]">
                        {article.published_at
                          ? formatDate(article.published_at)
                          : `Story ${index + 2}`}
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

function CategoryEditorialSection({
  category,
  index,
}: {
  category: CategoryInfo & { articles: HomepageArticle[] };
  index: number;
}) {
  const [lead, ...rest] = category.articles;
  if (!lead) return null;

  const special = rest.slice(0, 4);
  const more = rest.slice(4, 7);
  const slug = category.slug.toLowerCase();
  const isCulture = [
    "entertainment",
    "movies",
    "movie-reviews",
    "film",
    "culture",
  ].includes(slug);
  const isSport = ["sports", "sport", "cricket"].includes(slug);
  const isWorld = ["world", "international", "global"].includes(slug);

  if (isWorld) {
    return (
      <section className="border-b border-[#D7DDE4] bg-[#EEF1F4]">
        <div className="mx-auto max-w-[1340px] px-3 py-6 sm:px-5 sm:py-8 lg:px-7">
          <SectionHeading
            eyebrow="Across borders"
            title={category.name}
            href={`/category/${category.slug}`}
            linkText={`More ${category.name}`}
          />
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
              {category.name}
              <span className="ml-2 text-[#C9232C]">›</span>
            </h2>
            <span className="h-px flex-1 bg-[#D9D6CF]" />
            <Link
              href={`/category/${category.slug}`}
              className="shrink-0 text-[8px] font-black uppercase tracking-wider text-[#C9232C] hover:text-black"
            >
              More stories ↗
            </Link>
          </div>
          <div
            className={`grid grid-cols-1 gap-4 ${
              cultureArticles.length === 1
                ? "lg:grid-cols-1"
                : cultureArticles.length === 2
                ? "sm:grid-cols-2"
                : "sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {cultureArticles.slice(0, 3).map((article) => (
              <Link
                key={article.id}
                href={`/story/${article.slug}`}
                className={`group min-w-0 border border-[#E8E5DE] bg-white shadow-[0_3px_12px_rgba(20,20,20,0.055)] transition-shadow hover:shadow-[0_10px_26px_rgba(20,20,20,0.11)] ${
                  cultureArticles.length === 1
                    ? "grid grid-cols-1 sm:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]"
                    : ""
                }`}
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#E4E1DA]">
                  <SafeImage
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    quality={86}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                    sizes={
                      cultureArticles.length === 1
                        ? "(max-width: 640px) 100vw, 65vw"
                        : "(max-width: 640px) 100vw, 33vw"
                    }
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <p className="mb-1.5 text-[8px] font-black uppercase tracking-[0.14em] text-[#C9232C]">
                    {getRelation(article.categories)?.name ?? category.name}
                  </p>
                  <h3 className="font-serif text-[17px] font-bold leading-[1.22] text-[#171717] transition-colors group-hover:text-[#C9232C] sm:text-[19px]">
                    {article.title}
                  </h3>
                  {article.subtitle && (
                    <p className="mt-2 line-clamp-2 text-[11px] leading-[1.5] text-black/55">
                      {article.subtitle}
                    </p>
                  )}
                  <ArticleMeta article={article} />
                </div>
              </Link>
            ))}
          </div>
          {cultureArticles.length > 3 && (
            <div className="mt-4 grid grid-cols-1 gap-x-5 border-t border-[#E1DED6] sm:grid-cols-2 lg:grid-cols-3">
              {cultureArticles.slice(3).map((article) => (
                <Link
                  key={article.id}
                  href={`/story/${article.slug}`}
                  className="border-b border-[#E1DED6] py-3 font-serif text-[14px] font-bold leading-[1.25] text-[#171717] hover:text-[#C9232C]"
                >
                  {article.title}
                </Link>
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
            <h2 className="text-[12px] font-black uppercase tracking-[0.18em]">
              {category.name}
              <span className="ml-2 text-[#C9232C]">›</span>
            </h2>
            <Link
              href={`/category/${category.slug}`}
              className="text-[8px] font-black uppercase tracking-wider text-black/55"
            >
              All {category.name} ↗
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Link href={`/story/${lead.slug}`} className="group lg:col-span-5">
              <h3 className="font-serif text-[22px] font-bold leading-[1.12] group-hover:text-[#C9232C] sm:text-[28px]">
                {lead.title}
              </h3>
              {lead.subtitle && (
                <p className="mt-2 text-[12px] leading-relaxed text-black/60">
                  {lead.subtitle}
                </p>
              )}
              <ArticleMeta article={lead} />
            </Link>
            <div className="grid grid-cols-2 gap-2 lg:col-span-7">
              <Link href={`/story/${lead.slug}`}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={lead.cover_image_url}
                    alt={lead.title}
                    fill
                    className="object-cover"
                    sizes="40vw"
                  />
                </div>
              </Link>
              {special[0] && (
                <Link href={`/story/${special[0].slug}`}>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={special[0].cover_image_url}
                      alt={special[0].title}
                      fill
                      className="object-cover"
                      sizes="40vw"
                    />
                  </div>
                </Link>
              )}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-x-5 border-t border-black/15 sm:grid-cols-2">
            {special.slice(1).map((article) => (
              <Link
                key={article.id}
                href={`/story/${article.slug}`}
                className="border-b border-black/10 py-3 font-serif text-[15px] font-bold leading-[1.22] hover:text-[#C9232C]"
              >
                {article.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`border-b border-black/10 ${
        index % 2 ? "bg-[#F7F6F2] text-[#171717]" : "bg-white text-[#171717]"
      }`}
    >
      <div className="mx-auto max-w-[1340px] px-3 py-6 sm:px-5 sm:py-8 lg:px-7">
        <div className="mb-4 flex items-end justify-between gap-3 border-b border-black/15 pb-3">
          <div>
            <p className="mb-1 text-[8px] font-black uppercase tracking-[0.2em] text-[#C9232C]">
              The TNA desk / {String(index + 1).padStart(2, "0")}
            </p>
            <h2 className="font-sans text-[25px] font-black leading-none tracking-[-0.04em] sm:text-[31px]">
              {category.name}
            </h2>
          </div>
          <Link
            href={`/category/${category.slug}`}
            className="shrink-0 text-[8px] font-black uppercase tracking-wider text-black/55 hover:text-[#C9232C]"
          >
            Explore section ↗
          </Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-5">
          <Link
            href={`/story/${lead.slug}`}
            className="group min-w-0 border border-[#E8E5DE] bg-white p-2 shadow-[0_3px_12px_rgba(20,20,20,0.055)] lg:col-span-5"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-[#DAD7D0]">
              <SafeImage
                src={lead.cover_image_url}
                alt={lead.title}
                fill
                quality={86}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                sizes="(max-width: 1024px) 100vw, 42vw"
              />
            </div>
            <p className="mt-2 text-[8px] font-black uppercase tracking-wider text-[#C9232C]">
              {getRelation(lead.categories)?.name ?? category.name}
            </p>
            <h3 className="font-serif text-[21px] font-bold leading-[1.13] text-[#171717] group-hover:text-[#E44A51] sm:text-[25px]">
              {lead.title}
            </h3>
            {lead.subtitle && (
              <p className="mt-2 line-clamp-2 text-[12px] leading-[1.5] text-black/55">
                {lead.subtitle}
              </p>
            )}
            <ArticleMeta article={lead} />
          </Link>

          <div className="grid min-w-0 grid-cols-1 content-start gap-x-4 gap-y-0 self-start sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {special.map((article) => (
              <Link
                key={article.id}
                href={`/story/${article.slug}`}
                className="group grid grid-cols-[minmax(0,1fr)_88px] gap-3 border-b border-black/10 bg-white px-2 py-3 shadow-[0_2px_8px_rgba(20,20,20,0.04)]"
              >
                <div className="min-w-0">
                  <h4 className="line-clamp-2 font-serif text-[14px] font-bold leading-[1.22] text-[#171717] group-hover:text-[#C9232C]">
                    {article.title}
                  </h4>
                  <ArticleMeta article={article} />
                </div>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#E5E5E5]">
                  <SafeImage
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    quality={78}
                    className="object-cover"
                    sizes="88px"
                  />
                </div>
              </Link>
            ))}
          </div>

          <div className="min-w-0 border border-[#E8E5DE] bg-white p-3 lg:col-span-3">
            <p className="border-b border-black/15 pb-2 text-[9px] font-black uppercase tracking-[0.16em] text-[#C9232C]">
              More in {category.name}
            </p>
            {more.length > 0 ? (
              <div className="divide-y divide-black/10">
                {more.map((article) => (
                  <Link
                    key={article.id}
                    href={`/story/${article.slug}`}
                    className="group block py-2.5 first:pt-2 last:pb-0"
                  >
                    <h4 className="line-clamp-2 font-serif text-[13px] font-bold leading-[1.3] text-[#171717] group-hover:text-[#C9232C]">
                      {article.title}
                    </h4>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="py-3 text-xs text-black/50">
                Explore full section for more coverage.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}