import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleContent from "@/app/ArticleContent";
import ArticleShare from "@/components/ArticleShare";
import ArticleViewTracker from "@/app/ArticleViewTracker";
import ArticleTime from "@/app/ArticleTime";
import ArticleActions from "@/components/article/ArticleActions";
import ArticleComments from "@/components/article/ArticleComments";
import PhotoStorySection from "./PhotoStorySection";
import { createClient } from "@/lib/supabase/server";

type StoryCard = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  cover_image_url?: string | null;
  published_at?: string | null;
};

type Subcategory = {
  name: string;
  slug: string;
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
  subcategories?: Subcategory[];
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

// Set NEXT_PUBLIC_SITE_URL to the production domain (for example, https://thenextangle.com).
// Keep this value identical to the domain used by the sitemap and site-wide metadata.
const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://thenextangle.vercel.app"
).replace(/\/$/, "");

function resolveImageUrl(url?: string | null): string {
  if (!url) return `${baseUrl}/opengraph-image`;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
}

function removeLeadingDuplicateTitle(content: string, title: string) {
  if (!content || !title) return content;

  const lines = content.split(/\r?\n/);
  const firstContentLineIndex = lines.findIndex(
    (line) => line.trim().length > 0
  );

  if (firstContentLineIndex === -1) return content;

  const normalize = (value: string) =>
    value
      .trim()
      .replace(/^#{1,6}\s+/, "")
      .replace(/^<h1(?:\s[^>]*)?>/i, "")
      .replace(/<\/h1>$/i, "")
      .replace(/^\*{1,3}|\*{1,3}$/g, "")
      .replace(/^_{1,3}|_{1,3}$/g, "")
      .replace(/^["'“”‘’]+|["'“”‘’]+$/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase();

  if (normalize(lines[firstContentLineIndex]) !== normalize(title)) {
    return content;
  }

  lines.splice(firstContentLineIndex, 1);
  return lines.join("\n").replace(/^\s*\n/, "");
}

/* =========================================================
   GET ARTICLE + SUBCATEGORIES
========================================================= */

async function getArticle(slug: string): Promise<Article | null> {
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
      categories:categories!articles_category_id_fkey (
        name,
        slug
      ),
      authors:authors!articles_author_id_fkey (
        name,
        slug,
        avatar_url
      )
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error) {
    console.error("[StoryPage] Article query failed:", {
      slug,
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return null;
  }

  if (!data) {
    console.warn("[StoryPage] No published article found:", slug);
    return null;
  }

  const article = data as Article;

  const { data: articleSubcategories, error: relationError } =
    await supabase
      .from("article_subcategories")
      .select("subcategory_id")
      .eq("article_id", article.id);

  if (relationError) {
    console.error("[StoryPage] Subcategory relation fetch failed:", relationError);
    article.subcategories = [];
    return article;
  }

  const subcategoryIds = (articleSubcategories ?? []).map(
    (item) => item.subcategory_id
  );

  if (subcategoryIds.length > 0) {
    const { data: subcategories, error: subcategoryError } =
      await supabase
        .from("subcategories")
        .select("name, slug")
        .in("id", subcategoryIds);

    if (subcategoryError) {
      console.error("[StoryPage] Subcategory details fetch failed:", subcategoryError);
      article.subcategories = [];
    } else {
      article.subcategories = (subcategories ?? []) as Subcategory[];
    }
  } else {
    article.subcategories = [];
  }

  return article;
}

/* =========================================================
   GET PHOTO / VISUAL STORY DATA
========================================================= */

async function getEditorialStory(article: Article): Promise<{
  photoStory: PhotoStoryData | null;
  visualStory: VisualStoryData | null;
}> {
  const supabase = await createClient();

  let photoStory: PhotoStoryData | null = null;
  let visualStory: VisualStoryData | null = null;

  const promises: Promise<void>[] = [];

  if (article.is_photo_story) {
    promises.push(
      (async () => {
        const { data: story, error: storyError } = await supabase
          .from("photo_stories")
          .select("id, article_id")
          .eq("article_id", article.id)
          .maybeSingle();

        if (storyError) {
          console.error("Photo Story fetch error:", storyError);
          return;
        }

        if (story) {
          const { data: items, error: itemsError } = await supabase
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
      })()
    );
  }

  if (article.is_visual_story) {
    promises.push(
      (async () => {
        const { data: story, error: storyError } = await supabase
          .from("visual_stories")
          .select("id, article_id")
          .eq("article_id", article.id)
          .maybeSingle();

        if (storyError) {
          console.error("Visual Story fetch error:", storyError);
          return;
        }

        if (story) {
          const { data: items, error: itemsError } = await supabase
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
      })()
    );
  }

  await Promise.all(promises);

  return { photoStory, visualStory };
}

/* =========================================================
   GET SIDEBAR STORIES (SINGLE CATEGORY QUERY + LATEST)
========================================================= */

async function getSidebarStories(article: Article): Promise<{
  related: StoryCard[];
  latest: StoryCard[];
  category: StoryCard[];
}> {
  const supabase = await createClient();
  const categorySlug = article.categories?.slug;

  const categoryPoolPromise = categorySlug
    ? supabase
        .from("articles")
        .select(`
          id,
          title,
          slug,
          excerpt,
          cover_image_url,
          published_at,
          categories:categories!articles_category_id_fkey!inner (
            slug
          )
        `)
        .eq("status", "published")
        .eq("categories.slug", categorySlug)
        .neq("id", article.id)
        .order("published_at", { ascending: false })
        .limit(12)
    : Promise.resolve({ data: [], error: null });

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

  const [categoryPoolResult, latestResult] = await Promise.all([
    categoryPoolPromise,
    latestPromise,
  ]);

  if (categoryPoolResult.error) {
    console.error("Category/related stories error:", categoryPoolResult.error);
  }

  if (latestResult.error) {
    console.error("Latest stories error:", latestResult.error);
  }

  const categoryPool = (categoryPoolResult.data ?? []) as StoryCard[];

  return {
    related: categoryPool.slice(0, 6),
    category: categoryPool.slice(6, 12),
    latest: (latestResult.data ?? []) as StoryCard[],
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
      robots: { index: false, follow: false },
    };
  }

  const title = article.seo_title || article.title;
  const rawDescription =
    article.seo_description ||
    article.excerpt ||
    article.subtitle ||
    `Read ${article.title} on The Next Angle — See The Story Differently.`;
  const description = rawDescription.replace(/\s+/g, " ").trim().slice(0, 160);

  const canonical = `${baseUrl}/story/${article.slug}`;
  const image = resolveImageUrl(article.cover_image_url);

  return {
    title,
    description,
    alternates: { canonical },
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
      ...(article.subcategories ?? []).map((item) => item.name),
      "The Next Angle",
      "Global & India Edition",
      "News",
      "Stories",
      "Analysis",
    ].filter(Boolean),
    authors: [{ name: article.authors?.name || "The Next Angle" }],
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
      authors: [article.authors?.name || "The Next Angle"],
      images: [
        {
          url: image,
          width: 1200,
          height: 675,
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

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-[6px] w-[6px] bg-[#D52B2B]" />
      <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-black/60">
        {children}
      </span>
    </div>
  );
}

/* =========================================================
   VISUAL STORY
========================================================= */

function VisualStorySection({ story }: { story: VisualStoryData }) {
  if (!story.items.length) return null;

  return (
    <section className="my-6 border-y border-black/15 py-5">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <SectionLabel>Visual Story</SectionLabel>
          <h2 className="mt-3 text-[24px] font-bold leading-tight tracking-[-0.03em] sm:text-[28px]">
            Explore the story.
          </h2>
        </div>

        <span className="pb-1 text-[10px] font-medium text-black/50">
          {story.items.length} frames
        </span>
      </div>

      <div className="space-y-7">
        {story.items.map((item, index) => (
          <article key={item.id}>
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9E6DE]">
              <Image
                src={resolveImageUrl(item.image_url)}
                alt={item.slide_title || `Visual story frame ${index + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 880px"
                quality={75}
                className="object-cover"
              />
            </div>

            <div className="mt-3 grid grid-cols-[28px_1fr] gap-2">
              <span className="pt-1 text-[11px] font-bold text-[#D52B2B]">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div>
                {item.slide_title && (
                  <h3 className="text-[19px] font-bold leading-tight sm:text-[22px]">
                    {item.slide_title}
                  </h3>
                )}

                {item.description && (
                  <p className="mt-2.5 text-[15px] leading-[1.8] text-[#454A52]">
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

  if (!article) notFound();

  const [sidebar, editorialStory] = await Promise.all([
    getSidebarStories(article),
    getEditorialStory(article),
  ]);

  const categoryName = article.categories?.name || "News & Trends";
  const categorySlug = article.categories?.slug || "news-trends";
  const authorName = article.authors?.name || "The Next Angle";
  const canonicalUrl = `${baseUrl}/story/${article.slug}`;
  const articleImage = resolveImageUrl(article.cover_image_url);

  const articleBodyContent = removeLeadingDuplicateTitle(
    article.content,
    article.title
  );

  const hasPhotoStory = Boolean(editorialStory.photoStory?.items.length);
  const hasVisualStory = Boolean(editorialStory.visualStory?.items.length);

  const schemaDescription = (
    article.seo_description ||
    article.excerpt ||
    article.subtitle ||
    `Read ${article.title} on The Next Angle.`
  ).replace(/\s+/g, " ").trim().slice(0, 300);

  const wordCount = articleBodyContent
    .replace(/<[^>]*>/g, " ")
    .replace(/[#*_>`~\[\]()]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${canonicalUrl}#article`,
        url: canonicalUrl,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        headline: article.title,
        description: schemaDescription,
        image: [articleImage],
        datePublished: article.published_at || undefined,
        dateModified: article.updated_at || article.published_at || undefined,
        inLanguage: "en-IN",
        isAccessibleForFree: true,
        author: {
          "@type": article.authors?.slug ? "Person" : "Organization",
          name: authorName,
          ...(article.authors?.slug
            ? { url: `${baseUrl}/author/${article.authors.slug}` }
            : { url: baseUrl }),
        },
        publisher: {
          "@type": "Organization",
          "@id": `${baseUrl}/#organization`,
          name: "The Next Angle",
          url: baseUrl,
        },
        articleSection: categoryName,
        ...(article.reading_time
          ? { timeRequired: `PT${article.reading_time}M` }
          : {}),
        ...(wordCount > 0 ? { wordCount } : {}),
        ...(article.subcategories?.length
          ? { keywords: article.subcategories.map((item) => item.name) }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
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
      },
    ],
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

      <main className="min-h-screen overflow-x-clip bg-[#F3F4F6] text-[#171717]">
        <div className="mx-auto max-w-[1320px] px-3 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-9">

            {/* MAIN ARTICLE */}
            <article className="w-full min-w-0">

              {/* BREADCRUMB */}
              <nav
                aria-label="Breadcrumb"
                className="mb-3 flex flex-wrap items-center gap-2 text-[12px] text-[#606875]"
              >
                <Link href="/" className="transition-colors hover:text-[#D52B2B]">
                  Home
                </Link>

                <span className="text-[#A0A5AD]">›</span>

                <Link
                  href={`/category/${categorySlug}`}
                  className="transition-colors hover:text-[#D52B2B]"
                >
                  {categoryName}
                </Link>
              </nav>

              {/* CATEGORY + SUBCATEGORIES */}
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Link
                  href={`/category/${categorySlug}`}
                  className="inline-flex bg-[#D52B2B] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.05em] text-white hover:bg-[#B91F27]"
                >
                  {categoryName}
                </Link>

                {article.subcategories?.map((subcategory) => (
                  <span
                    key={subcategory.slug}
                    className="inline-flex border border-[#D9DCE1] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.05em] text-[#555B65]"
                  >
                    {subcategory.name}
                  </span>
                ))}

                {(article.is_photo_story || article.is_visual_story) && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#606875]">
                    {article.is_photo_story ? "Photo Story" : "Visual Story"}
                  </span>
                )}
              </div>

              {/* TITLE */}
              <h1 className="font-sans text-[28px] font-extrabold leading-[1.16] tracking-[-0.035em] text-[#111] min-[420px]:text-[31px] sm:text-[38px] md:text-[42px]">
                {article.title}
              </h1>

              {/* SUBTITLE */}
              {article.subtitle && (
                <p className="mt-2 font-sans text-[15px] leading-[1.7] text-[#606875] sm:mt-3 sm:text-[17px]">
                  {article.subtitle}
                </p>
              )}

              {/* AUTHOR / DATE / READING TIME */}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#D9DCE1] pb-3 text-[11px] font-medium leading-[1.6] sm:text-[12px]">
                <div>
                  <span className="font-bold text-[#333]">Published By: </span>

                  {article.authors?.slug ? (
                    <Link
                      href={`/author/${article.authors.slug}`}
                      className="underline decoration-[#9CA3AF] underline-offset-2 hover:text-[#D52B2B]"
                    >
                      {authorName}
                    </Link>
                  ) : (
                    <span>{authorName}</span>
                  )}

                  <span className="text-[#606875]">, The Next Angle</span>
                </div>

                {article.published_at && (
                  <div className="text-[#606875]">
                    <span className="font-bold text-[#333]">Published: </span>
                    <ArticleTime publishedAt={article.published_at ?? null} />
                  </div>
                )}

                {article.reading_time && (
                  <span className="text-[#606875]">
                    {article.reading_time} min read
                  </span>
                )}
              </div>

              {/* FEATURED IMAGE */}
              <figure className="mt-4">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E5E7EB]">
                  <Image
                    src={articleImage}
                    alt={article.title}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 100vw, 880px"
                    quality={78}
                    className="object-cover"
                  />
                </div>
              </figure>

              {/* SHARE */}
              <div className="mt-4 flex items-center justify-between gap-4 border-b border-[#D9DCE1] pb-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#606875]">
                  Share this story
                </span>

                <ArticleShare title={article.title} url={canonicalUrl} />
              </div>

              {/* BOOKMARK + READING HISTORY */}
              <ArticleActions articleId={article.id} />

              {/* ARTICLE SUMMARY */}
              {article.excerpt && (
                <section
                  aria-label="Story summary"
                  className="article-intro relative mt-5 overflow-hidden border-y border-[#D9DCE1] bg-white px-4 py-4 sm:px-6 sm:py-5"
                >
                  <div className="absolute inset-y-0 left-0 w-[4px] bg-[#D52B2B]" />

                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">
                    In Brief
                  </p>

                  <p className="font-sans text-[15px] font-medium leading-[1.8] text-[#303640] sm:text-[17px]">
                    {article.excerpt}
                  </p>
                </section>
              )}

              {/* PHOTO STORY */}
              {hasPhotoStory && editorialStory.photoStory && (
                <div className="my-6">
                  <PhotoStorySection story={editorialStory.photoStory} />
                </div>
              )}

              {/* VISUAL STORY */}
              {hasVisualStory && editorialStory.visualStory && (
                <VisualStorySection story={editorialStory.visualStory} />
              )}

              {/* ARTICLE CONTENT */}
              {articleBodyContent.trim() && (
                <div
                  className="
                    article-reading-area mt-6 min-w-0
                    font-sans text-[16px] leading-[1.85] text-[#303640]
                    sm:text-[17px] sm:leading-[1.9]
                    [&_p]:mb-5 [&_p]:font-sans [&_p]:text-[16px] [&_p]:leading-[1.85] [&_p]:text-[#303640]
                    sm:[&_p]:text-[17px] sm:[&_p]:leading-[1.9]
                    [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-sans [&_h2]:text-[23px] [&_h2]:font-bold [&_h2]:leading-[1.3] [&_h2]:tracking-[-0.02em] [&_h2]:text-[#171717]
                    [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-sans [&_h3]:text-[19px] [&_h3]:font-bold [&_h3]:leading-[1.4] [&_h3]:text-[#171717]
                    [&_ul]:my-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                    [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                    [&_li]:pl-1 [&_li]:leading-[1.8]
                    [&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[#D52B2B] [&_blockquote]:bg-white [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:text-[16px] [&_blockquote]:leading-[1.8]
                    [&_a]:font-medium [&_a]:text-[#B91F27] [&_a]:underline [&_a]:underline-offset-2
                    [&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full
                    [&_strong]:font-bold [&_strong]:text-[#171717]
                  "
                >
                  <ArticleContent content={articleBodyContent} />
                </div>
              )}

              {/* RELATED STORIES IN CATEGORY (INTERNAL LINKING) */}
              {sidebar.related.length > 0 && (
                <section
                  aria-label="Related stories"
                  className="mt-8 border-t border-[#D9DCE1] pt-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#171717]">
                      More in {categoryName}
                    </h2>

                    <Link
                      href={`/category/${categorySlug}`}
                      className="text-[11px] font-bold text-[#D52B2B] hover:underline"
                    >
                      All {categoryName} →
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {sidebar.related.slice(0, 3).map((item) => (
                      <Link
                        key={item.id}
                        href={`/story/${item.slug}`}
                        className="group border border-[#E0E3E8] bg-white p-3 transition-colors hover:border-[#D52B2B]"
                      >
                        <p className="line-clamp-2 text-[13px] font-bold leading-[1.45] text-[#171717] group-hover:text-[#D52B2B]">
                          {item.title}
                        </p>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* COMMENTS */}
              <div className="mt-7 border-t border-[#D9DCE1] pt-6">
                <ArticleComments articleId={article.id} />
              </div>
            </article>

            {/* SIDEBAR — MORE TO READ */}
            <aside className="w-full min-w-0 lg:sticky lg:top-5 lg:w-[340px] lg:self-start">
              {(() => {
                const seen = new Set<string>([article.id]);

                const moreToRead = [
                  ...sidebar.related,
                  ...sidebar.latest,
                  ...sidebar.category,
                ]
                  .filter((story) => {
                    if (seen.has(story.id)) return false;
                    seen.add(story.id);
                    return true;
                  })
                  .slice(0, 7);

                return (
                  <div className="border border-[#E0E3E8] bg-white p-4 sm:p-5">
                    <div className="mb-2 flex items-center justify-between border-b-2 border-[#D52B2B] pb-2">
                      <h2 className="text-[13px] font-extrabold uppercase tracking-[0.04em]">
                        More to Read
                      </h2>

                      <Link
                        href="/latest"
                        className="text-[10px] font-bold uppercase tracking-wide text-[#D52B2B] hover:underline"
                      >
                        View all
                      </Link>
                    </div>

                    {moreToRead.length ? (
                      <div className="divide-y divide-[#E8E8E8]">
                        {moreToRead.map((story, index) => (
                          <Link
                            key={story.id}
                            href={`/story/${story.slug}`}
                            className="group grid grid-cols-[20px_1fr] gap-2 py-2.5 first:pt-2 last:pb-0"
                          >
                            <span className="pt-0.5 text-[11px] font-bold text-[#D52B2B]">
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            <span className="text-[13px] font-semibold leading-[1.5] text-[#171717] group-hover:text-[#D52B2B]">
                              {story.title}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="py-3 text-xs text-[#606875]">
                        More stories coming soon.
                      </p>
                    )}
                  </div>
                );
              })()}
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}