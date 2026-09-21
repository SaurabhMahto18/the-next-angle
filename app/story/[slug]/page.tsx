import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleContent from "@/app/ArticleContent";
import ArticleShare from "@/components/ArticleShare";
import ArticleViewTracker from "@/app/ArticleViewTracker";
import ArticleTime from "@/app/ArticleTime";

import { createClient } from "@/lib/supabase/server";

type StoryCard = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  cover_image_url?: string | null;
  published_at?: string | null;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  excerpt?: string | null;
  content: string;
  status: string;
  published_at?: string | null;
  updated_at?: string | null;
  reading_time?: number | null;
  cover_image_url?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;

  categories?: {
    name?: string | null;
    slug?: string | null;
  } | null;

  authors?: {
    name?: string | null;
    slug?: string | null;
    avatar_url?: string | null;
  } | null;
};

const baseUrl = "https://thenextangle.vercel.app";

/* =========================================================
   GET ARTICLE
========================================================= */

async function getArticle(
  slug: string,
): Promise<Article | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(
      `
        id,
        title,
        slug,
        subtitle,
        excerpt,
        content,
        status,
        published_at,
        updated_at,
        reading_time,
        cover_image_url,
        seo_title,
        seo_description,
        categories (
          name,
          slug
        ),
        authors (
          name,
          slug,
          avatar_url
        )
      `,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error || !data) {
    return null;
  }

  return data as Article;
}

/* =========================================================
   GET SIDEBAR STORIES
========================================================= */

async function getSidebarStories(
  article: Article,
): Promise<{
  related: StoryCard[];
  latest: StoryCard[];
  more: StoryCard[];
  category: StoryCard[];
}> {
  const supabase = await createClient();

  const categorySlug = article.categories?.slug;

  const relatedPromise = categorySlug
    ? supabase
      .from("articles")
      .select(
        `
            id,
            title,
            slug,
            excerpt,
            cover_image_url,
            published_at,
            categories!inner (
              slug
            )
          `,
      )
      .eq("status", "published")
      .eq("categories.slug", categorySlug)
      .neq("id", article.id)
      .order("published_at", {
        ascending: false,
      })
      .limit(8)
    : Promise.resolve({
      data: [],
      error: null,
    });

  const latestPromise = supabase
    .from("articles")
    .select(
      `
        id,
        title,
        slug,
        excerpt,
        cover_image_url,
        published_at
      `,
    )
    .eq("status", "published")
    .neq("id", article.id)
    .order("published_at", {
      ascending: false,
    })
    .limit(8);

  const morePromise = supabase
    .from("articles")
    .select(
      `
        id,
        title,
        slug,
        excerpt,
        cover_image_url,
        published_at
      `,
    )
    .eq("status", "published")
    .neq("id", article.id)
    .order("published_at", {
      ascending: false,
    })
    .range(8, 15);

  const categoryPromise = categorySlug
    ? supabase
      .from("articles")
      .select(
        `
            id,
            title,
            slug,
            excerpt,
            cover_image_url,
            published_at,
            categories!inner (
              slug
            )
          `,
      )
      .eq("status", "published")
      .eq("categories.slug", categorySlug)
      .neq("id", article.id)
      .order("published_at", {
        ascending: false,
      })
      .range(8, 15)
    : Promise.resolve({
      data: [],
      error: null,
    });

  const [
    relatedResult,
    latestResult,
    moreResult,
    categoryResult,
  ] = await Promise.all([
    relatedPromise,
    latestPromise,
    morePromise,
    categoryPromise,
  ]);

  return {
    related:
      (relatedResult.data || []) as StoryCard[],

    latest:
      (latestResult.data || []) as StoryCard[],

    more:
      (moreResult.data || []) as StoryCard[],

    category:
      (categoryResult.data || []) as StoryCard[],
  };
}

/* =========================================================
   SEO METADATA
========================================================= */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const article = await getArticle(slug);

  if (!article) {
    return {
      title: "Story Not Found | The Next Angle",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    article.seo_title?.trim() ||
    article.title;

  const description =
    article.seo_description?.trim() ||
    article.excerpt ||
    article.subtitle ||
    `Read ${article.title} on The Next Angle — See The Story Differently.`;

  const canonical =
    `${baseUrl}/story/${article.slug}`;

  const articleImage =
    article.cover_image_url ||
    `${baseUrl}/opengraph-image`;

  return {
    title,
    description,

    alternates: {
      canonical,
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

    keywords: [
      article.title,
      article.categories?.name || "",
      "The Next Angle",
      "India News",
      "News",
      "Stories",
      "Analysis",
    ].filter(Boolean),

    authors: article.authors?.name
      ? [
        {
          name: article.authors.name,
        },
      ]
      : [
        {
          name: "The Next Angle",
        },
      ],

    openGraph: {
      type: "article",
      url: canonical,
      title,
      description,
      siteName: "The Next Angle",
      locale: "en_IN",

      publishedTime:
        article.published_at || undefined,

      modifiedTime:
        article.updated_at || undefined,

      section:
        article.categories?.name || undefined,

      authors: article.authors?.name
        ? [article.authors.name]
        : ["The Next Angle"],

      images: [
        {
          url: articleImage,
          width: article.cover_image_url
            ? 1600
            : 1200,
          height: article.cover_image_url
            ? 900
            : 630,
          alt: article.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [articleImage],
    },
  };
}

/* =========================================================
   COMPACT STORY CARD
========================================================= */

function CompactStoryCard({
  story,
}: {
  story: StoryCard;
}) {
  return (
    <Link
      href={`/story/${story.slug}`}
      className="
        group
        flex
        min-w-0
        gap-2.5
        border-b
        border-black/10
        py-3.5
      "
    >
      {/* IMAGE */}

      <div
        className="
          relative
          h-[64px]
          w-[76px]
          shrink-0
          overflow-hidden
          bg-black/5
          sm:h-[68px]
          sm:w-[76px]
        "
      >
        {story.cover_image_url ? (
          <Image
            src={story.cover_image_url}
            alt={story.title}
            fill
            sizes="76px"
            className="
              object-cover
              transition-transform
              duration-300
              group-hover:scale-105
            "
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-black/5">
            <span className="text-[8px] font-bold uppercase tracking-[0.08em] text-black/25">
              TNA
            </span>
          </div>
        )}
      </div>

      {/* TITLE */}

      <div className="min-w-0 flex-1">
        <h3
          className="
            line-clamp-3
            text-[11px]
            font-medium
            leading-[1.35]
            text-black
            transition-colors
            group-hover:text-[#F22B2B]
            sm:text-[12px]
          "
        >
          {story.title}
        </h3>
      </div>
    </Link>
  );
}

/* =========================================================
   SIDEBAR SECTION
========================================================= */

function SidebarSection({
  title,
  stories,
}: {
  title: string;
  stories: StoryCard[];
}) {
  if (!stories.length) {
    return null;
  }

  return (
    <section className="border-t border-black/70 pt-3">
      <h2 className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-black">
        {title}
      </h2>

      <div className="grid grid-cols-2 gap-x-4 lg:grid-cols-1">
        {stories.map((story) => (
          <CompactStoryCard
            key={story.id}
            story={story}
          />
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   SIDEBAR LABEL
========================================================= */

function SidebarLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-black/70 pt-3">
      <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">
        {children}
      </h2>
    </div>
  );
}

/* =========================================================
   AUTHOR BLOCK
========================================================= */

function ArticleAuthorBlock({
  author,
}: {
  author: Article["authors"];
}) {
  if (!author?.name) {
    return null;
  }

  return (
    <section className="border-t border-black/15 pt-6">
      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/40">
        Written By
      </p>

      <div className="mt-4 flex items-center gap-3">
        {author.avatar_url ? (
          <div className="relative h-11 w-11 shrink-0 overflow-hidden bg-black/5">
            <Image
              src={author.avatar_url}
              alt={author.name}
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-black text-[11px] font-bold text-white">
            {author.name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="min-w-0">
          {author.slug ? (
            <Link
              href={`/author/${author.slug}`}
              className="text-sm font-bold text-black transition-colors hover:text-[#F22B2B]"
            >
              {author.name}
            </Link>
          ) : (
            <p className="text-sm font-bold text-black">
              {author.name}
            </p>
          )}

          <p className="mt-1 text-[10px] uppercase tracking-[0.08em] text-black/40">
            The Next Angle
          </p>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   READ NEXT CARD
========================================================= */

function ReadNextCard({
  story,
}: {
  story: StoryCard;
}) {
  return (
    <Link
      href={`/story/${story.slug}`}
      className="
        group
        block
        border
        border-black/15
        bg-white
        p-4
        transition-colors
        hover:border-[#0A0A0A]
        hover:bg-[#0A0A0A]
        hover:text-white
      "
    >
      <div className="flex gap-4">
        {story.cover_image_url && (
          <div className="relative h-20 w-28 shrink-0 overflow-hidden bg-black/5">
            <Image
              src={story.cover_image_url}
              alt={story.title}
              fill
              sizes="112px"
              className="object-cover"
            />
          </div>
        )}

        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
            Read Next
          </p>

          <h3 className="mt-2 line-clamp-3 text-sm font-bold leading-[1.35] group-hover:text-white">
            {story.title}
          </h3>

          <span className="mt-3 block text-[9px] font-bold uppercase tracking-[0.12em] text-black/45 group-hover:text-white/60">
            Continue Reading →
          </span>
        </div>
      </div>
    </Link>
  );
}

/* =========================================================
   MORE STORIES GRID
========================================================= */

function MoreStoryCard({
  story,
}: {
  story: StoryCard;
}) {
  return (
    <Link
      href={`/story/${story.slug}`}
      className="group block"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/5">
        {story.cover_image_url ? (
          <Image
            src={story.cover_image_url}
            alt={story.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-black/5">
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-black/25">
              The Next Angle
            </span>
          </div>
        )}
      </div>

      <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.14em] text-[#F22B2B]">
        {story.published_at ? "Latest Story" : "Story"}
      </p>

      <h3 className="mt-1 line-clamp-3 text-sm font-bold leading-[1.35] text-black transition-colors group-hover:text-[#F22B2B]">
        {story.title}
      </h3>
    </Link>
  );
}

/* =========================================================
   STORY PAGE
========================================================= */

export default async function StoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const sidebar =
    await getSidebarStories(article);

  const categoryName =
    article.categories?.name ||
    "News & Trends";

  const categorySlug =
    article.categories?.slug ||
    "news-trends";

  const authorName =
    article.authors?.name ||
    "The Next Angle";

  const canonicalUrl =
    `${baseUrl}/story/${article.slug}`;

  const articleImage =
    article.cover_image_url ||
    `${baseUrl}/opengraph-image`;

  const readNext =
    sidebar.related[0] ||
    sidebar.latest[0] ||
    null;

  const moreStories = sidebar.latest
    .filter((story) => story.id !== readNext?.id)
    .slice(0, 3);

  /* =======================================================
     STRUCTURED DATA
  ======================================================= */

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",

    "@id": `${canonicalUrl}#article`,

    url: canonicalUrl,

    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },

    headline: article.title,

    description:
      article.excerpt ||
      article.subtitle ||
      article.seo_description ||
      "",

    image: [
      articleImage,
    ],

    datePublished:
      article.published_at || undefined,

    dateModified:
      article.updated_at ||
      article.published_at ||
      undefined,

    author: article.authors?.name
      ? {
        "@type": "Person",
        name: article.authors.name,

        ...(article.authors.slug
          ? {
            url: `${baseUrl}/author/${article.authors.slug}`,
          }
          : {}),
      }
      : {
        "@type": "Organization",
        name: "The Next Angle",
        url: baseUrl,
      },

    publisher: {
      "@type": "Organization",
      name: "The Next Angle",
      url: baseUrl,
    },

    articleSection: categoryName,

    isAccessibleForFree: true,

    ...(article.reading_time
      ? {
        timeRequired:
          `PT${article.reading_time}M`,
      }
      : {}),
  };
  /* =======================================================
     BREADCRUMB STRUCTURED DATA
  ======================================================= */

  const breadcrumbData = {
    "@context": "https://schema.org",

    "@type": "BreadcrumbList",

    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryName,
        item: `${baseUrl}/category/${categorySlug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      {/* =================================================
          NEWS ARTICLE JSON-LD
      ================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            structuredData,
          ),
        }}
      />

      {/* =================================================
          BREADCRUMB JSON-LD
      ================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbData,
          ),
        }}
      />

      {/* =================================================
          ARTICLE VIEW TRACKER
      ================================================== */}

      <ArticleViewTracker
        articleId={article.id}
      />

      <main className="w-full bg-[#F7F5F0]">

        {/* =================================================
            ARTICLE HEADER
        ================================================== */}

        <header className="mx-auto w-full max-w-[1200px] px-5 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pt-12">

          {/* BREADCRUMB */}

          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-bold uppercase tracking-[0.13em] text-black/40"
          >
            <Link
              href="/"
              className="transition-colors hover:text-[#F22B2B]"
            >
              Home
            </Link>

            <span className="text-black/20">
              /
            </span>

            <Link
              href={`/category/${categorySlug}`}
              className="transition-colors hover:text-[#F22B2B]"
            >
              {categoryName}
            </Link>

            <span className="text-black/20">
              /
            </span>

            <span className="max-w-[280px] truncate text-black/50 sm:max-w-[500px]">
              {article.title}
            </span>
          </nav>

          {/* CATEGORY */}

          <div className="mb-4 flex items-center gap-2">
            <Link
              href={`/category/${categorySlug}`}
              className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F22B2B] transition-opacity hover:opacity-70"
            >
              {categoryName}
            </Link>

            <span className="text-[10px] text-black/30">
              /
            </span>

            <span className="text-[10px] uppercase tracking-[0.12em] text-black/50">
              The Next Angle
            </span>
          </div>

          {/* TITLE */}

          <h1 className="max-w-[1200px] text-[34px] font-bold leading-[1.05] tracking-[-0.035em] text-black sm:text-[42px] md:text-[50px] lg:text-[58px]">
            {article.title}
          </h1>

          {/* SUBTITLE */}

          {article.subtitle && (
            <p className="mt-5 max-w-[920px] text-[16px] leading-[1.55] text-black/65 sm:text-[18px]">
              {article.subtitle}
            </p>
          )}

          {/* META */}

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-black/15 pb-6 text-[10px] uppercase tracking-[0.08em] text-black/50">

            <span>
              By{" "}
              <span className="font-semibold text-black">
                {authorName}
              </span>
            </span>

            <span className="h-1 w-1 bg-black/30" />

            <ArticleTime
              publishedAt={
                article.published_at ?? null
              }
            />

            {article.reading_time && (
              <>
                <span className="h-1 w-1 bg-black/30" />

                <span>
                  {article.reading_time} min read
                </span>
              </>
            )}

          </div>
        </header>

        {/* =================================================
            MAIN ARTICLE + SIDE BARS
        ================================================== */}

        <div className="mx-auto mt-10 grid w-full max-w-[1320px] grid-cols-1 gap-8 px-5 pb-16 sm:px-6 lg:mt-12 lg:grid-cols-[220px_minmax(0,760px)_220px] lg:items-start lg:gap-8 lg:px-6 xl:gap-10">

          {/* =================================================
              LEFT SIDEBAR
          ================================================== */}

          <aside className="order-2 lg:order-1 lg:sticky lg:top-4 lg:self-start lg:pr-2">
            <div className="space-y-7">

              <SidebarSection
                title="Related Stories"
                stories={sidebar.related.slice(0, 8)}
              />

              <SidebarSection
                title="Latest Stories"
                stories={sidebar.latest.slice(0, 8)}
              />

              <SidebarSection
                title="More Stories"
                stories={sidebar.more.slice(0, 8)}
              />

              <SidebarSection
                title={`More From ${categoryName}`}
                stories={sidebar.category.slice(0, 8)}
              />

            </div>
          </aside>

          {/* =================================================
              MAIN ARTICLE
          ================================================== */}

          <article className="order-1 min-w-0 lg:order-2">

            {/* SHARE TOP */}

            <div className="mb-7">
              <ArticleShare
                title={article.title}
                url={canonicalUrl}
              />
            </div>

            {/* EXCERPT */}

            {article.excerpt && (
              <p className="mb-8 border-l-2 border-[#F22B2B] pl-4 text-[16px] font-medium leading-[1.6] text-black/75 sm:text-[18px]">
                {article.excerpt}
              </p>
            )}

            {/* COVER IMAGE */}

            <div className="mb-9 w-full sm:mb-10">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/5">

                {article.cover_image_url ? (
                  <Image
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 760px"
                    quality={75}
                    className="object-cover"
                  />
                ) : (
                  <Image
                    src="/opengraph-image"
                    alt="The Next Angle"
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 760px"
                    quality={75}
                    className="object-cover"
                  />
                )}

              </div>
            </div>

            {/* ARTICLE CONTENT */}

            <div
              className="
                prose
                prose-neutral
                max-w-none
                prose-headings:font-bold
                prose-headings:tracking-[-0.02em]
                prose-p:text-[16px]
                prose-p:leading-[1.8]
                prose-p:text-black/85
                prose-a:text-[#F22B2B]
                prose-a:no-underline
                hover:prose-a:underline
                prose-strong:text-black
                prose-img:w-full
                prose-img:object-cover
                sm:prose-p:text-[17px]
                sm:prose-p:leading-[1.85]
              "
            >
              <ArticleContent
                content={article.content}
              />
            </div>

            {/* READ NEXT */}

            {readNext && (
              <div className="mt-12">
                <ReadNextCard
                  story={readNext}
                />
              </div>
            )}

            {/* SHARE BOTTOM */}

            <div className="mt-10 border-t border-black/15 pt-6">
              <ArticleShare
                title={article.title}
                url={canonicalUrl}
              />
            </div>

            {/* AUTHOR */}

            <div className="mt-10">
              <ArticleAuthorBlock
                author={article.authors}
              />
            </div>

            {/* FILED UNDER */}

            <div className="mt-10 border-t border-black/15 pt-6">

              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/45">
                Filed Under
              </p>

              <Link
                href={`/category/${categorySlug}`}
                className="mt-2 inline-block text-[13px] font-semibold text-black transition-colors hover:text-[#F22B2B]"
              >
                {categoryName}
              </Link>

            </div>

          </article>

          {/* =================================================
              RIGHT SIDEBAR
          ================================================== */}

          <aside className="order-3 lg:sticky lg:top-4 lg:self-start lg:pl-2">
            <div className="space-y-7">

              {/* TRENDING NOW */}

              <section>
                <SidebarLabel>
                  Trending Now
                </SidebarLabel>

                <div className="grid grid-cols-2 gap-x-4 lg:grid-cols-1">
                  {sidebar.latest
                    .slice(0, 6)
                    .map((story) => (
                      <CompactStoryCard
                        key={`trending-${story.id}`}
                        story={story}
                      />
                    ))}
                </div>
              </section>

              {/* LATEST UPDATES */}

              <SidebarSection
                title="Latest Updates"
                stories={sidebar.latest.slice(2, 8)}
              />

              {/* MORE TO READ */}

              <SidebarSection
                title="More To Read"
                stories={sidebar.more.slice(0, 6)}
              />

              {/* DAILY ANGLE */}

              <section className="border-t border-black/70 pt-3">

                <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">
                  The Daily Angle
                </h2>

                <Link
                  href="/daily-angle"
                  className="mt-3 block border-b border-black/10 pb-3"
                >
                  <p className="text-[11px] font-semibold leading-[1.45] text-black transition-colors hover:text-[#F22B2B]">
                    One story. One different
                    perspective. Read today&apos;s
                    Daily Angle.
                  </p>

                  <span className="mt-2 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#F22B2B]">
                    Read The Daily Angle →
                  </span>
                </Link>

              </section>

              {/* NEWSLETTER */}

              <section className="border-t border-black/70 pt-3">

                <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-black">
                  Newsletter
                </h2>

                <p className="mt-3 text-[11px] leading-[1.5] text-black/65">
                  Get important stories and
                  different perspectives from
                  The Next Angle.
                </p>

                <Link
                  href="/newsletter"
                  className="mt-3 inline-flex border-b border-black pb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-black transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
                >
                  Subscribe →
                </Link>

              </section>

            </div>
          </aside>

        </div>

        {/* =================================================
            MORE FROM THE NEXT ANGLE
        ================================================== */}

        {moreStories.length > 0 && (
          <section className="border-t border-black/15">
            <div className="mx-auto w-full max-w-[1280px] px-5 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">

              <div className="mb-7 flex items-end justify-between gap-5 border-b border-black/15 pb-5">

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                    Continue Reading
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                    More From The Next Angle
                  </h2>
                </div>

                <Link
                  href="/latest"
                  className="hidden border border-black/20 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-black hover:bg-black hover:text-white sm:inline-flex"
                >
                  View Latest →
                </Link>

              </div>

              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {moreStories.map((story) => (
                  <MoreStoryCard
                    key={story.id}
                    story={story}
                  />
                ))}
              </div>

              <Link
                href="/latest"
                className="mt-7 inline-flex border border-black/20 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-black hover:bg-black hover:text-white sm:hidden"
              >
                View Latest →
              </Link>

            </div>
          </section>
        )}

      </main>
    </>
  );
}