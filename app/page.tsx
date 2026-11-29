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
  });
}

function formatCompactViews(views: number | null): string {
  const count = views ?? 0;
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return `${count}`;
}

/* =========================================================
   FAST DATA FETCH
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
    .limit(32);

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
   PAGE ENTRY
========================================================= */

export default async function HomePage() {
  const articles = await getHomepageArticles();

  const normalArticles = articles.filter(
    (a) => a.is_photo_story !== true && a.is_visual_story !== true
  );
  const photoStories = articles
    .filter((a) => a.is_photo_story === true)
    .slice(0, 4);
  const visualStories = articles
    .filter((a) => a.is_visual_story === true && a.is_photo_story !== true)
    .slice(0, 4);

  const byNewest = (a: HomepageArticle, b: HomepageArticle) =>
    new Date(b.published_at ?? 0).getTime() -
    new Date(a.published_at ?? 0).getTime();

  const byPriority = (a: HomepageArticle, b: HomepageArticle) => {
    const featDiff =
      Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
    if (featDiff !== 0) return featDiff;
    const trendDiff =
      Number(Boolean(b.is_trending)) - Number(Boolean(a.is_trending));
    if (trendDiff !== 0) return trendDiff;
    const viewsDiff = (b.views ?? 0) - (a.views ?? 0);
    return viewsDiff || byNewest(a, b);
  };

  const featuredStories = [...normalArticles].sort(byPriority).slice(0, 5);
  const trendingArticles = [...normalArticles]
    .filter((a) => a.is_trending === true)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0) || byNewest(a, b))
    .slice(0, 4);
  const latestArticles = [...normalArticles].sort(byNewest).slice(0, 6);
  const dailyArticles = [...normalArticles]
    .filter((a) => a.is_daily === true)
    .sort(byNewest)
    .slice(0, 3);
  const mostReadArticles = [...normalArticles]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0) || byNewest(a, b))
    .slice(0, 6);

  const categoryMap = new Map<string, CategoryInfo>();
  const articlesByCategory = new Map<string, HomepageArticle[]>();

  for (const article of articles) {
    for (const cat of getCategoryRelations(article.categories)) {
      if (!cat?.name || !cat?.slug) continue;
      const slug = cat.slug.toLowerCase();
      if (!categoryMap.has(slug)) {
        categoryMap.set(slug, { name: cat.name, slug });
      }
      const list = articlesByCategory.get(slug) ?? [];
      list.push(article);
      articlesByCategory.set(slug, list);
    }
  }

  const categorySections = Array.from(categoryMap.values())
    .map((cat) => {
      const list = [...(articlesByCategory.get(cat.slug) ?? [])].sort(
        (a, b) =>
          Number(Boolean(b.is_trending)) - Number(Boolean(a.is_trending)) ||
          (b.views ?? 0) - (a.views ?? 0) ||
          byNewest(a, b)
      );
      return { ...cat, articles: list.slice(0, 6) };
    })
    .filter((sec) => sec.articles.length > 0)
    .slice(0, 6);

  const twinPair =
    categorySections.length >= 2
      ? [
          categorySections[categorySections.length - 2],
          categorySections[categorySections.length - 1],
        ]
      : [];
  const mainCategorySections =
    twinPair.length === 2 ? categorySections.slice(0, -2) : categorySections;

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: "The Next Angle",
    url: baseUrl,
    description: "Global stories, India news, explainers and perspectives.",
    inLanguage: "en",
    publisher: { "@id": `${baseUrl}/#organization` },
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
      className="min-h-screen overflow-x-clip bg-[#F4F3EE] font-sans text-[#171717] antialiased"
    >
      {/* 1. HERO / TOP STORIES */}
      {featuredStories.length > 0 ? (
        <TopStoriesHero articles={featuredStories} />
      ) : (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6 lg:px-8">
            <EmptyBox label="Stories Coming Soon" />
          </div>
        </section>
      )}

      {/* 2. DIGG-STYLE TRENDING ROW */}
      {trendingArticles.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            <SectionBar
              eyebrow="Trending Now"
              title="Top Read Stories"
              href="/trending"
              linkText="All Trending"
            />
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {trendingArticles.map((article, idx) => (
                <DiggCard
                  key={article.id}
                  article={article}
                  rank={idx + 1}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. DIGG-STYLE LATEST FEED */}
      {latestArticles.length > 0 && (
        <section className="border-b border-black/10 bg-[#F4F3EE]">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            <SectionBar
              eyebrow="Fresh Dispatches"
              title="Latest News"
              href="/latest"
              linkText="View All Latest"
            />
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((article) => (
                <DiggCard
                  key={article.id}
                  article={article}
                  sizes="(max-width: 1024px) 50vw, 33vw"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. CATEGORY SECTIONS WITH DISTINCT LAYOUT STYLES */}
      {mainCategorySections.map((section, idx) => (
        <CategoryDistinctSection
          key={section.slug}
          category={section}
          index={idx}
        />
      ))}

      {/* 5. TWIN EDITORIAL COLUMNS */}
      {twinPair.length === 2 && (
        <TwinColumnsSection left={twinPair[0]} right={twinPair[1]} />
      )}

      {/* 6. DAILY ANALYSIS */}
      {dailyArticles.length > 0 && (
        <section className="border-b border-black/10 bg-[#181A1F] text-white">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            <SectionBar
              eyebrow="Daily Analysis"
              title="Beyond the Headlines"
              href="/daily-angle"
              linkText="More Analysis"
              inverse
            />
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dailyArticles.map((article) => (
                <DiggCard
                  key={article.id}
                  article={article}
                  dark
                  sizes="(max-width: 1024px) 50vw, 33vw"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. PHOTO & VISUAL STORIES */}
      {photoStories.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            <SectionBar
              eyebrow="Photojournalism"
              title="In Frame"
              href="/photo-stories"
              linkText="All Photo Stories"
            />
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {photoStories.map((article) => (
                <VisualFrameCard
                  key={article.id}
                  article={article}
                  badge="Photo"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {visualStories.length > 0 && (
        <section className="border-b border-black/10 bg-[#F4F3EE]">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            <SectionBar
              eyebrow="Visual Explainers"
              title="Visual Stories"
              href="/visual-stories"
              linkText="All Visual Stories"
            />
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {visualStories.map((article) => (
                <VisualFrameCard
                  key={article.id}
                  article={article}
                  badge="Visual"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. MOST READ */}
      {mostReadArticles.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            <SectionBar
              eyebrow="Reader Favourites"
              title="Most Read"
              href="/trending"
              linkText="Explore Trending"
            />
            <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
              {mostReadArticles.map((article, idx) => (
                <Link
                  key={article.id}
                  href={`/story/${article.slug}`}
                  className="group flex min-w-0 items-start gap-3.5 border-b border-black/10 py-3"
                >
                  <span className="w-7 shrink-0 font-sans text-lg font-black text-[#C9232C]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-[#E5E5E5]">
                    <SafeImage
                      src={article.cover_image_url}
                      alt={article.title}
                      fill
                      quality={70}
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#C9232C]">
                      {getRelation(article.categories)?.name ?? "News"} ·{" "}
                      {formatCompactViews(article.views)} reads
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 font-serif text-[15px] font-bold leading-[1.28] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                      {article.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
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
   SHARED DIGG-STYLE COMPONENTS
========================================================= */

function EmptyBox({ label }: { label: string }) {
  return (
    <div className="flex min-h-[140px] items-center justify-center border border-dashed border-black/20 bg-white px-6 text-center">
      <div>
        <p className="font-serif text-base font-bold text-[#171717]">{label}</p>
        <p className="mt-1 text-xs text-black/60">
          Published stories will appear here shortly.
        </p>
      </div>
    </div>
  );
}

function SectionBar({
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
      className={`flex items-end justify-between gap-4 border-b pb-2.5 ${
        inverse ? "border-white/20" : "border-black/15"
      }`}
    >
      <div className="min-w-0">
        <p
          className={`text-[10px] font-extrabold uppercase tracking-[0.16em] ${
            inverse ? "text-[#F06A70]" : "text-[#C9232C]"
          }`}
        >
          {eyebrow}
        </p>
        <h2 className="mt-0.5 font-sans text-[21px] font-black leading-[1.15] tracking-[-0.025em] sm:text-[25px]">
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

function MetaStrip({
  article,
  light = false,
}: {
  article: HomepageArticle;
  light?: boolean;
}) {
  const author = getRelation(article.authors);
  const dateStr = formatDate(article.published_at);

  return (
    <div
      className={`mt-auto flex items-center justify-between gap-2 border-t pt-2 text-[10px] font-semibold ${
        light
          ? "border-white/10 text-white/70"
          : "border-black/10 text-black/60"
      }`}
    >
      <span className="truncate">
        {author?.name || dateStr || "The Next Angle"}
      </span>
      <span className="shrink-0">
        {article.reading_time
          ? `${article.reading_time}m`
          : formatCompactViews(article.views) + "v"}
      </span>
    </div>
  );
}

function DiggCard({
  article,
  rank,
  dark = false,
  sizes,
}: {
  article: HomepageArticle;
  rank?: number;
  dark?: boolean;
  sizes: string;
}) {
  const category = getRelation(article.categories);

  return (
    <article
      className={`group flex min-w-0 flex-col border transition-colors ${
        dark
          ? "border-white/15 bg-[#22252C] text-white hover:border-white/35"
          : "border-[#DFDDD5] bg-white text-[#171717] hover:border-[#C9232C]"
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
            sizes={sizes}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {typeof rank === "number" && (
            <span className="absolute left-0 top-0 bg-[#171717] px-2 py-0.5 text-[10px] font-black text-white">
              #{rank}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em]">
          <span className={dark ? "text-[#F06A70]" : "text-[#C9232C]"}>
            {category?.name ?? "Editorial"}
          </span>
          {article.published_at && (
            <span className={dark ? "text-white/60" : "text-black/50"}>
              {formatDate(article.published_at)}
            </span>
          )}
        </div>

        <Link href={`/story/${article.slug}`}>
          <h3
            className={`line-clamp-2 font-serif text-[15px] font-bold leading-[1.28] transition-colors sm:text-[16px] ${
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

        <div className="mt-3">
          <MetaStrip article={article} light={dark} />
        </div>
      </div>
    </article>
  );
}

function VisualFrameCard({
  article,
  badge,
}: {
  article: HomepageArticle;
  badge: "Photo" | "Visual";
}) {
  const category = getRelation(article.categories);

  return (
    <Link
      href={`/story/${article.slug}`}
      className="group flex min-w-0 flex-col border border-[#DFDDD5] bg-white transition-colors hover:border-[#C9232C]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#E5E5E5]">
        <SafeImage
          src={article.cover_image_url}
          alt={article.title}
          fill
          quality={70}
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-0 top-0 bg-[#171717] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white">
          {badge}
        </span>
      </div>
      <div className="p-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C9232C]">
          {category?.name ?? "Editorial"}
        </p>
        <h3 className="mt-1 line-clamp-2 font-serif text-[15px] font-bold leading-[1.28] text-[#171717] group-hover:text-[#C9232C]">
          {article.title}
        </h3>
      </div>
    </Link>
  );
}

/* =========================================================
   HERO SECTION
========================================================= */

function TopStoriesHero({ articles }: { articles: HomepageArticle[] }) {
  const [lead, ...supporting] = articles;
  const leadCategory = getRelation(lead?.categories);

  return (
    <section className="border-b border-black/15 bg-[#F4F3EE]">
      <div className="mx-auto max-w-[1340px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="mb-4 flex items-end justify-between gap-3 border-b-2 border-[#171717] pb-2.5">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#C9232C]">
              Global &amp; India Edition
            </p>
            <h1 className="mt-0.5 font-serif text-[25px] font-black leading-[1.1] tracking-[-0.03em] sm:text-[34px] lg:text-[38px]">
              Stories that <span className="text-[#C9232C]">shape the day.</span>
            </h1>
          </div>
          <Link
            href="/latest"
            className="shrink-0 border-b border-[#C9232C] pb-0.5 text-[10px] font-bold uppercase tracking-[0.08em] hover:text-[#C9232C] sm:text-[11px]"
          >
            All Coverage ↗
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
          {lead && (
            <article className="group min-w-0 lg:col-span-7">
              <Link href={`/story/${lead.slug}`} className="block">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#DDD9D1] sm:aspect-[16/9]">
                  <SafeImage
                    src={lead.cover_image_url}
                    alt={lead.title}
                    fill
                    priority
                    loading="eager"
                    fetchPriority="high"
                    quality={75}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                    {leadCategory?.name && (
                      <span className="inline-block bg-[#C9232C] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em]">
                        {leadCategory.name}
                      </span>
                    )}
                    <h2 className="mt-2 font-serif text-[22px] font-black leading-[1.15] tracking-[-0.025em] sm:text-[30px]">
                      {lead.title}
                    </h2>
                    {lead.subtitle && (
                      <p className="mt-1.5 hidden line-clamp-2 max-w-2xl text-xs text-white/80 sm:block sm:text-sm">
                        {lead.subtitle}
                      </p>
                    )}
                    <div className="mt-3 flex items-center gap-3 text-[10px] font-semibold text-white/75">
                      {getRelation(lead.authors)?.name && (
                        <span>{getRelation(lead.authors)?.name}</span>
                      )}
                      {lead.published_at && (
                        <span>· {formatDate(lead.published_at)}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            </article>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:divide-y lg:divide-black/15 lg:gap-0">
            {supporting.slice(0, 4).map((item, idx) => {
              const cat = getRelation(item.categories);
              return (
                <Link
                  key={item.id}
                  href={`/story/${item.slug}`}
                  className="group grid grid-cols-[104px_minmax(0,1fr)] items-center gap-3 border border-[#DFDDD5] bg-white p-2.5 lg:border-0 lg:bg-transparent lg:px-0 lg:py-2.5 first:lg:pt-0 last:lg:pb-0"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#DDD9D1]">
                    <SafeImage
                      src={item.cover_image_url}
                      alt={item.title}
                      fill
                      loading="eager"
                      quality={70}
                      sizes="104px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C9232C]">
                      0{idx + 2} · {cat?.name ?? "The Next Angle"}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 font-serif text-[14px] font-bold leading-[1.28] text-[#171717] transition-colors group-hover:text-[#C9232C] sm:text-[15px]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[10px] text-black/55">
                      {formatDate(item.published_at)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   REFERENCE-INSPIRED CATEGORY LAYOUTS (THEME APNA)
========================================================= */

function CategoryDistinctSection({
  category,
  index,
}: {
  category: CategoryInfo & { articles: HomepageArticle[] };
  index: number;
}) {
  const [lead, ...rest] = category.articles;
  if (!lead) return null;

  const slug = category.slug.toLowerCase();
  const isIndia = slug === "india" || slug === "national" || slug === "city";
  const isWorld =
    slug === "world" || slug === "international" || slug === "geopolitics";
  const isCulture = [
    "entertainment",
    "movies",
    "movie-reviews",
    "film",
    "culture",
    "lifestyle",
  ].includes(slug);

  const bgTone = index % 2 === 0 ? "bg-white" : "bg-[#F4F3EE]";

  return (
    <section className={`border-b border-black/10 ${bgTone}`}>
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <SectionBar
          eyebrow={
            isIndia
              ? "National & Regional Wire"
              : isWorld
              ? "Global Dispatches"
              : isCulture
              ? "Culture & Spotlight"
              : "Section Coverage"
          }
          title={category.name}
          href={`/category/${category.slug}`}
          linkText={`More ${category.name}`}
        />

        {isIndia && (
          <div className="mt-4 space-y-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <Link
                href={`/story/${lead.slug}`}
                className="group relative aspect-[16/10] overflow-hidden border border-[#DFDDD5] bg-[#E5E5E5] lg:col-span-5"
              >
                <SafeImage
                  src={lead.cover_image_url}
                  alt={lead.title}
                  fill
                  quality={72}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <h3 className="font-serif text-[22px] font-bold leading-[1.22] text-[#171717] sm:text-[26px]">
                    <Link
                      href={`/story/${lead.slug}`}
                      className="transition-colors hover:text-[#C9232C]"
                    >
                      {lead.title}
                    </Link>
                  </h3>
                  {lead.subtitle && (
                    <p className="mt-2 line-clamp-3 text-[13px] leading-[1.6] text-black/65">
                      {lead.subtitle}
                    </p>
                  )}
                  <p className="mt-2 text-[10px] font-semibold text-black/55">
                    {formatDate(lead.published_at)} ·{" "}
                    {formatCompactViews(lead.views)} views
                  </p>
                </div>

                {rest[0] && (
                  <div className="mt-4 border-t border-black/15 pt-3">
                    <Link
                      href={`/story/${rest[0].slug}`}
                      className="group block font-serif text-[16px] font-bold leading-[1.3] text-[#171717] hover:text-[#C9232C]"
                    >
                      {rest[0].title}
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {rest.slice(1, 5).length > 0 && (
              <div className="grid grid-cols-1 gap-4 border-t border-black/15 pt-4 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-black/10 lg:gap-0">
                {rest.slice(1, 5).map((item, i) => (
                  <Link
                    key={item.id}
                    href={`/story/${item.slug}`}
                    className={`group block font-serif text-[14px] font-bold leading-[1.32] text-[#171717] hover:text-[#C9232C] ${
                      i > 0 ? "lg:pl-4" : ""
                    } ${i < 3 ? "lg:pr-4" : ""}`}
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {!isIndia && isWorld && (
          <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <article className="group lg:col-span-6">
              <h3 className="font-serif text-[22px] font-bold leading-[1.22] text-[#171717] sm:text-[25px]">
                <Link
                  href={`/story/${lead.slug}`}
                  className="transition-colors hover:text-[#C9232C]"
                >
                  {lead.title}
                </Link>
              </h3>
              <Link
                href={`/story/${lead.slug}`}
                className="relative mt-3 block aspect-[16/10] overflow-hidden border border-[#DFDDD5] bg-[#E5E5E5]"
              >
                <SafeImage
                  src={lead.cover_image_url}
                  alt={lead.title}
                  fill
                  quality={72}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </Link>
              {lead.subtitle && (
                <p className="mt-2.5 line-clamp-2 text-[12px] leading-[1.55] text-black/65">
                  {lead.subtitle}
                </p>
              )}
              <div className="mt-2.5">
                <MetaStrip article={lead} />
              </div>
            </article>

            <div className="divide-y divide-black/15 border-t border-black/15 lg:col-span-6 lg:border-t-0">
              {rest.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/story/${item.slug}`}
                  className="group flex items-start justify-between gap-3.5 py-3.5 first:pt-2 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-[16px] font-bold leading-[1.28] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="mt-1 line-clamp-2 text-[12px] leading-[1.45] text-black/60">
                        {item.subtitle}
                      </p>
                    )}
                    <p className="mt-1.5 text-[10px] text-black/55">
                      {formatDate(item.published_at)}
                    </p>
                  </div>
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden border border-[#DFDDD5] bg-[#E5E5E5]">
                    <SafeImage
                      src={item.cover_image_url}
                      alt={item.title}
                      fill
                      quality={70}
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {!isIndia && !isWorld && isCulture && (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <article className="group lg:col-span-5">
              <Link
                href={`/story/${lead.slug}`}
                className="relative block aspect-[16/10] overflow-hidden border border-[#DFDDD5] bg-[#E5E5E5]"
              >
                <SafeImage
                  src={lead.cover_image_url}
                  alt={lead.title}
                  fill
                  quality={72}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </Link>
              <h3 className="mt-3 font-serif text-[20px] font-bold leading-[1.25] text-[#171717] group-hover:text-[#C9232C]">
                <Link href={`/story/${lead.slug}`}>{lead.title}</Link>
              </h3>
              {lead.subtitle && (
                <p className="mt-1.5 line-clamp-2 text-xs leading-[1.55] text-black/65">
                  {lead.subtitle}
                </p>
              )}
              <div className="mt-3">
                <MetaStrip article={lead} />
              </div>
            </article>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4">
              {rest.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/story/${item.slug}`}
                  className="group flex flex-col border border-[#DFDDD5] bg-[#FAF9F6] p-2.5 transition-colors hover:border-[#C9232C]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#E5E5E5]">
                    <SafeImage
                      src={item.cover_image_url}
                      alt={item.title}
                      fill
                      quality={70}
                      sizes="(max-width: 1024px) 50vw, 22vw"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="mt-2 line-clamp-2 font-serif text-[14px] font-bold leading-[1.28] text-[#171717] group-hover:text-[#C9232C]">
                    {item.title}
                  </h3>
                  <span className="mt-auto pt-2 text-[10px] text-black/55">
                    {formatDate(item.published_at)}
                  </span>
                </Link>
              ))}
            </div>

            <aside className="flex flex-col border border-[#DFDDD5] bg-[#FAF9F6] p-4 lg:col-span-3">
              <p className="border-b-2 border-[#C9232C] pb-2 text-[10px] font-black uppercase tracking-[0.14em] text-[#171717]">
                {category.name} Specials
              </p>
              <div className="mt-3 divide-y divide-black/10">
                {rest.slice(0, 3).map((item, idx) => (
                  <Link
                    key={item.id}
                    href={`/story/${item.slug}`}
                    className="group block py-2.5 first:pt-0 last:pb-0"
                  >
                    {idx === 0 && (
                      <div className="relative mb-2 aspect-[16/9] overflow-hidden bg-[#E5E5E5]">
                        <SafeImage
                          src={item.cover_image_url}
                          alt={item.title}
                          fill
                          quality={70}
                          sizes="260px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <h3 className="font-serif text-[14px] font-bold leading-[1.3] text-[#171717] group-hover:text-[#C9232C]">
                      {item.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        )}

        {!isIndia && !isWorld && !isCulture && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {category.articles.slice(0, 4).map((article) => (
              <DiggCard
                key={article.id}
                article={article}
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================================
   TWIN EDITORIAL COLUMNS
========================================================= */

function TwinColumnsSection({
  left,
  right,
}: {
  left: CategoryInfo & { articles: HomepageArticle[] };
  right: CategoryInfo & { articles: HomepageArticle[] };
}) {
  return (
    <section className="border-b border-black/10 bg-[#F8F7F4]">
      <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:divide-x lg:divide-black/15">
          {[left, right].map((col, colIdx) => {
            const [colLead, ...colRest] = col.articles;
            if (!colLead) return null;

            return (
              <div key={col.slug} className={colIdx === 1 ? "lg:pl-8" : ""}>
                <div className="mb-4 flex items-center justify-between border-b-2 border-[#171717] pb-2">
                  <h2 className="font-serif text-[22px] font-bold text-[#171717]">
                    {col.name}
                  </h2>
                  <Link
                    href={`/category/${col.slug}`}
                    className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#C9232C] hover:underline"
                  >
                    More {col.name} ›
                  </Link>
                </div>

                <article className="group border-b border-black/15 pb-4">
                  <Link
                    href={`/story/${colLead.slug}`}
                    className="relative block aspect-[16/9] overflow-hidden border border-[#DFDDD5] bg-[#E5E5E5]"
                  >
                    <SafeImage
                      src={colLead.cover_image_url}
                      alt={colLead.title}
                      fill
                      quality={72}
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <h3 className="mt-3 font-serif text-[20px] font-bold leading-[1.24] text-[#171717] group-hover:text-[#C9232C]">
                    <Link href={`/story/${colLead.slug}`}>
                      {colLead.title}
                    </Link>
                  </h3>
                  {colLead.subtitle && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-[1.55] text-black/65">
                      {colLead.subtitle}
                    </p>
                  )}
                  <div className="mt-2.5">
                    <MetaStrip article={colLead} />
                  </div>
                </article>

                <div className="divide-y divide-black/10">
                  {colRest.slice(0, 3).map((item) => (
                    <Link
                      key={item.id}
                      href={`/story/${item.slug}`}
                      className="group flex items-start justify-between gap-3 py-3 last:pb-0"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-[15px] font-bold leading-[1.28] text-[#171717] group-hover:text-[#C9232C]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[10px] text-black/55">
                          {formatDate(item.published_at)}
                        </p>
                      </div>
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden border border-[#DFDDD5] bg-[#E5E5E5]">
                        <SafeImage
                          src={item.cover_image_url}
                          alt={item.title}
                          fill
                          quality={70}
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}