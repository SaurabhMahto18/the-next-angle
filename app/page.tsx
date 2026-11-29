import type { Metadata } from "next";
import Link from "next/link";

import SafeImage from "@/app/SafeImage";
import { createClient } from "@/lib/supabase/server";

const baseUrl = "https://thenextangle.vercel.app";

export const metadata: Metadata = {
  title: "The Next Angle | Global & India News, Perspectives & Analysis",
  description:
    "The Next Angle brings global stories, India news, explainers and perspectives beyond the headline.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: baseUrl,
    siteName: "The Next Angle",
    title: "The Next Angle | Global & India News, Perspectives & Analysis",
    description:
      "Global stories, India news, explainers and perspectives beyond the headline.",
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
    title: "The Next Angle | Global & India News",
    description:
      "Global stories, India news, explainers and perspectives beyond the headline.",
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
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* =========================================================
   FETCH ARTICLES (FAST SINGLE ROUND-TRIP)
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
    .limit(28);

  if (error) {
    console.error("Failed to fetch homepage articles:", {
      message: error.message,
      code: error.code,
    });
    return [];
  }

  return (data ?? []) as unknown as HomepageArticle[];
}

/* =========================================================
   HOMEPAGE
========================================================= */

export default async function HomePage() {
  const articles = await getHomepageArticles();

  const normalArticles = articles.filter(
    (article) =>
      article.is_photo_story !== true && article.is_visual_story !== true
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
        articles: categoryArticles.slice(0, 5),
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
    description: "Global stories, India news, explainers and perspectives.",
    inLanguage: "en",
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
      "Independent digital news and editorial coverage across global affairs, India, policy, culture and analysis.",
  };

  return (
    <main
      id="main-content"
      className="min-h-screen overflow-x-clip bg-[#F6F5F1] font-sans text-[#171717] antialiased"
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
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <SectionHeading
              eyebrow="Trending Now"
              title="Top Read Stories"
              href="/trending"
              linkText="All Trending"
            />

            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
              {trendingArticles.map((article) => (
                <EditorialCard
                  key={article.id}
                  article={article}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {latestArticles.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <SectionHeading
              eyebrow="Latest Dispatches"
              title="Recent News"
              href="/latest"
              linkText="View All Latest"
            />

            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-3">
              {latestArticles.map((article) => (
                <EditorialCard
                  key={article.id}
                  article={article}
                  sizes="(max-width: 1024px) 50vw, 33vw"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {categorySections.map((section) => (
        <CategoryEditorialSection key={section.slug} category={section} />
      ))}

      {dailyArticles.length > 0 && (
        <section className="border-b border-black/10 bg-[#171717] text-white">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <SectionHeading
              eyebrow="Daily Analysis"
              title="Beyond the Headlines"
              href="/daily-angle"
              linkText="More Analysis"
              inverse
            />

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dailyArticles.map((article) => (
                <EditorialCard
                  key={article.id}
                  article={article}
                  dark
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {photoStories.length > 0 && (
        <section className="border-b border-black/10 bg-[#F5F6F8]">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <SectionHeading
              eyebrow="Photojournalism"
              title="In Frame"
              href="/photo-stories"
              linkText="All Photo Stories"
            />

            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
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
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <SectionHeading
              eyebrow="Visual Explainers"
              title="Visual Stories"
              href="/visual-stories"
              linkText="All Visual Stories"
            />

            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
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
    <div className="flex min-h-[160px] items-center justify-center rounded-[4px] border border-dashed border-black/15 bg-white px-6 text-center">
      <div>
        <p className="font-serif text-lg font-bold text-[#292929]">
          Stories Coming Soon
        </p>
        <p className="mt-1 text-xs text-[#686868]">
          Published stories will appear here shortly.
        </p>
      </div>
    </div>
  );
}

function ModuleEmptyState({ label }: { label: string }) {
  return (
    <div className="flex min-h-[150px] items-center justify-center rounded-[4px] border border-dashed border-black/15 bg-white px-6 text-center">
      <div>
        <p className="font-serif text-lg font-bold text-[#292929]">{label}</p>
        <p className="mt-1 text-xs text-[#686868]">
          Stories will appear here once published.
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
      className={`flex items-end justify-between gap-4 border-b pb-3 ${
        inverse ? "border-white/20" : "border-black/15"
      }`}
    >
      <div className="min-w-0">
        <p
          className={`mb-1 text-[10px] font-bold uppercase tracking-[0.16em] ${
            inverse ? "text-[#F06A70]" : "text-[#C9232C]"
          }`}
        >
          {eyebrow}
        </p>
        <h2 className="font-sans text-[22px] font-black leading-[1.15] tracking-[-0.025em] sm:text-[26px]">
          {title}
        </h2>
      </div>
      <Link
        href={href}
        className={`shrink-0 text-[11px] font-bold uppercase tracking-[0.06em] transition-colors ${
          inverse
            ? "text-white/80 hover:text-white"
            : "text-black/65 hover:text-[#C9232C]"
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
      className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium leading-[1.35] ${
        light ? "text-white/80" : "text-black/60"
      }`}
    >
      {author?.name && <span>{author.name}</span>}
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
  sizes,
}: {
  article: HomepageArticle;
  dark?: boolean;
  sizes: string;
}) {
  const category = getRelation(article.categories);

  return (
    <article
      className={`group flex min-w-0 flex-col rounded-[4px] border transition-colors ${
        dark
          ? "border-white/15 bg-[#222222] text-white hover:border-white/30"
          : "border-[#E6E3DC] bg-white text-[#171717] hover:border-black/25"
      }`}
    >
      <Link href={`/story/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#E5E5E5]">
          <SafeImage
            src={article.cover_image_url}
            alt={article.title}
            fill
            quality={70}
            dark={dark}
            className="object-cover"
            sizes={sizes}
          />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-3.5">
        {category?.name && (
          <p
            className={`mb-1 text-[10px] font-bold uppercase tracking-[0.14em] leading-[1.2] ${
              dark ? "text-[#F06A70]" : "text-[#C9232C]"
            }`}
          >
            {category.name}
          </p>
        )}
        <Link href={`/story/${article.slug}`}>
          <h3
            className={`line-clamp-2 min-h-[42px] font-serif text-[15px] font-bold leading-[1.3] transition-colors sm:text-[17px] ${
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
            className={`mt-1.5 line-clamp-2 text-[12px] leading-[1.5] ${
              dark ? "text-white/70" : "text-black/65"
            }`}
          >
            {article.subtitle}
          </p>
        )}
        <div className="mt-auto pt-2.5">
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
      className="group flex min-w-0 flex-col rounded-[4px] border border-[#E2DFD7] bg-white transition-colors hover:border-black/25"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#E5E5E5]">
        <SafeImage
          src={article.cover_image_url}
          alt={article.title}
          fill
          quality={70}
          className="object-cover"
          sizes="(max-width: 1024px) 50vw, 25vw"
        />
        <span className="absolute left-2.5 top-2.5 rounded-[3px] bg-black/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white">
          {type === "photo" ? "Photo" : "Visual"}
        </span>
      </div>
      <div className="p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9232C]">
          {category?.name ?? "Editorial"}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[42px] font-serif text-[15px] font-bold leading-[1.3] text-[#171717] transition-colors sm:text-[16px]">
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
          className="group rounded-[4px] border border-[#D7DDE4] bg-white p-3.5 transition-colors hover:border-black/25 lg:col-span-6"
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-[#E5E5E5]">
            <SafeImage
              src={leadArticle.cover_image_url}
              alt={leadArticle.title}
              fill
              quality={72}
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <h3 className="mt-3 font-serif text-[19px] font-bold leading-[1.25] text-[#171717] transition-colors group-hover:text-[#C9232C]">
            {leadArticle.title}
          </h3>
          {leadArticle.subtitle && (
            <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.5] text-black/65">
              {leadArticle.subtitle}
            </p>
          )}
          <ArticleMeta article={leadArticle} />
        </Link>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
        {stories.map((item) => (
          <Link
            key={item.id}
            href={`/story/${item.slug}`}
            className="group rounded-[4px] border border-[#D7DDE4] bg-white p-3.5 transition-colors hover:border-[#C9232C]"
          >
            <h4 className="line-clamp-2 min-h-[38px] font-serif text-[15px] font-bold leading-[1.3] text-[#171717] transition-colors group-hover:text-[#C9232C]">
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
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <SectionHeading
          eyebrow="Reader Favourites"
          title="Most Read"
          href="/trending"
          linkText="Explore Trending"
        />
        {articles.length ? (
          <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
            {articles.map((article, index) => (
              <Link
                key={article.id}
                href={`/story/${article.slug}`}
                className="group flex min-w-0 gap-3.5 border-b border-black/10 py-3"
              >
                <span className="w-7 shrink-0 font-sans text-xl font-black text-black/25">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="relative h-[80px] w-[96px] shrink-0 overflow-hidden rounded-[3px] bg-[#E5E5E5]">
                  <SafeImage
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    quality={70}
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C52B32]">
                    {getRelation(article.categories)?.name ?? "World"}
                    {article.views
                      ? ` · ${article.views.toLocaleString()} reads`
                      : ""}
                  </p>
                  <h3 className="mt-1 line-clamp-2 font-serif text-[15px] font-bold leading-[1.28] text-[#171717] transition-colors group-hover:text-[#C52B32]">
                    {article.title}
                  </h3>
                  {article.subtitle && (
                    <p className="mt-1 line-clamp-2 text-[12px] leading-[1.45] text-[#686868]">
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
      <div className="mx-auto w-full max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-5 flex items-end justify-between gap-3 border-b-2 border-[#171717] pb-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C9232C] sm:text-[11px]">
              Global &amp; India Edition
            </p>
            <h1 className="mt-1 font-serif text-[26px] font-black leading-[1.1] tracking-[-0.03em] sm:text-[34px] lg:text-[40px]">
              Stories that <span className="text-[#C9232C]">shape the day.</span>
            </h1>
          </div>
          <Link
            href="/latest"
            className="mb-0.5 shrink-0 border-b border-[#C9232C] pb-1 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors hover:text-[#C9232C] sm:text-[11px]"
          >
            All Coverage ↗
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
          {lead && (
            <article className="group min-w-0 lg:col-span-7">
              <Link href={`/story/${lead.slug}`} className="block">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-[#D9D6CF] sm:aspect-[16/9]">
                  <SafeImage
                    src={lead.cover_image_url}
                    alt={lead.title}
                    fill
                    priority
                    loading="eager"
                    fetchPriority="high"
                    quality={75}
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                    {leadCategory?.name && (
                      <span className="inline-block rounded-[2px] border-l-[3px] border-[#E23A43] bg-black/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]">
                        {leadCategory.name}
                      </span>
                    )}
                    <h2 className="mt-2 max-w-3xl font-serif text-[22px] font-black leading-[1.15] tracking-[-0.025em] sm:text-[30px] lg:text-[36px]">
                      {lead.title}
                    </h2>
                    {lead.subtitle && (
                      <p className="mt-2 hidden max-w-2xl text-[12px] leading-[1.5] text-white/80 sm:block sm:text-[13px]">
                        {lead.subtitle}
                      </p>
                    )}
                    <ArticleMeta article={lead} light />
                  </div>
                </div>
              </Link>
            </article>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-[#D5D1C8]">
            {supporting.slice(0, 4).map((article, index) => {
              const category = getRelation(article.categories);
              return (
                <article
                  key={article.id}
                  className="group min-w-0 rounded-[4px] border border-[#E2DED6] bg-white p-3 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-3 first:lg:pt-0 last:lg:pb-0"
                >
                  <Link
                    href={`/story/${article.slug}`}
                    className="grid grid-cols-[112px_minmax(0,1fr)] items-center gap-3.5 sm:grid-cols-[120px_minmax(0,1fr)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] bg-[#DDD9D1]">
                      <SafeImage
                        src={article.cover_image_url}
                        alt={article.title}
                        fill
                        loading="eager"
                        quality={70}
                        className="object-cover"
                        sizes="120px"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9232C]">
                        {category?.name ?? "World"}
                      </p>
                      <h3 className="line-clamp-3 font-sans text-[14px] font-extrabold leading-[1.28] tracking-[-0.02em] transition-colors group-hover:text-[#C9232C] sm:text-[15px]">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6E6E6E]">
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
}: {
  category: CategoryInfo & { articles: HomepageArticle[] };
}) {
  const [lead, ...rest] = category.articles;
  if (!lead) return null;

  const special = rest.slice(0, 4);
  const slug = category.slug.toLowerCase();
  const isCulture = [
    "entertainment",
    "movies",
    "movie-reviews",
    "film",
    "culture",
  ].includes(slug);
  const isSport = ["sports", "sport", "cricket", "football"].includes(slug);
  const isWorld = ["world", "international", "global"].includes(slug);

  if (isWorld) {
    return (
      <section className="border-b border-[#D7DDE4] bg-[#EEF1F4]">
        <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <SectionHeading
            eyebrow="Global Coverage"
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
    return (
      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <SectionHeading
            eyebrow="Arts & Culture"
            title={category.name}
            href={`/category/${category.slug}`}
            linkText={`More ${category.name}`}
          />
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
            {category.articles.slice(0, 4).map((article) => (
              <EditorialCard
                key={article.id}
                article={article}
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isSport) {
    return (
      <section className="border-b border-black/10 bg-[#F7F6F2]">
        <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <SectionHeading
            eyebrow="Sports Desk"
            title={category.name}
            href={`/category/${category.slug}`}
            linkText={`More ${category.name}`}
          />
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Link
              href={`/story/${lead.slug}`}
              className="group rounded-[4px] border border-[#E2DFD7] bg-white p-3.5 transition-colors hover:border-black/25 lg:col-span-6"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-[#E5E5E5]">
                <SafeImage
                  src={lead.cover_image_url}
                  alt={lead.title}
                  fill
                  quality={72}
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <h3 className="mt-3 font-serif text-[19px] font-bold leading-[1.25] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                {lead.title}
              </h3>
              <ArticleMeta article={lead} />
            </Link>
            <div className="flex flex-col divide-y divide-black/10 rounded-[4px] border border-[#E2DFD7] bg-white px-4 lg:col-span-6">
              {special.map((item) => (
                <Link
                  key={item.id}
                  href={`/story/${item.slug}`}
                  className="group py-3"
                >
                  <h4 className="line-clamp-2 font-serif text-[15px] font-bold leading-[1.3] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                    {item.title}
                  </h4>
                  <ArticleMeta article={item} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-b border-black/10 bg-[#F7F6F2]">
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <SectionHeading
          eyebrow="Section Coverage"
          title={category.name}
          href={`/category/${category.slug}`}
          linkText={`More ${category.name}`}
        />

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Link
            href={`/story/${lead.slug}`}
            className="group rounded-[4px] border border-[#E2DFD7] bg-white p-3.5 transition-colors hover:border-black/25 lg:col-span-6"
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-[#E5E5E5]">
              <SafeImage
                src={lead.cover_image_url}
                alt={lead.title}
                fill
                quality={72}
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <h3 className="mt-3 font-serif text-[19px] font-bold leading-[1.25] text-[#171717] transition-colors group-hover:text-[#C9232C]">
              {lead.title}
            </h3>
            {lead.subtitle && (
              <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.5] text-black/65">
                {lead.subtitle}
              </p>
            )}
            <ArticleMeta article={lead} />
          </Link>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-6">
            {special.map((item) => (
              <EditorialCard
                key={item.id}
                article={item}
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}