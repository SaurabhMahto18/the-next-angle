
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleContent from "@/app/ArticleContent";
import ArticleShare from "@/components/ArticleShare";
import ArticleViewTracker from "@/app/ArticleViewTracker";
import ArticleTime from "@/app/ArticleTime";
import PhotoStorySection from "./PhotoStorySection";

import { createClient } from "@/lib/supabase/server";

/* =========================================================
   TYPES
========================================================= */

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
  title?: string | null;
  description?: string | null;
  caption?: string | null;
  credit?: string | null;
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
    .select(`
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
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error || !data) {
    return null;
  }

  return data as Article;
}

/* =========================================================
   GET PHOTO / VISUAL STORY DATA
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

  // PHOTO STORY

  if (article.is_photo_story) {
    const { data: story, error: storyError } =
      await supabase
        .from("photo_stories")
        .select("id, article_id")
        .eq("article_id", article.id)
        .maybeSingle();

    if (storyError) {
      console.error("Photo Story fetch error:", storyError);
    }

    if (story) {
      const { data: items, error: itemsError } =
        await supabase
          .from("photo_story_items")
          .select(`
            id,
            image_url,
            title,
            description,
            caption,
            credit,
            sort_order
          `)
          .eq("photo_story_id", story.id)
          .order("sort_order", { ascending: true });

      if (itemsError) {
        console.error("Photo Story items fetch error:", itemsError);
      }

      photoStory = {
        id: story.id,
        article_id: story.article_id,
        items: (items ?? []) as PhotoStoryItem[],
      };
    }
  }

  // VISUAL STORY

  if (article.is_visual_story) {
    const { data: story, error: storyError } =
      await supabase
        .from("visual_stories")
        .select("id, article_id")
        .eq("article_id", article.id)
        .maybeSingle();

    if (storyError) {
      console.error("Visual Story fetch error:", storyError);
    }

    if (story) {
      const { data: items, error: itemsError } =
        await supabase
          .from("visual_story_items")
          .select(`
            id,
            image_url,
            slide_title,
            description,
            sort_order
          `)
          .eq("visual_story_id", story.id)
          .order("sort_order", { ascending: true });

      if (itemsError) {
        console.error("Visual Story items fetch error:", itemsError);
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
  category: StoryCard[];
}> {
  const supabase = await createClient();

  const categorySlug = article.categories?.slug;

  const relatedPromise = categorySlug
    ? supabase
        .from("articles")
        .select(`
          id,
          title,
          slug,
          excerpt,
          cover_image_url,
          published_at,
          categories!inner (
            slug
          )
        `)
        .eq("status", "published")
        .eq("categories.slug", categorySlug)
        .neq("id", article.id)
        .order("published_at", { ascending: false })
        .limit(6)
    : Promise.resolve({
        data: [],
        error: null,
      });

  const latestPromise = supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      excerpt,
      cover_image_url,
      published_at
    `)
    .eq("status", "published")
    .neq("id", article.id)
    .order("published_at", { ascending: false })
    .limit(8);

  const categoryPromise = categorySlug
    ? supabase
        .from("articles")
        .select(`
          id,
          title,
          slug,
          excerpt,
          cover_image_url,
          published_at,
          categories!inner (
            slug
          )
        `)
        .eq("status", "published")
        .eq("categories.slug", categorySlug)
        .neq("id", article.id)
        .order("published_at", { ascending: false })
        .range(6, 11)
    : Promise.resolve({
        data: [],
        error: null,
      });

  const [relatedResult, latestResult, categoryResult] =
    await Promise.all([
      relatedPromise,
      latestPromise,
      categoryPromise,
    ]);

  if (relatedResult.error) {
    console.error("Related stories error:", relatedResult.error);
  }

  if (latestResult.error) {
    console.error("Latest stories error:", latestResult.error);
  }

  if (categoryResult.error) {
    console.error("Category stories error:", categoryResult.error);
  }

  return {
    related: (relatedResult.data ?? []) as StoryCard[],
    latest: (latestResult.data ?? []) as StoryCard[],
    category: (categoryResult.data ?? []) as StoryCard[],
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

  const title = article.seo_title || article.title;

  const description =
    article.seo_description ||
    article.excerpt ||
    article.subtitle ||
    `Read ${article.title} on The Next Angle — See The Story Differently.`;

  const canonical = `${baseUrl}/story/${article.slug}`;

  const image =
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

    authors: [
      {
        name: article.authors?.name || "The Next Angle",
      },
    ],

    openGraph: {
      type: "article",
      url: canonical,
      title,
      description,
      siteName: "The Next Angle",
      locale: "en_IN",
      publishedTime: article.published_at || undefined,
      modifiedTime: article.updated_at || undefined,
      section: article.categories?.name || undefined,

      authors: [
        article.authors?.name || "The Next Angle",
      ],

      images: [
        {
          url: image,
          width: 1600,
          height: 900,
          alt: article.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/* =========================================================
   SECTION LABEL
========================================================= */

function SectionLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-[6px] w-[6px] bg-[#F22B2B]" />

      <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-black/55">
        {children}
      </span>
    </div>
  );
}

/* =========================================================
   STORY CARD
========================================================= */

function StoryCardItem({
  story,
  index,
}: {
  story: StoryCard;
  index: number;
}) {
  return (
    <Link
      href={`/story/${story.slug}`}
      className="group grid grid-cols-[82px_1fr] gap-3 border-b border-black/10 py-4 last:border-0"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#E9E6DE]">
        {story.cover_image_url ? (
          <Image
            src={story.cover_image_url}
            alt={story.title}
            fill
            sizes="82px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[9px] font-bold text-black/30">
            TNA
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-center">
        <span className="mb-1.5 text-[9px] font-semibold text-[#F22B2B]">
          {String(index + 1).padStart(2, "0")}
        </span>

        <h3 className="line-clamp-3 text-[11px] font-semibold leading-[1.5] text-black transition-colors group-hover:text-[#F22B2B]">
          {story.title}
        </h3>
      </div>
    </Link>
  );
}

/* =========================================================
   SIDEBAR STORY LIST
========================================================= */

function SidebarStoryList({
  title,
  stories,
}: {
  title: string;
  stories: StoryCard[];
}) {
  if (!stories.length) return null;

  return (
    <section>
      <div className="flex items-center justify-between border-b border-black pb-3">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.15em]">
          {title}
        </h2>

        <span className="text-[9px] text-black/35">
          {String(stories.length).padStart(2, "0")}
        </span>
      </div>

      <div>
        {stories.map((story, index) => (
          <StoryCardItem
            key={story.id}
            story={story}
            index={index}
          />
        ))}
      </div>
    </section>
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
  if (!author?.name) return null;

  return (
    <section className="flex items-center gap-4 border-y border-black/15 py-6">
      {author.avatar_url ? (
        <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-[#E9E6DE]">
          <Image
            src={author.avatar_url}
            alt={author.name}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-black text-sm font-semibold text-white">
          {author.name.charAt(0).toUpperCase()}
        </div>
      )}

      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-black/40">
          Written by
        </p>

        {author.slug ? (
          <Link
            href={`/author/${author.slug}`}
            className="mt-1 block text-sm font-bold transition-colors hover:text-[#F22B2B]"
          >
            {author.name}
          </Link>
        ) : (
          <p className="mt-1 text-sm font-bold">
            {author.name}
          </p>
        )}

        <p className="mt-1 text-[10px] text-black/45">
          The Next Angle
        </p>
      </div>
    </section>
  );
}

/* =========================================================
   VISUAL STORY
========================================================= */

function VisualStorySection({
  story,
}: {
  story: VisualStoryData;
}) {
  if (!story.items.length) return null;

  return (
    <section className="my-12 border-y border-black/15 py-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <SectionLabel>
            Visual Story
          </SectionLabel>

          <h2 className="mt-4 text-[27px] font-semibold leading-tight tracking-[-0.04em] sm:text-[34px]">
            Explore the story.
          </h2>
        </div>

        <span className="pb-1 text-[10px] text-black/40">
          {story.items.length} frames
        </span>
      </div>

      <div className="space-y-12">
        {story.items.map((item, index) => (
          <article key={item.id}>
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9E6DE]">
              <Image
                src={item.image_url}
                alt={
                  item.slide_title ||
                  `Visual story frame ${index + 1}`
                }
                fill
                sizes="(max-width: 760px) 100vw, 850px"
                className="object-cover"
              />
            </div>

            <div className="mt-5 grid grid-cols-[35px_1fr] gap-3">
              <span className="pt-1 text-[11px] font-bold text-[#F22B2B]">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div>
                {item.slide_title && (
                  <h3 className="text-[20px] font-semibold leading-tight tracking-[-0.03em] sm:text-[24px]">
                    {item.slide_title}
                  </h3>
                )}

                {item.description && (
                  <p className="mt-3 text-[14px] leading-[1.85] text-black/65">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          </article>
        ))}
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

  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const [sidebar, editorialStory] = await Promise.all([
    getSidebarStories(article),
    getEditorialStory(article),
  ]);

  const categoryName =
    article.categories?.name || "News & Trends";

  const categorySlug =
    article.categories?.slug || "news-trends";

  const authorName =
    article.authors?.name || "The Next Angle";

  const canonicalUrl =
    `${baseUrl}/story/${article.slug}`;

  const articleImage =
    article.cover_image_url ||
    `${baseUrl}/opengraph-image`;

  const hasPhotoStory =
    Boolean(editorialStory.photoStory?.items.length);

  const hasVisualStory =
    Boolean(editorialStory.visualStory?.items.length);

  /* =======================================================
     STRUCTURED DATA
  ======================================================= */

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${canonicalUrl}#article`,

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

    datePublished: article.published_at || undefined,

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
        url: `${baseUrl}/opengraph-image`,
      },
    },

    articleSection: categoryName,

    ...(article.reading_time
      ? {
          timeRequired: `PT${article.reading_time}M`,
        }
      : {}),
  };

  return (
    <>
      {/* STRUCTURED DATA */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />

      <ArticleViewTracker articleId={article.id} />

      <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

        {/* =================================================
            TOP BAR
        ================================================== */}

        <div className="border-b border-black/15">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-3 sm:px-8 lg:px-10">
            <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.15em]">
              <Link href="/" className="hover:text-[#F22B2B]">
                Home
              </Link>

              <span className="text-black/25">/</span>

              <Link href="/latest" className="hover:text-[#F22B2B]">
                Stories
              </Link>

              <span className="text-black/25">/</span>

              <span className="text-[#F22B2B]">
                {categoryName}
              </span>
            </div>

            <span className="hidden text-[9px] font-medium uppercase tracking-[0.17em] text-black/40 sm:block">
              The Next Angle — See the story differently.
            </span>

            <Link
              href="/latest"
              className="text-[9px] font-bold uppercase tracking-[0.13em] hover:text-[#F22B2B]"
            >
              Latest ↗
            </Link>
          </div>
        </div>

        {/* =================================================
            THREE COLUMN EDITORIAL LAYOUT

            LEFT SIDEBAR | CENTRE STORY | RIGHT SIDEBAR

            HEADLINE + IMAGE + CONTENT ALL IN CENTRE
        ================================================== */}

        <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-start gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[210px_minmax(0,1fr)_210px] lg:gap-8 lg:px-10 lg:py-12 xl:grid-cols-[230px_minmax(0,850px)_230px] xl:gap-12">

          {/* =================================================
              LEFT SIDEBAR
          ================================================== */}

          <aside className="order-2 min-w-0 space-y-10 lg:order-1 lg:sticky lg:top-6 lg:self-start">

            <SidebarStoryList
              title="Related Stories"
              stories={sidebar.related}
            />

            <SidebarStoryList
              title="Latest Stories"
              stories={sidebar.latest.slice(0, 5)}
            />

            <section className="border-t border-black pt-4">
              <SectionLabel>
                Explore Categories
              </SectionLabel>

              <Link
                href={`/category/${categorySlug}`}
                className="mt-4 flex items-center justify-between border-b border-black/10 py-3 text-[12px] font-semibold transition-colors hover:text-[#F22B2B]"
              >
                {categoryName}
                <span>↗</span>
              </Link>

              <Link
                href="/latest"
                className="flex items-center justify-between border-b border-black/10 py-3 text-[12px] font-semibold transition-colors hover:text-[#F22B2B]"
              >
                All Stories
                <span>↗</span>
              </Link>
            </section>

          </aside>

          {/* =================================================
              CENTRE — COMPLETE MAIN STORY

              TITLE
              SUBTITLE
              AUTHOR
              COVER IMAGE
              EXCERPT
              PHOTO / VISUAL STORY
              ARTICLE CONTENT
              SHARE
              AUTHOR PROFILE
          ================================================== */}

          <article className="order-1 mx-auto w-full min-w-0 max-w-[850px] lg:order-2">

            {/* CATEGORY + STORY TYPE */}

            <div className="mb-5 flex flex-wrap items-center gap-3">
              <Link
                href={`/category/${categorySlug}`}
                className="bg-[#F22B2B] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.13em] text-white transition-opacity hover:opacity-80"
              >
                {categoryName}
              </Link>

              {article.is_photo_story && (
                <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-black/45">
                  Photo Story
                </span>
              )}

              {article.is_visual_story && (
                <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-black/45">
                  Visual Story
                </span>
              )}

              {!article.is_photo_story &&
                !article.is_visual_story && (
                  <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-black/45">
                    The Latest Perspective
                  </span>
                )}
            </div>

            {/* MAIN HEADLINE */}

            <h1 className="text-[36px] font-semibold leading-[1.07] tracking-[-0.055em] sm:text-[44px] md:text-[52px] lg:text-[57px]">
              {article.title}
            </h1>

            {/* SUBTITLE */}

            {article.subtitle && (
              <p className="mt-5 max-w-[780px] text-[15px] leading-[1.75] text-black/65 sm:text-[17px]">
                {article.subtitle}
              </p>
            )}

            {/* AUTHOR AND PUBLISHING DETAILS */}

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-black/15 py-4">

              <div className="flex items-center gap-2.5">
                {article.authors?.avatar_url ? (
                  <div className="relative h-9 w-9 shrink-0 overflow-hidden bg-[#E9E6DE]">
                    <Image
                      src={article.authors.avatar_url}
                      alt={authorName}
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-black text-[11px] font-semibold text-white">
                    {authorName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <p className="text-[8px] uppercase tracking-[0.12em] text-black/40">
                    Written by
                  </p>

                  {article.authors?.slug ? (
                    <Link
                      href={`/author/${article.authors.slug}`}
                      className="mt-0.5 block text-[11px] font-bold hover:text-[#F22B2B]"
                    >
                      {authorName}
                    </Link>
                  ) : (
                    <p className="mt-0.5 text-[11px] font-bold">
                      {authorName}
                    </p>
                  )}
                </div>
              </div>

              <span className="hidden h-7 w-px bg-black/15 sm:block" />

              <div>
                <p className="text-[8px] uppercase tracking-[0.12em] text-black/40">
                  Published
                </p>

                <div className="mt-1 text-[10px] font-medium">
                  <ArticleTime
                    publishedAt={article.published_at ?? null}
                  />
                </div>
              </div>

              {article.reading_time && (
                <>
                  <span className="hidden h-7 w-px bg-black/15 sm:block" />

                  <div>
                    <p className="text-[8px] uppercase tracking-[0.12em] text-black/40">
                      Reading time
                    </p>

                    <p className="mt-1 text-[10px] font-medium">
                      {article.reading_time} min read
                    </p>
                  </div>
                </>
              )}

            </div>

            {/* COVER IMAGE — CENTRE */}

            <figure className="mt-8">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E9E6DE]">
                <Image
                  src={articleImage}
                  alt={article.title}
                  fill
                  priority
                  sizes="(max-width: 850px) 100vw, 850px"
                  quality={85}
                  className="object-cover"
                />
              </div>

              <figcaption className="flex justify-between gap-3 border-b border-black/15 py-3 text-[9px] uppercase tracking-[0.1em] text-black/40">
                <span>The Next Angle</span>
                <span>{categoryName}</span>
              </figcaption>
            </figure>

            {/* EXCERPT */}

            {article.excerpt && (
              <div className="mb-10 mt-9 border-l-[3px] border-[#F22B2B] py-1 pl-5 sm:pl-7">
                <p className="text-[16px] font-medium leading-[1.8] tracking-[-0.01em] text-black/75 sm:text-[18px]">
                  {article.excerpt}
                </p>
              </div>
            )}

            {/* SHARE TOP */}

            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-black/15 py-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-black/40">
                Share this story
              </p>

              <ArticleShare
                title={article.title}
                url={canonicalUrl}
              />
            </div>

            {/* PHOTO STORY */}

            {hasPhotoStory &&
              editorialStory.photoStory && (
                <div className="mb-12">
                  <PhotoStorySection
                    story={editorialStory.photoStory}
                  />
                </div>
              )}

            {/* VISUAL STORY */}

            {hasVisualStory &&
              editorialStory.visualStory && (
                <VisualStorySection
                  story={editorialStory.visualStory}
                />
              )}

            {/* MAIN ARTICLE CONTENT */}

            {article.content?.trim() && (
              <div className="article-reading-content prose prose-neutral max-w-none prose-headings:mb-5 prose-headings:mt-10 prose-headings:font-semibold prose-headings:leading-tight prose-headings:tracking-[-0.035em] prose-h2:text-[26px] prose-h3:text-[21px] prose-p:mb-6 prose-p:text-[16px] prose-p:leading-[1.95] prose-p:text-black/80 prose-a:font-medium prose-a:text-[#F22B2B] prose-a:no-underline hover:prose-a:underline prose-strong:font-semibold prose-strong:text-black prose-img:my-8 prose-img:w-full prose-img:object-cover prose-blockquote:border-l-[#F22B2B] prose-blockquote:text-black/70 sm:prose-p:text-[17px] sm:prose-p:leading-[2]">

                <ArticleContent
                  content={article.content}
                />

              </div>
            )}

            {/* SHARE BOTTOM */}

            <div className="mt-12 border-y border-black/15 py-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-black/40">
                    The Next Angle
                  </p>

                  <p className="mt-1 text-[12px] font-medium">
                    Share this perspective.
                  </p>
                </div>

                <ArticleShare
                  title={article.title}
                  url={canonicalUrl}
                />
              </div>
            </div>

            

          </article>

          {/* =================================================
              RIGHT SIDEBAR
          ================================================== */}

          <aside className="order-3 min-w-0 space-y-10 lg:sticky lg:top-6 lg:self-start">

            {/* TRENDING */}

            <SidebarStoryList
              title="Trending Stories"
              stories={sidebar.latest.slice(0, 5)}
            />

            {/* MORE CATEGORY STORIES */}

            <SidebarStoryList
              title="More From This Category"
              stories={sidebar.category.slice(0, 5)}
            />

            {/* DAILY ANGLE */}

            <section className="border-t border-black pt-4">
              <SectionLabel>
                The Daily Angle
              </SectionLabel>

              <h2 className="mt-4 text-[21px] font-semibold leading-[1.25] tracking-[-0.035em]">
                One story. A different perspective.
              </h2>

              <p className="mt-3 text-[12px] leading-[1.8] text-black/55">
                Discover the developments and ideas worth looking at more
                closely.
              </p>

              <Link
                href="/daily-angle"
                className="mt-5 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#F22B2B]"
              >
                Explore Daily Angle ↗
              </Link>
            </section>

            {/* NEWSLETTER */}

            <section className="border-t border-black pt-4">
              <SectionLabel>
                Stay informed
              </SectionLabel>

              <h2 className="mt-4 text-[21px] font-semibold leading-[1.25] tracking-[-0.035em]">
                Stories worth your attention.
              </h2>

              <p className="mt-3 text-[12px] leading-[1.8] text-black/55">
                Stay connected with The Next Angle and explore stories
                shaping our world.
              </p>

              <Link
                href="/newsletter"
                className="mt-5 flex items-center justify-between border-b border-black pb-3 text-[10px] font-bold uppercase tracking-[0.13em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
              >
                Subscribe to newsletter
                <span>↗</span>
              </Link>
            </section>

          </aside>

        </div>

        {/* =================================================
            BOTTOM EDITORIAL NAVIGATION
        ================================================== */}

        <section className="border-t border-black/15 bg-[#EEECE6]">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-5 py-9 sm:px-8 md:flex-row md:items-center lg:px-10">

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#F22B2B]">
                Keep exploring
              </p>

              <h2 className="mt-2 text-[23px] font-semibold tracking-[-0.04em] sm:text-[28px]">
                There is more to the story.
              </h2>
            </div>

            <Link
              href="/latest"
              className="group flex items-center justify-between gap-10 border border-black px-5 py-4 text-[9px] font-bold uppercase tracking-[0.15em] transition-all hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
            >
              Explore all stories

              <span className="text-[15px] transition-transform group-hover:translate-x-1">
                ↗
              </span>
            </Link>

          </div>
        </section>

      </main>
    </>
  );
}
