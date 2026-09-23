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

  is_photo_story?: boolean | null;
  is_visual_story?: boolean | null;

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

type PhotoStoryItem = {
  id: string;
  image_url: string;
  caption?: string | null;
  sort_order: number;
};

type PhotoStoryData = {
  id: string;
  article_id: string;
  items: PhotoStoryItem[];
};

type VisualStoryItem = {
  id: string;
  image_url: string;
  slide_title?: string | null;
  description?: string | null;
  sort_order: number;
};

type VisualStoryData = {
  id: string;
  article_id: string;
  items: VisualStoryItem[];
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
        is_photo_story,
        is_visual_story,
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
   GET EXACT PHOTO / VISUAL STORY DATA
========================================================= */

async function getEditorialStory(
  article: Article,
): Promise<{
  photoStory: PhotoStoryData | null;
  visualStory: VisualStoryData | null;
}> {
  const supabase = await createClient();

  let photoStory: PhotoStoryData | null = null;
  let visualStory: VisualStoryData | null = null;

  /*
   * PHOTO STORY
   *
   * Only fetch when THIS exact article is marked
   * as a Photo Story.
   */

  if (article.is_photo_story) {
    const { data: story, error: storyError } =
      await supabase
        .from("photo_stories")
        .select("id, article_id")
        .eq("article_id", article.id)
        .maybeSingle();

    if (storyError) {
      console.error(
        "Photo Story fetch error:",
        storyError,
      );
    }

    if (story) {
      const { data: items, error: itemsError } =
        await supabase
          .from("photo_story_items")
          .select(
            `
              id,
              image_url,
              caption,
              sort_order
            `,
          )
          .eq("photo_story_id", story.id)
          .order("sort_order", {
            ascending: true,
          });

      if (itemsError) {
        console.error(
          "Photo Story items fetch error:",
          itemsError,
        );
      }

      photoStory = {
        id: story.id,
        article_id: story.article_id,
        items: (items ?? []) as PhotoStoryItem[],
      };
    }
  }

  /*
   * VISUAL STORY
   *
   * Only fetch when THIS exact article is marked
   * as a Visual Story.
   */

  if (article.is_visual_story) {
    const { data: story, error: storyError } =
      await supabase
        .from("visual_stories")
        .select("id, article_id")
        .eq("article_id", article.id)
        .maybeSingle();

    if (storyError) {
      console.error(
        "Visual Story fetch error:",
        storyError,
      );
    }

    if (story) {
      const { data: items, error: itemsError } =
        await supabase
          .from("visual_story_items")
          .select(
            `
              id,
              image_url,
              slide_title,
              description,
              sort_order
            `,
          )
          .eq("visual_story_id", story.id)
          .order("sort_order", {
            ascending: true,
          });

      if (itemsError) {
        console.error(
          "Visual Story items fetch error:",
          itemsError,
        );
      }

      visualStory = {
        id: story.id,
        article_id: story.article_id,
        items: (items ?? []) as VisualStoryItem[],
      };
    }
  }

  return {
    photoStory,
    visualStory,
  };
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
      .eq(
        "categories.slug",
        categorySlug,
      )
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
      (relatedResult.data ||
        []) as StoryCard[],

    latest:
      (latestResult.data ||
        []) as StoryCard[],

    more:
      (moreResult.data ||
        []) as StoryCard[],

    category:
      (categoryResult.data ||
        []) as StoryCard[],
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

  const article =
    await getArticle(slug);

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
      className="group flex min-w-0 gap-2.5 border-b border-black/10 py-3"
    >
      <div className="relative h-[58px] w-[58px] shrink-0 overflow-hidden bg-black/5 sm:h-[62px] sm:w-[62px]">
        {story.cover_image_url ? (
          <Image
            src={story.cover_image_url}
            alt={story.title}
            fill
            sizes="62px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-black/5">
            <span className="text-[8px] font-bold uppercase tracking-[0.08em] text-black/25">
              TNA
            </span>
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-3 text-[10px] font-medium leading-[1.35] text-black transition-colors group-hover:text-[#F22B2B] sm:text-[11px]">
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
      <h2 className="mb-2.5 text-[9px] font-bold uppercase tracking-[0.16em] text-black">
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
      <h2 className="text-[9px] font-bold uppercase tracking-[0.16em] text-black">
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
            {author.name
              .charAt(0)
              .toUpperCase()}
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
   PHOTO STORY SECTION
   EXACT editorial data only
========================================================= */
function PhotoStorySection({
  story,
}: {
  story: {
    id: string;
    items: {
      id: string;
      image_url: string;
      caption?: string | null;
      sort_order: number;
    }[];
  };
}) {
  const photos = [...story.items].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  if (!photos.length) {
    return null;
  }

  return (
    <section className="mt-12 border-t border-black/10 pt-8 sm:mt-16 sm:pt-10">
      {/* SECTION HEADER */}

      <div className="mb-8 border-b border-black/10 pb-5 sm:mb-10">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
          The Next Angle
        </p>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-2xl font-black tracking-[-0.04em] sm:text-3xl">
            Photo Stories
          </h2>

          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">
            {photos.length} {photos.length === 1 ? "Photo" : "Photos"}
          </span>
        </div>
      </div>

      {/* PHOTO STORY ITEMS */}

      <div className="space-y-10 sm:space-y-14">
        {photos.map((photo, index) => {
          const photoNumber = String(index + 1).padStart(2, "0");
          const totalPhotos = photos.length;

          return (
            <article
              key={photo.id}
              className="group overflow-hidden border border-black/10 bg-white"
            >
              {/* IMAGE */}

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E8E5DE] sm:aspect-[16/9]">
                <Image
                  src={photo.image_url}
                  alt={
                    photo.caption ||
                    `Photo ${index + 1} from this Photo Story`
                  }
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 760px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />

                {/* PHOTO NUMBER */}

                <div className="absolute bottom-0 left-0 bg-[#0A0A0A] px-3 py-2.5 text-white">
                  <span className="text-[10px] font-black uppercase tracking-[0.14em]">
                    {photoNumber}/{totalPhotos}
                  </span>
                </div>
              </div>

              {/* CONTENT */}

              <div className="p-5 sm:p-7">
                <div className="flex items-start justify-between gap-5">
                  <div className="min-w-0">
                    {photo.caption && (
                      <p className="text-[16px] font-semibold leading-[1.55] tracking-[-0.01em] text-[#0A0A0A] sm:text-[18px]">
                        {photo.caption}
                      </p>
                    )}

                   
                  </div>

                  {/* READ MORE */}

                  <span className="hidden shrink-0 text-[9px] font-black uppercase tracking-[0.14em] text-[#F22B2B] sm:block">
                    ...Read More
                  </span>
                </div>

                {/* MOBILE READ MORE */}

                <div className="mt-5 sm:hidden">
                  <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[#F22B2B]">
                    ...Read More
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
/* =========================================================
   VISUAL STORY SECTION
   EXACT editorial data only
========================================================= */

function VisualStorySection({
  story,
}: {
  story: VisualStoryData;
}) {
  if (!story.items.length) {
    return null;
  }

  return (
    <section className="mb-10 border-y border-black/15 py-8">
      <div className="mb-7">
        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
          Visual Story
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] sm:text-3xl">
          Explore The Story
        </h2>

        <p className="mt-2 text-sm leading-6 text-black/55">
          A visual breakdown curated by The Next Angle.
        </p>
      </div>

      <div className="space-y-10">
        {story.items.map(
          (item, index) => (
            <article
              key={item.id}
              className="border-b border-black/10 pb-10 last:border-b-0 last:pb-0"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/5">
                <Image
                  src={item.image_url}
                  alt={
                    item.slide_title ||
                    `Visual Story ${index + 1}`
                  }
                  fill
                  sizes="(max-width: 760px) 100vw, 760px"
                  className="object-cover"
                />
              </div>

              <div className="mt-5">
                <div className="flex items-start gap-4">
                  <span className="pt-1 text-sm font-black text-[#F22B2B]">
                    {String(index + 1).padStart(
                      2,
                      "0",
                    )}
                  </span>

                  <div className="min-w-0">
                    {item.slide_title && (
                      <h3 className="text-xl font-black leading-tight tracking-[-0.02em] sm:text-2xl">
                        {item.slide_title}
                      </h3>
                    )}

                    {item.description && (
                      <p className="mt-3 text-[15px] leading-7 text-black/65">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ),
        )}
      </div>
    </section>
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

  /*
   * IMPORTANT:
   *
   * This fetch is based ONLY on the current article.id.
   * No random article is used for Photo/Visual Stories.
   */

  const [
    sidebar,
    editorialStory,
  ] = await Promise.all([
    getSidebarStories(article),
    getEditorialStory(article),
  ]);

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

  const hasPhotoStory =
    Boolean(
      editorialStory.photoStory?.items.length,
    );

  const hasVisualStory =
    Boolean(
      editorialStory.visualStory?.items.length,
    );

  /* =======================================================
     STRUCTURED DATA
  ======================================================= */

  const structuredData = {
    "@context": "https://schema.org",

    "@type": "NewsArticle",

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

      ...(article.authors?.slug
        ? {
          url: `${baseUrl}/author/${article.authors.slug}`,
        }
        : {}),
    },

    publisher: {
      "@type": "Organization",
      name: "The Next Angle",
      url: baseUrl,

      logo: {
        "@type": "ImageObject",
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
      {/* =================================================
          JSON-LD
      ================================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              structuredData,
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

        <header className="mx-auto w-full max-w-[1080px] px-5 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pt-12">

          {/* CATEGORY */}

          <div className="mb-4 flex items-center gap-2">
            <Link
              href={`/category/${article.categories?.slug ||
                "news-trends"
                }`}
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

          <h1 className="max-w-[1020px] text-[34px] font-bold leading-[1.05] tracking-[-0.035em] text-black sm:text-[42px] md:text-[50px] lg:text-[58px]">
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
                article.published_at ??
                null
              }
            />

            {article.reading_time && (
              <>
                <span className="h-1 w-1 bg-black/30" />

                <span>
                  {article.reading_time} min
                  read
                </span>
              </>
            )}

          </div>
        </header>

        {/* =================================================
            ARTICLE COVER IMAGE
        ================================================== */}

        <div className="mx-auto mt-8 w-full max-w-[1200px] px-5 sm:mt-10 sm:px-6 lg:px-8">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/5">

            {article.cover_image_url ? (
              <Image
                src={article.cover_image_url}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1200px) 100vw, 1200px"
                quality={75}
                className="object-cover"
              />
            ) : (
              <Image
                src="/opengraph-image"
                alt="The Next Angle"
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1200px) 100vw, 1200px"
                quality={75}
                className="object-cover"
              />
            )}

          </div>
        </div>

        {/* =================================================
            MAIN ARTICLE + SIDE BARS
        ================================================== */}

        <div className="mx-auto mt-10 grid w-full max-w-[1280px] grid-cols-1 gap-8 px-5 pb-16 sm:px-6 lg:mt-12 lg:grid-cols-[200px_minmax(0,760px)_200px] lg:items-start lg:gap-8 lg:px-6 xl:grid-cols-[210px_minmax(0,760px)_210px] xl:gap-10">

          {/* =================================================
              LEFT SIDEBAR
          ================================================== */}

          <aside className="order-2 lg:order-1 lg:sticky lg:top-4 lg:self-start lg:pr-2">
            <div className="space-y-7">

              <SidebarSection
                title="Related Stories"
                stories={
                  sidebar.related.slice(
                    0,
                    8,
                  )
                }
              />

              <SidebarSection
                title="Latest Stories"
                stories={
                  sidebar.latest.slice(
                    0,
                    8,
                  )
                }
              />

              <SidebarSection
                title="More Stories"
                stories={
                  sidebar.more.slice(
                    0,
                    8,
                  )
                }
              />

              <SidebarSection
                title={`More From ${categoryName}`}
                stories={
                  sidebar.category.slice(
                    0,
                    8,
                  )
                }
              />

            </div>
          </aside>

          {/* =================================================
              MAIN ARTICLE CONTENT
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

            {/* =================================================
                EXACT PHOTO STORY
            ================================================== */}

            {hasPhotoStory &&
              editorialStory.photoStory && (
                <PhotoStorySection story={editorialStory.photoStory} />
              )}
            {/* =================================================
                EXACT VISUAL STORY
            ================================================== */}

            {hasVisualStory &&
              editorialStory.visualStory && (
                <VisualStorySection
                  story={
                    editorialStory.visualStory
                  }
                />
              )}

            {/* =================================================
                STANDARD ARTICLE CONTENT
            ================================================== */}

            {article.content?.trim() && (
              <div className="prose prose-neutral max-w-none prose-headings:font-bold prose-headings:tracking-[-0.02em] prose-p:text-[16px] prose-p:leading-[1.8] prose-p:text-black/85 prose-a:text-[#F22B2B] prose-a:no-underline hover:prose-a:underline prose-strong:text-black prose-img:w-full prose-img:object-cover sm:prose-p:text-[17px] sm:prose-p:leading-[1.85]">

                <ArticleContent
                  content={article.content}
                />

              </div>
            )}

            {/* =================================================
                SHARE BOTTOM
            ================================================== */}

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
                href={`/category/${article.categories?.slug ||
                  "news-trends"
                  }`}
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
                stories={
                  sidebar.latest.slice(
                    2,
                    8,
                  )
                }
              />

              {/* MORE TO READ */}

              <SidebarSection
                title="More To Read"
                stories={
                  sidebar.more.slice(
                    0,
                    6,
                  )
                }
              />

              {/* DAILY ANGLE */}

              <section className="border-t border-black/70 pt-3">

                <h2 className="text-[9px] font-bold uppercase tracking-[0.16em] text-black">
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

                <h2 className="text-[9px] font-bold uppercase tracking-[0.16em] text-black">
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
      </main>
    </>
  );
}