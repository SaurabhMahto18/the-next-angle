import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Reveal from "@/app/Reveal";
import { createClient } from "@/lib/supabase/server";

type CategoryArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image_url: string | null;
  published_at: string | null;
  views: number | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  name: string;
  slug: string;
};

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ subcategory?: string }>;
};

const SITE_NAME = "The Next Angle";
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://thenextangle.vercel.app"
).replace(/\/$/, "");
const DEFAULT_OG_IMAGE = `${SITE_URL}/opengraph-image`;

const EDITION_HUBS: Record<
  string,
  { id: string; name: string; slug: string; eyebrow: string; summary: string }
> = {
  india: {
    id: "hub-india",
    name: "India",
    slug: "india",
    eyebrow: "India Edition · National & Regional Desk",
    summary:
      "Policy shifts, economy, states, society and ground reporting across India with context beyond the headline.",
  },
  world: {
    id: "hub-world",
    name: "World",
    slug: "world",
    eyebrow: "Global Edition · International Dispatches",
    summary:
      "Geopolitics, global markets, cross-border affairs and international developments shaped for Indian and global readers.",
  },
};

async function getCategory(slug: string): Promise<Category | null> {
  const normalizedSlug = slug.toLowerCase();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("slug", normalizedSlug)
    .is("parent_id", null)
    .maybeSingle();

  if (error) {
    console.error("Category fetch error:", error);
  }

  if (data) return data;
  if (EDITION_HUBS[normalizedSlug]) {
    const hub = EDITION_HUBS[normalizedSlug];
    return { id: hub.id, name: hub.name, slug: hub.slug };
  }

  return null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { subcategory: requestedSubcategory }] = await Promise.all([
    params,
    searchParams,
  ]);
  const category = await getCategory(slug);

  if (!category) {
    return {
      title: `Category Not Found | ${SITE_NAME}`,
      description: "The requested news category could not be found.",
      robots: {
        index: false,
        follow: false,
        googleBot: { index: false, follow: false },
      },
    };
  }

  const categoryName = category.name.trim();
  const isIndiaOrWorld =
    category.slug === "india" || category.slug === "world";
  const title = isIndiaOrWorld
    ? `${categoryName} News, Dispatches & Analysis | ${SITE_NAME}`
    : `${categoryName} News & Latest Updates | ${SITE_NAME}`;
  const description = isIndiaOrWorld
    ? EDITION_HUBS[category.slug]?.summary ??
      `Latest ${categoryName} news and analysis from ${SITE_NAME}.`
    : `Read the latest ${categoryName.toLowerCase()} news, stories, reporting and perspectives from ${SITE_NAME}. See the story differently.`;
  const canonicalUrl = `${SITE_URL}/category/${encodeURIComponent(category.slug)}`;
  const isFilteredView = Boolean(requestedSubcategory?.trim());
  const publishedArticles = isFilteredView
    ? []
    : await getCategoryArticles(category);
  const shouldIndex = !isFilteredView && publishedArticles.length > 0;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
      `${categoryName} news`,
      `${categoryName} latest news`,
      "Global & India Edition",
      `${categoryName} analysis`,
      `${categoryName} stories`,
      SITE_NAME,
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_IN",
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${categoryName} news on ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    // Filtered subcategory URLs and empty category archives should not be indexed.
    // Their canonical remains the clean parent category URL.
    robots: {
      index: shouldIndex,
      follow: true,
      googleBot: {
        index: shouldIndex,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

async function getSubcategories(categoryId: string): Promise<Subcategory[]> {
  if (categoryId.startsWith("hub-")) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subcategories")
    .select("id,name,slug")
    .eq("category_id", categoryId)
    .order("name", { ascending: true });

  if (error) {
    console.error("Subcategory fetch error:", error);
    return [];
  }

  return (data ?? []) as Subcategory[];
}

async function getCategoryArticles(
  category: Category,
  subcategoryId?: string
): Promise<CategoryArticle[]> {
  const supabase = await createClient();

  if (category.id.startsWith("hub-")) {
    const { data, error } = await supabase
      .from("articles")
      .select(
        "id,title,slug,subtitle,cover_image_url,published_at,views,categories:categories!articles_category_id_fkey!inner(slug)"
      )
      .eq("status", "published")
      .eq("categories.slug", category.slug)
      .order("published_at", { ascending: false })
      .limit(36);

    if (error) {
      console.error("Hub articles fetch error:", error);
      return [];
    }

    return (data ?? []).map(({ categories: _category, ...article }) => article) as CategoryArticle[];
  }

  let subcategoryArticleIds: string[] | null = null;
  if (subcategoryId) {
    const { data: links, error: linksError } = await supabase
      .from("article_subcategories")
      .select("article_id")
      .eq("subcategory_id", subcategoryId);

    if (linksError) {
      console.error("Article subcategory fetch error:", linksError);
      return [];
    }

    subcategoryArticleIds = [
      ...new Set((links ?? []).map((row) => row.article_id)),
    ];
    if (subcategoryArticleIds.length === 0) return [];
  }

  let query = supabase
    .from("articles")
    .select("id,title,slug,subtitle,cover_image_url,published_at,views")
    .eq("status", "published")
    .eq("category_id", category.id);

  if (subcategoryArticleIds) {
    query = query.in("id", subcategoryArticleIds);
  }

  const { data, error } = await query
    .order("published_at", { ascending: false })
    .limit(36);

  if (error) {
    console.error("Category articles fetch error:", error);
    return [];
  }

  return (data ?? []) as CategoryArticle[];
}

function formatPublishedDate(value: string | null) {
  if (!value) return "Recently published";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently published";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatViews(value: number | null) {
  const views = value ?? 0;
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return String(views);
}

/* =========================================================
   UI A: INDIA & WORLD DISPATCH EDITION
========================================================= */

function IndiaWorldEditionView({
  category,
  articles,
  mostReadArticles,
}: {
  category: Category;
  articles: CategoryArticle[];
  mostReadArticles: CategoryArticle[];
}) {
  const hubInfo = EDITION_HUBS[category.slug];
  const isIndia = category.slug === "india";
  const [lead, ...rest] = articles;
  const topBriefs = rest.slice(0, 4);
  const gridStories = rest.slice(4);

  return (
    <div className={isIndia ? "bg-[#F4F3EF]" : "bg-[#EEF1F5]"}>
      {/* Dispatch Masthead */}
      <section
        className={
          isIndia
            ? "border-b border-[#D8D4CA] bg-[#16181D] text-white"
            : "border-b border-[#CBD3DD] bg-[#121C29] text-white"
        }
      >
        <div className="mx-auto flex max-w-[1340px] flex-wrap items-end justify-between gap-4 px-4 py-8 sm:px-8 lg:px-10">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F06A70]">
              {hubInfo?.eyebrow ?? `${category.name} Desk`}
            </p>
            <h1 className="mt-2 font-serif text-[36px] font-bold leading-none tracking-[-0.03em] sm:text-[46px]">
              {category.name}
            </h1>
            <p className="mt-3 max-w-2xl text-xs leading-6 text-white/75 sm:text-sm">
              {hubInfo?.summary}
            </p>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-white/70">
            <span className="border border-white/15 bg-white/5 px-3 py-1.5 font-semibold">
              {articles.length} {articles.length === 1 ? "Story" : "Stories"}
            </span>
          </div>
        </div>
      </section>

      {/* Lead Dispatch + Wire Briefs */}
      {lead && (
        <section className="border-b border-[#DCDAD4] bg-white">
          <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <article className="group lg:col-span-7">
                <Link
                  href={`/story/${lead.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-[#E5E5E5] sm:aspect-[16/9]"
                >
                  {lead.cover_image_url ? (
                    <Image
                      src={lead.cover_image_url}
                      alt={lead.title}
                      fill
                      priority
                      fetchPriority="high"
                      quality={78}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                    <span className="inline-block bg-[#C9232C] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em]">
                      Top Dispatch
                    </span>
                    <h2 className="mt-2 font-serif text-[22px] font-bold leading-[1.18] sm:text-[30px]">
                      {lead.title}
                    </h2>
                    {lead.subtitle ? (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/80 sm:text-sm">
                        {lead.subtitle}
                      </p>
                    ) : null}
                    <div className="mt-3 flex items-center gap-3 text-[10px] text-white/75">
                      <span>{formatPublishedDate(lead.published_at)}</span>
                      <span>·</span>
                      <span>{formatViews(lead.views)} views</span>
                    </div>
                  </div>
                </Link>
              </article>

              <div className="flex flex-col justify-between border border-[#E4E1DA] bg-[#FAF9F6] p-4 sm:p-5 lg:col-span-5">
                <div>
                  <div className="mb-3 flex items-center justify-between border-b border-black/15 pb-2">
                    <h2 className="text-[11px] font-black uppercase tracking-[0.14em] text-[#171717]">
                      {isIndia ? "National Briefs" : "Global Wire"}
                    </h2>
                    <span className="text-[10px] font-semibold text-[#C9232C]">
                      Live Coverage
                    </span>
                  </div>

                  <div className="divide-y divide-black/10">
                    {topBriefs.map((item, idx) => (
                      <Link
                        key={item.id}
                        href={`/story/${item.slug}`}
                        className="group grid grid-cols-[24px_1fr] gap-2.5 py-3 first:pt-1 last:pb-0"
                      >
                        <span className="font-sans text-xs font-black text-[#C9232C]">
                          0{idx + 1}
                        </span>
                        <div>
                          <h3 className="font-serif text-[15px] font-bold leading-[1.3] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-[10px] text-[#6A6862]">
                            {formatPublishedDate(item.published_at)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Dispatch Grid + Most Read */}
      <section className="mx-auto max-w-[1340px] px-4 py-7 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-black/15 pb-2.5">
              <h2 className="font-serif text-[22px] font-bold text-[#171717]">
                More {category.name} Stories
              </h2>
              <Link
                href="/latest"
                className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#C9232C] hover:underline"
              >
                All Latest →
              </Link>
            </div>

            {gridStories.length > 0 || (!lead && articles.length > 0) ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {(gridStories.length > 0 ? gridStories : articles).map(
                  (item, index) => (
                    <article
                      key={item.id}
                      className="group flex flex-col border border-[#DFDCD4] bg-white transition-colors hover:border-[#171717]/40"
                    >
                      <Link
                        href={`/story/${item.slug}`}
                        className="relative block aspect-[16/10] overflow-hidden bg-[#E5E5E5]"
                      >
                        {item.cover_image_url ? (
                          <Image
                            src={item.cover_image_url}
                            alt={item.title}
                            fill
                            priority={index < 2}
                            quality={72}
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : null}
                      </Link>
                      <div className="flex flex-1 flex-col p-4">
                        <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#C9232C]">
                          {category.name}
                        </span>
                        <h3 className="mt-1.5 font-serif text-[17px] font-bold leading-[1.28] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                          <Link href={`/story/${item.slug}`}>{item.title}</Link>
                        </h3>
                        {item.subtitle ? (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#62605A]">
                            {item.subtitle}
                          </p>
                        ) : null}
                        <div className="mt-auto flex items-center justify-between border-t border-black/10 pt-2.5 text-[10px] text-[#6E6C66]">
                          <span>{formatPublishedDate(item.published_at)}</span>
                          <span>{formatViews(item.views)} views</span>
                        </div>
                      </div>
                    </article>
                  )
                )}
              </div>
            ) : (
              <EmptyCategoryBox categoryName={category.name} />
            )}
          </div>

          <MostReadSidebar
            articles={mostReadArticles}
            label={`${category.name} Most Read`}
          />
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   UI B: STANDARD SECTION LANDING (OTHER CATEGORIES)
========================================================= */

function StandardCategoryView({
  category,
  subcategories,
  activeSubcategory,
  articles,
  mostReadArticles,
}: {
  category: Category;
  subcategories: Subcategory[];
  activeSubcategory?: Subcategory;
  articles: CategoryArticle[];
  mostReadArticles: CategoryArticle[];
}) {
  const [leadStory, ...remaining] = articles;
  const gridArticles = articles.length > 1 ? remaining : articles;

  return (
    <div className="bg-[#F6F5F1]">
      {/* Section Header */}
      <section className="border-b border-[#DCDAD4] bg-white">
        <div className="mx-auto flex max-w-[1340px] flex-wrap items-end justify-between gap-4 px-4 pb-5 pt-7 sm:px-8 lg:px-10">
          <Reveal>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#C9232C]">
                Section Hub
              </p>
              <h1 className="mt-1.5 font-serif text-[34px] font-bold leading-none tracking-[-0.03em] sm:text-[44px]">
                {activeSubcategory ? activeSubcategory.name : category.name}
              </h1>
              <p className="mt-2.5 max-w-2xl text-xs leading-6 text-[#5E5C56] sm:text-sm">
                {activeSubcategory
                  ? `Curated stories and analysis under ${activeSubcategory.name} in ${category.name}.`
                  : `Latest reporting, explainers and perspectives in ${category.name}.`}
              </p>
            </div>
          </Reveal>

          <p className="text-xs font-medium text-[#5E5C56]">
            <span className="font-bold text-[#171717]">{articles.length}</span>{" "}
            {articles.length === 1 ? "story" : "stories"}
          </p>
        </div>

        {/* Subcategory Rail */}
        {subcategories.length > 0 && (
          <nav
            aria-label={`${category.name} subcategories`}
            className="border-t border-[#ECEAE4] bg-[#FAF9F6]"
          >
            <div className="mx-auto flex max-w-[1340px] items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-8 lg:px-10">
              <Link
                href={`/category/${category.slug}`}
                aria-current={!activeSubcategory ? "page" : undefined}
                className={`shrink-0 border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.06em] transition-colors ${
                  !activeSubcategory
                    ? "border-[#171717] bg-[#171717] text-white"
                    : "border-[#E2DFD7] bg-white text-[#55534E] hover:border-[#C9232C] hover:text-[#C9232C]"
                }`}
              >
                All {category.name}
              </Link>
              {subcategories.map((sub) => {
                const isActive = activeSubcategory?.id === sub.id;
                return (
                  <Link
                    key={sub.id}
                    href={`/category/${category.slug}?subcategory=${encodeURIComponent(sub.slug)}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`shrink-0 border px-3 py-1 text-[10px] font-bold transition-colors ${
                      isActive
                        ? "border-[#C9232C] bg-[#C9232C] text-white"
                        : "border-[#E2DFD7] bg-white text-[#55534E] hover:border-[#C9232C] hover:text-[#C9232C]"
                    }`}
                  >
                    {sub.name}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </section>

      {/* Main Content + Most Read */}
      <section className="mx-auto max-w-[1340px] px-4 py-7 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            {leadStory && (
              <article className="group grid grid-cols-1 overflow-hidden border border-[#E4E1DA] bg-white md:grid-cols-12">
                <Link
                  href={`/story/${leadStory.slug}`}
                  className="relative aspect-[16/10] overflow-hidden bg-[#E8E5DE] md:col-span-6"
                >
                  {leadStory.cover_image_url ? (
                    <Image
                      src={leadStory.cover_image_url}
                      alt={leadStory.title}
                      fill
                      priority
                      fetchPriority="high"
                      quality={76}
                      sizes="(max-width: 768px) 100vw, 45vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : null}
                </Link>
                <div className="flex flex-col justify-between p-5 md:col-span-6">
                  <div>
                    <span className="inline-block bg-[#171717] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-white">
                      Spotlight
                    </span>
                    <h2 className="mt-3 font-serif text-[22px] font-bold leading-[1.22] text-[#171717] transition-colors group-hover:text-[#C9232C] sm:text-[25px]">
                      <Link href={`/story/${leadStory.slug}`}>
                        {leadStory.title}
                      </Link>
                    </h2>
                    {leadStory.subtitle ? (
                      <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#62605A] sm:text-sm">
                        {leadStory.subtitle}
                      </p>
                    ) : null}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#EEECE6] pt-3 text-[10px] text-[#77746D]">
                    <span>{formatPublishedDate(leadStory.published_at)}</span>
                    <span>{formatViews(leadStory.views)} views</span>
                  </div>
                </div>
              </article>
            )}

            {gridArticles.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {gridArticles.map((article, index) => (
                  <article
                    key={article.id}
                    className="group flex flex-col border border-[#E4E1DA] bg-white transition-colors hover:border-[#C9232C]/60"
                  >
                    <Link
                      href={`/story/${article.slug}`}
                      className="relative block aspect-[16/10] overflow-hidden bg-[#E8E5DE]"
                    >
                      {article.cover_image_url ? (
                        <Image
                          src={article.cover_image_url}
                          alt={article.title}
                          fill
                          priority={!leadStory && index < 2}
                          quality={72}
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : null}
                    </Link>
                    <div className="flex flex-1 flex-col p-4">
                      <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#C9232C]">
                        {category.name}
                      </span>
                      <h3 className="mt-1.5 font-serif text-[18px] font-bold leading-[1.25] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                        <Link href={`/story/${article.slug}`}>
                          {article.title}
                        </Link>
                      </h3>
                      {article.subtitle ? (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#62605A]">
                          {article.subtitle}
                        </p>
                      ) : null}
                      <div className="mt-auto flex items-center justify-between border-t border-[#EEECE6] pt-2.5 text-[10px] text-[#77746D]">
                        <span>{formatPublishedDate(article.published_at)}</span>
                        <span>{formatViews(article.views)} views</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyCategoryBox categoryName={category.name} />
            )}
          </div>

          <MostReadSidebar
            articles={mostReadArticles}
            label={`Top in ${category.name}`}
          />
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   SHARED HELPERS
========================================================= */

function MostReadSidebar({
  articles,
  label,
}: {
  articles: CategoryArticle[];
  label: string;
}) {
  return (
    <aside className="border border-[#E4E1DA] bg-white p-5 lg:sticky lg:top-20">
      <div className="mb-3 flex items-center justify-between border-b-2 border-[#C9232C] pb-2.5">
        <h2 className="text-[13px] font-black uppercase tracking-[0.06em] text-[#171717]">
          Most Read
        </h2>
        <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#77746D]">
          {label}
        </span>
      </div>

      {articles.length ? (
        <ol className="divide-y divide-[#EAE8E2]">
          {articles.map((article, index) => (
            <li key={article.id} className="py-3 first:pt-1 last:pb-0">
              <Link href={`/story/${article.slug}`} className="group flex gap-3">
                <span className="w-5 shrink-0 font-serif text-[22px] font-bold leading-none text-[#C9232C]">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <span className="block font-serif text-[14px] font-bold leading-[1.28] text-[#171717] transition-colors group-hover:text-[#C9232C]">
                    {article.title}
                  </span>
                  <span className="mt-1 block text-[10px] text-[#77746D]">
                    {formatViews(article.views)} views
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs leading-6 text-[#77746D]">
          Most-read stories will appear here shortly.
        </p>
      )}
    </aside>
  );
}

function EmptyCategoryBox({ categoryName }: { categoryName: string }) {
  return (
    <div className="border border-[#E4E1DA] bg-white px-5 py-14 text-center">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9232C]">
        {categoryName}
      </p>
      <h2 className="mt-2 font-serif text-2xl font-bold text-[#171717]">
        Stories coming soon
      </h2>
      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#696761]">
        New articles in {categoryName} will appear here as they are published.
      </p>
      <Link
        href="/latest"
        className="mt-5 inline-flex bg-[#171717] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#C9232C]"
      >
        Browse Latest News →
      </Link>
    </div>
  );
}

/* =========================================================
   PAGE ENTRY
========================================================= */

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, { subcategory: requestedSubcategory }] = await Promise.all([
    params,
    searchParams,
  ]);
  const category = await getCategory(slug);

  if (!category) notFound();

  const subcategories = await getSubcategories(category.id);
  const activeSubcategory = subcategories.find(
    (item) => item.slug === requestedSubcategory
  );
  const articles = await getCategoryArticles(category, activeSubcategory?.id);

  const mostReadArticles = [...articles]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 6);

  const categoryUrl = `${SITE_URL}/category/${encodeURIComponent(category.slug)}`;
  const articleListJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${categoryUrl}#webpage`,
        url: categoryUrl,
        name: `${category.name} News & Latest Updates`,
        description: `Latest ${category.name.toLowerCase()} stories from ${SITE_NAME}.`,
        isPartOf: {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: SITE_URL,
        },
        mainEntity: { "@id": `${categoryUrl}#article-list` },
      },
      {
        "@type": "ItemList",
        "@id": `${categoryUrl}#article-list`,
        name: `Latest ${category.name} Stories`,
        numberOfItems: articles.length,
        itemListElement: articles.slice(0, 20).map((article, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/story/${encodeURIComponent(article.slug)}`,
          name: article.title,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: category.name,
            item: categoryUrl,
          },
        ],
      },
    ],
  };

  const isIndiaOrWorld =
    category.slug === "india" || category.slug === "world";

  return (
    <main className="min-h-screen overflow-x-clip bg-[#F6F5F1] text-[#171717]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleListJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {isIndiaOrWorld ? (
        <IndiaWorldEditionView
          category={category}
          articles={articles}
          mostReadArticles={mostReadArticles}
        />
      ) : (
        <StandardCategoryView
          category={category}
          subcategories={subcategories}
          activeSubcategory={activeSubcategory}
          articles={articles}
          mostReadArticles={mostReadArticles}
        />
      )}
    </main>
  );
}