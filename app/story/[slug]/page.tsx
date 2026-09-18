import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleShare from "@/components/ArticleShare";
import AuthorBox from "@/components/article/AuthorBox";
import ArticleViewTracker from "@/app/ArticleViewTracker";
import ArticleCover from "@/app/ArticleCover";
import ArticleTime from "@/app/ArticleTime";
import ArticleContent from "@/app/ArticleContent";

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

  const categorySlug =
    article.categories?.slug;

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
      .eq(
        "categories.slug",
        categorySlug,
      )
      .neq("id", article.id)
      .order("published_at", {
        ascending: false,
      })
      .limit(5)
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
    .limit(5);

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
    .range(5, 9);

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
      .eq(
        "categories.slug",
        categorySlug,
      )
      .neq("id", article.id)
      .order("published_at", {
        ascending: false,
      })
      .range(5, 9)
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
   METADATA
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
      title:
        "Story Not Found | The Next Angle",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    article.seo_title ||
    article.title;

  const description =
    article.seo_description ||
    article.excerpt ||
    article.subtitle ||
    `Read ${article.title} on The Next Angle — See The Story Differently.`;

  const canonical =
    `${baseUrl}/story/${article.slug}`;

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
        article.published_at ||
        undefined,

      modifiedTime:
        article.updated_at ||
        undefined,

      section:
        article.categories?.name ||
        undefined,

      authors: article.authors?.name
        ? [article.authors.name]
        : ["The Next Angle"],

      images: article.cover_image_url
        ? [
          {
            url: article.cover_image_url,
            width: 1600,
            height: 900,
            alt: article.title,
          },
        ]
        : [
          {
            url:
              `${baseUrl}/opengraph-image`,
            width: 1200,
            height: 630,
            alt: "The Next Angle",
          },
        ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,

      images: [
        article.cover_image_url ||
        `${baseUrl}/opengraph-image`,
      ],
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
        py-3
      "
    >
      {/* IMAGE */}

      <div
        className="
          relative
          h-[56px]
          w-[64px]
          shrink-0
          overflow-hidden
          bg-black/5

          sm:h-[60px]
          sm:w-[70px]

          lg:h-[58px]
          lg:w-[68px]
        "
      >
        {story.cover_image_url ? (
          <Image
            src={story.cover_image_url}
            alt={story.title}
            fill
            sizes="
              (max-width: 640px) 64px,
              (max-width: 1024px) 70px,
              68px
            "
            className="
              object-cover
              transition-transform
              duration-300
              group-hover:scale-105
            "
          />
        ) : (
          <div className="h-full w-full bg-black/5" />
        )}
      </div>

      {/* TITLE */}

      <div className="min-w-0 flex-1">
        <h3
          className="
            line-clamp-3
            text-[10px]
            font-semibold
            leading-[1.35]
            text-black

            sm:text-[11px]

            lg:text-[10px]
            xl:text-[11px]

            transition-colors
            group-hover:text-[#F22B2B]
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
      {/* SECTION TITLE */}

      <h2
        className="
          mb-2
          text-[9px]
          font-bold
          uppercase
          tracking-[0.16em]
          text-black
        "
      >
        {title}
      </h2>

      {/*

        MOBILE:
        2 columns

        DESKTOP:
        1 column

      */}

      <div
        className="
          grid
          grid-cols-2
          gap-x-3

          lg:grid-cols-1
        "
      >
        {stories
          .slice(0, 5)
          .map((story) => (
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
      <h2
        className="
          text-[9px]
          font-bold
          uppercase
          tracking-[0.16em]
          text-black
        "
      >
        {children}
      </h2>
    </div>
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

  const article =
    await getArticle(slug);

  if (!article) {
    notFound();
  }

  const sidebar =
    await getSidebarStories(article);

  const categoryName =
    article.categories?.name ||
    "News & Trends";

  const authorName =
    article.authors?.name ||
    "The Next Angle";

  const canonicalUrl =
    `${baseUrl}/story/${article.slug}`;

  const articleImage =
    article.cover_image_url ||
    `${baseUrl}/opengraph-image`;

  /* =======================================================
     STRUCTURED DATA
  ======================================================= */

  const structuredData = {
    "@context":
      "https://schema.org",

    "@type":
      "NewsArticle",

    "@id":
      `${canonicalUrl}#article`,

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

    image: [articleImage],

    datePublished:
      article.published_at ||
      undefined,

    dateModified:
      article.updated_at ||
      article.published_at ||
      undefined,

    author: {
      "@type": "Person",
      name: authorName,

      url: article.authors?.slug
        ? `${baseUrl}/author/${article.authors.slug}`
        : undefined,
    },

    publisher: {
      "@type":
        "Organization",

      name:
        "The Next Angle",

      url: baseUrl,

      logo: {
        "@type":
          "ImageObject",

        url:
          `${baseUrl}/opengraph-image`,
      },
    },

    articleSection:
      categoryName,

    ...(article.reading_time
      ? {
        timeRequired:
          `PT${article.reading_time}M`,
      }
      : {}),
  };

  return (
    <>
      {/* =====================================================
          STRUCTURED DATA
      ====================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              structuredData,
            ),
        }}
      />

      {/* =====================================================
          VIEW TRACKER
      ====================================================== */}

      <ArticleViewTracker
        articleId={article.id}
      />

      <main className="w-full bg-[#F7F5F0]">

        {/* ===================================================
            ARTICLE HEADER
        ==================================================== */}

        <header
          className="
            mx-auto
            w-full
            max-w-[1000px]
            px-5
            pt-8

            sm:px-6
            sm:pt-10

            lg:px-8
            lg:pt-12
          "
        >
          {/* CATEGORY */}

          <div className="mb-4 flex items-center gap-2">
            <Link
              href={`/category/${article.categories?.slug ||
                "news-trends"
                }`}
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[#F22B2B]
                transition-opacity
                hover:opacity-70
              "
            >
              {categoryName}
            </Link>

            <span className="text-[10px] text-black/30">
              /
            </span>

            <span
              className="
                text-[10px]
                uppercase
                tracking-[0.12em]
                text-black/50
              "
            >
              The Next Angle
            </span>
          </div>

          {/* TITLE */}

          <h1
            className="
              max-w-[920px]
              text-[34px]
              font-bold
              leading-[1.05]
              tracking-[-0.035em]
              text-black

              sm:text-[42px]

              md:text-[50px]

              lg:text-[58px]
            "
          >
            {article.title}
          </h1>

          {/* SUBTITLE */}

          {article.subtitle && (
            <p
              className="
                mt-5
                max-w-[820px]
                text-[16px]
                leading-[1.55]
                text-black/65

                sm:text-[18px]
              "
            >
              {article.subtitle}
            </p>
          )}

          {/* META */}

          <div
            className="
              mt-6
              flex
              flex-wrap
              items-center
              gap-x-4
              gap-y-2
              border-b
              border-black/15
              pb-6
              text-[10px]
              uppercase
              tracking-[0.08em]
              text-black/50
            "
          >
            <span>
              By{" "}
              <span className="font-semibold text-black">
                {authorName}
              </span>
            </span>

            <span className="h-1 w-1 bg-black/30" />

            <ArticleTime
              publishedAt={
                article.published_at ??
                null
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

        {/* ===================================================
            COVER IMAGE

            IMPORTANT:
            Cover image remains here.
        ==================================================== */}

        <div
          className="
            mx-auto
            mt-7
            w-full
            max-w-[1200px]
            px-5

            sm:mt-9
            sm:px-6

            lg:mt-10
            lg:px-8
          "
        >
          <ArticleCover
            src={
              article.cover_image_url ??
              null
            }
            alt={article.title}
          />
        </div>

        {/* ===================================================
            MAIN ARTICLE + SIDEBARS
        ==================================================== */}

        <div
          className="
            mx-auto
            mt-8
            grid
            w-full
            max-w-[1280px]
            grid-cols-1
            gap-8
            px-5
            pb-16

            sm:px-6

            lg:mt-12
            lg:grid-cols-[210px_minmax(0,760px)_210px]
            lg:items-start
            lg:gap-8
            lg:px-6

            xl:gap-10
          "
        >

          {/* =================================================
              MAIN ARTICLE

              MOBILE FIRST
          ================================================== */}

          <article
            className="
              order-1
              min-w-0
              lg:order-2
            "
          >

            {/* SHARE */}

            <div className="mb-6 sm:mb-7">
              <ArticleShare
                title={article.title}
                slug={article.slug}
              />
            </div>

            {/* EXCERPT */}

            {article.excerpt && (
              <p
                className="
                  mb-7
                  border-l-2
                  border-[#F22B2B]
                  pl-4
                  text-[15px]
                  font-medium
                  leading-[1.65]
                  text-black/75

                  sm:mb-8
                  sm:text-[18px]
                "
              >
                {article.excerpt}
              </p>
            )}

            {/* =================================================
                ARTICLE CONTENT

                Read Full Story is handled inside
                ArticleContent.tsx
            ================================================== */}

            <ArticleContent
              content={article.content}
            />

            {/* SHARE AGAIN */}

            <div
              className="
                mt-8
                border-t
                border-black/15
                pt-6

                sm:mt-10
              "
            >
              <ArticleShare
                title={article.title}
                slug={article.slug}
              />
            </div>

            {/* AUTHOR */}

            <div className="mt-8 sm:mt-10">
              <AuthorBox
                name={article.authors?.name ?? "The Next Angle"}
                slug={article.authors?.slug ?? null}
                avatarUrl={article.authors?.avatar_url ?? null}
              />
            </div>

           
          </article>

          {/* =================================================
              LEFT SIDEBAR

              DESKTOP ONLY STICKY

              NO overflow
              NO internal scrollbar
          ================================================== */}

          <aside
            className="
              order-2
              hidden

              lg:order-1
              lg:block
              lg:sticky
              lg:top-4
              lg:self-start
              lg:pr-1
            "
          >
            <div className="space-y-7">

              {/* RELATED */}

              <SidebarSection
                title="Related Stories"
                stories={sidebar.related.slice(
                  0,
                  5,
                )}
              />

              {/* LATEST */}

              <SidebarSection
                title="Latest Stories"
                stories={sidebar.latest.slice(
                  0,
                  5,
                )}
              />

              {/* MORE */}

              <SidebarSection
                title="More Stories"
                stories={sidebar.more.slice(
                  0,
                  5,
                )}
              />

              {/* CATEGORY */}

              <SidebarSection
                title={`More From ${categoryName}`}
                stories={sidebar.category.slice(
                  0,
                  5,
                )}
              />
            </div>
          </aside>

          {/* =================================================
              RIGHT SIDEBAR

              DESKTOP STICKY

              NO INTERNAL SCROLL
          ================================================== */}

          <aside
            className="
              order-3
              hidden

              lg:order-3
              lg:block
              lg:sticky
              lg:top-4
              lg:self-start
              lg:pl-1
            "
          >
            <div className="space-y-7">

              {/* TRENDING */}

              <section>
                <SidebarLabel>
                  Trending Now
                </SidebarLabel>

                <div className="grid grid-cols-1">
                  {sidebar.latest
                    .slice(0, 5)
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
                stories={sidebar.latest.slice(
                  0,
                  5,
                )}
              />

              {/* MORE TO READ */}

              <SidebarSection
                title="More To Read"
                stories={sidebar.more.slice(
                  0,
                  5,
                )}
              />

              {/* DAILY ANGLE */}

              <section className="border-t border-black/70 pt-3">
                <h2
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-black
                  "
                >
                  The Daily Angle
                </h2>

                <Link
                  href="/daily-angle"
                  className="
                    mt-3
                    block
                    border-b
                    border-black/10
                    pb-3
                  "
                >
                  <p
                    className="
                      text-[11px]
                      font-semibold
                      leading-[1.45]
                      text-black
                      transition-colors
                      hover:text-[#F22B2B]
                    "
                  >
                    One story. One different
                    perspective. Read today&apos;s
                    Daily Angle.
                  </p>

                  <span
                    className="
                      mt-2
                      block
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-[#F22B2B]
                    "
                  >
                    Read The Daily Angle →
                  </span>
                </Link>
              </section>

              {/* NEWSLETTER */}

              <section className="border-t border-black/70 pt-3">
                <h2
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-black
                  "
                >
                  Newsletter
                </h2>

                <p
                  className="
                    mt-3
                    text-[11px]
                    leading-[1.5]
                    text-black/65
                  "
                >
                  Get important stories and
                  different perspectives from
                  The Next Angle.
                </p>

                <Link
                  href="/newsletter"
                  className="
                    mt-3
                    inline-flex
                    border-b
                    border-black
                    pb-1
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.12em]
                    text-black
                    transition-colors
                    hover:border-[#F22B2B]
                    hover:text-[#F22B2B]
                  "
                >
                  Subscribe →
                </Link>
              </section>
            </div>
          </aside>

          {/* =================================================
              MOBILE SIDEBARS

              2-COLUMN GRID

              Each section = 4-5 stories
          ================================================== */}

          <div
            className="
              order-2
              space-y-8

              lg:hidden
            "
          >

            {/* RELATED */}

            <SidebarSection
              title="Related Stories"
              stories={sidebar.related.slice(
                0,
                4,
              )}
            />

            {/* LATEST */}

            <SidebarSection
              title="Latest Stories"
              stories={sidebar.latest.slice(
                0,
                4,
              )}
            />

            {/* TRENDING */}

            <SidebarSection
              title="Trending Now"
              stories={sidebar.latest.slice(
                0,
                4,
              )}
            />

            {/* MORE STORIES */}

            <SidebarSection
              title="More Stories"
              stories={sidebar.more.slice(
                0,
                4,
              )}
            />

            {/* CATEGORY */}

            <SidebarSection
              title={`More From ${categoryName}`}
              stories={sidebar.category.slice(
                0,
                4,
              )}
            />

            {/* DAILY ANGLE */}

            <section className="border-t border-black/70 pt-3">
              <h2
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-black
                "
              >
                The Daily Angle
              </h2>

              <Link
                href="/daily-angle"
                className="
                  mt-3
                  block
                  border-b
                  border-black/10
                  pb-4
                "
              >
                <p
                  className="
                    text-[12px]
                    font-semibold
                    leading-[1.5]
                    text-black
                  "
                >
                  One story. One different
                  perspective. Read today&apos;s
                  Daily Angle.
                </p>

                <span
                  className="
                    mt-3
                    inline-block
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.12em]
                    text-[#F22B2B]
                  "
                >
                  Read The Daily Angle →
                </span>
              </Link>
            </section>

            {/* NEWSLETTER */}

            <section className="border-t border-black/70 pt-3">
              <h2
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-black
                "
              >
                Newsletter
              </h2>

              <p
                className="
                  mt-3
                  text-[12px]
                  leading-[1.55]
                  text-black/65
                "
              >
                Get important stories and
                different perspectives from
                The Next Angle.
              </p>

              <Link
                href="/newsletter"
                className="
                  mt-4
                  inline-flex
                  border-b
                  border-black
                  pb-1
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-black
                  transition-colors
                  hover:border-[#F22B2B]
                  hover:text-[#F22B2B]
                "
              >
                Subscribe →
              </Link>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}