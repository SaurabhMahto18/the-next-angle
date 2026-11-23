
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
      <span className="h-[6px] w-[6px] bg-[#D52B2B]" />

      <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-black/55">
        {children}
      </span>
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
  if (!author?.name) return null;

  return (
    <section className="flex items-center gap-4 border-y border-[#24262B]/12 py-6">
      {author.avatar_url ? (
        <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-[#E9E6DE]">
          <Image
            src={author.avatar_url}
            alt={author.name}
            fill
            unoptimized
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
            className="mt-1 block text-sm font-bold transition-colors hover:text-[#D52B2B]"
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
                unoptimized
                sizes="(max-width: 760px) 100vw, 850px"
                className="object-cover"
              />
            </div>

            <div className="mt-5 grid grid-cols-[35px_1fr] gap-3">
              <span className="pt-1 text-[11px] font-bold text-[#D52B2B]">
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ArticleViewTracker articleId={article.id} />

      <main className="min-h-screen bg-[#F3F4F6] text-[#171717]">
        <div className="mx-auto max-w-[1340px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-12">
            <article className="min-w-0">
              <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-[13px] text-[#606875]">
                <Link href="/" className="transition-colors hover:text-[#D52B2B]">Home</Link>
                <span className="text-[#A0A5AD]">›</span>
                <Link href={`/category/${categorySlug}`} className="transition-colors hover:text-[#D52B2B]">{categoryName}</Link>
              </nav>

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <Link href={`/category/${categorySlug}`} className="inline-flex rounded-[4px] bg-[#D52B2B] px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.04em] text-white hover:bg-[#B91F27]">
                  {categoryName}
                </Link>
                {(article.is_photo_story || article.is_visual_story) && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#777]">
                    {article.is_photo_story ? "Photo Story" : "Visual Story"}
                  </span>
                )}
              </div>

              <h1 className="max-w-[1000px] font-serif text-[34px] font-bold leading-[1.08] tracking-[-0.035em] text-[#111] sm:text-[42px] md:text-[48px] xl:text-[52px]">
                {article.title}
              </h1>

              {article.subtitle && (
                <p className="mt-4 max-w-[940px] font-serif text-[17px] leading-[1.55] text-[#687386] sm:text-[19px] sm:leading-[1.6]">
                  {article.subtitle}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#D9DCE1] pb-5 text-[12px] font-semibold leading-relaxed">
                <div>
                  <span className="text-[#333]">Published By: </span>
                  {article.authors?.slug ? (
                    <Link href={`/author/${article.authors.slug}`} className="underline decoration-[#9CA3AF] underline-offset-2 hover:text-[#D52B2B]">{authorName}</Link>
                  ) : (
                    <span>{authorName}</span>
                  )}
                  <span className="font-normal text-[#606875]">, The Next Angle</span>
                </div>
                {article.published_at && (
                  <div className="text-[#606875]">
                    <span className="font-bold text-[#333]">Published: </span>
                    <ArticleTime publishedAt={article.published_at ?? null} />
                  </div>
                )}
                {article.reading_time && <span className="text-[#606875]">{article.reading_time} min read</span>}
              </div>

              <figure className="mt-6">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E5E7EB]">
                  <Image src={articleImage} alt={article.title} fill unoptimized priority sizes="(max-width: 1024px) 100vw, 950px" quality={85} className="object-cover" />
                </div>
              </figure>

              <div className="mt-7 flex items-center justify-between gap-4 border-b border-[#D9DCE1] pb-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#777]">Share this story</span>
                <ArticleShare title={article.title} url={canonicalUrl} />
              </div>

              {article.excerpt && (
                <section
                  aria-label="Story summary"
                  className="article-intro relative mt-8 overflow-hidden border-y border-[#D9DCE1] bg-white px-5 py-5 sm:px-7 sm:py-6"
                >
                  <div className="absolute inset-y-0 left-0 w-[4px] bg-[#D52B2B]" />
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">
                    In Brief
                  </p>
                  <p className="max-w-[900px] font-serif text-[18px] font-medium leading-[1.65] text-[#24262B] sm:text-[20px] sm:leading-[1.7]">
                    {article.excerpt}
                  </p>
                </section>
              )}

              {hasPhotoStory && editorialStory.photoStory && (
                <div className="my-10"><PhotoStorySection story={editorialStory.photoStory} /></div>
              )}

              {hasVisualStory && editorialStory.visualStory && (
                <VisualStorySection story={editorialStory.visualStory} />
              )}

              {article.content?.trim() && (
                <div className="article-reading-content prose prose-neutral mt-7 max-w-none prose-headings:mb-4 prose-headings:mt-10 prose-headings:font-serif prose-headings:font-bold prose-headings:leading-[1.2] prose-headings:tracking-[-0.025em] prose-h2:text-[25px] prose-h3:text-[21px] prose-p:mb-6 prose-p:text-[17px] prose-p:leading-[1.85] prose-p:text-[#252932] prose-a:font-semibold prose-a:text-[#D52B2B] prose-a:underline-offset-4 hover:prose-a:underline prose-strong:font-bold prose-strong:text-[#171717] prose-img:my-8 prose-img:w-full prose-img:object-cover prose-blockquote:border-l-[#D52B2B] prose-blockquote:bg-white prose-blockquote:py-2 prose-blockquote:text-[#555] sm:prose-p:text-[18px] sm:prose-p:leading-[1.9] [&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mr-2 [&>p:first-child]:first-letter:mt-1 [&>p:first-child]:first-letter:font-serif [&>p:first-child]:first-letter:text-[64px] [&>p:first-child]:first-letter:font-bold [&>p:first-child]:first-letter:leading-[0.8] [&>p:first-child]:first-letter:text-[#D52B2B]">
                  <ArticleContent content={article.content} />
                </div>
              )}

              <div className="mt-10 border-y border-[#D9DCE1] py-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#D52B2B]">The Next Angle</p>
                    <p className="mt-1 font-serif text-[18px] font-semibold">Share this perspective.</p>
                  </div>
                  <ArticleShare title={article.title} url={canonicalUrl} />
                </div>
              </div>

              <div className="mt-8"><ArticleAuthorBlock author={article.authors} /></div>
            </article>

            <aside className="min-w-0 space-y-6 lg:sticky lg:top-6 lg:self-start">
              <div className="border border-[#E0E3E8] bg-white p-5 sm:p-6">
                <div className="mb-2 flex items-center justify-between border-b-2 border-[#D52B2B] pb-3">
                  <h2 className="text-[15px] font-extrabold uppercase tracking-[0.035em]">Related News</h2>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9298A2]">Stories</span>
                </div>
                {sidebar.related.length ? (
                  <div className="divide-y divide-dashed divide-[#E1E4E9]">
                    {sidebar.related.slice(0, 5).map((story) => (
                      <Link key={story.id} href={`/story/${story.slug}`} className="group grid grid-cols-[16px_1fr] gap-3 py-3.5 last:pb-0">
                        <span className="mt-0.5 text-[14px] font-black text-[#D52B2B]">•</span>
                        <span className="font-serif text-[16px] font-semibold leading-[1.3] text-[#171717] transition-colors group-hover:text-[#D52B2B]">{story.title}</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-sm text-[#777]">More stories from this section are coming soon.</p>
                )}
              </div>

              <div className="border border-[#E0E3E8] bg-white p-5 sm:p-6">
                <div className="mb-2 border-b-2 border-[#D52B2B] pb-3">
                  <h2 className="text-[15px] font-extrabold uppercase tracking-[0.035em]">More to Read</h2>
                </div>
                <div className="divide-y divide-dashed divide-[#E1E4E9]">
                  {sidebar.latest.slice(0, 6).map((story, index) => (
                    <Link key={story.id} href={`/story/${story.slug}`} className="group grid grid-cols-[25px_1fr] gap-3 py-3.5 last:pb-0">
                      <span className="font-serif text-[22px] font-bold leading-none text-[#D52B2B]">{index + 1}</span>
                      <span className="font-serif text-[15px] font-semibold leading-[1.32] text-[#171717] transition-colors group-hover:text-[#D52B2B]">{story.title}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border border-[#E0E3E8] bg-white p-5 text-center sm:p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#858B95]">Stay connected</p>
                <h2 className="mt-2 font-serif text-[22px] font-bold">The Next Angle</h2>
                <p className="mx-auto mt-2 max-w-[260px] text-[12px] leading-[1.7] text-[#687386]">Get important stories and fresh perspectives delivered to your inbox.</p>
                <Link href="/newsletter" className="mt-4 inline-flex items-center justify-center rounded-[4px] bg-[#D52B2B] px-5 py-3 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#24262B]">Follow our coverage <span className="ml-2">↗</span></Link>
              </div>

              {sidebar.category.length > 0 && (
                <div className="border border-[#E0E3E8] bg-white p-5 sm:p-6">
                  <div className="mb-2 border-b-2 border-[#D52B2B] pb-3">
                    <h2 className="text-[15px] font-extrabold uppercase tracking-[0.035em]">More in {categoryName}</h2>
                  </div>
                  <div className="divide-y divide-dashed divide-[#E1E4E9]">
                    {sidebar.category.slice(0, 4).map((story) => (
                      <Link key={story.id} href={`/story/${story.slug}`} className="group block py-3.5 font-serif text-[15px] font-semibold leading-[1.35] transition-colors hover:text-[#D52B2B]">{story.title}</Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>

        <section className="border-t border-[#E0E3E8] bg-white">
          <div className="mx-auto flex max-w-[1340px] flex-col justify-between gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D52B2B]">Keep exploring</p>
              <h2 className="mt-1 font-serif text-[24px] font-bold tracking-[-0.025em]">There is more to the story.</h2>
            </div>
            <Link href="/latest" className="inline-flex items-center justify-between gap-8 border border-[#24262B] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white">Explore all stories <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </main>
    </>
  );
}
