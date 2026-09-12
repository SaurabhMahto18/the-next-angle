import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ArticleShare from "@/components/ArticleShare";
import RelatedStories from "@/components/article/RelatedStories";
import AuthorBox from "@/components/article/AuthorBox";
import NewsletterForm from "@/components/NewsLetterForm";

import ArticleViewTracker from "@/app/ArticleViewTracker";
import ArticleCover from "@/app/ArticleCover";
import ArticleTime from "@/app/ArticleTime";

import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

/* --------------------------------
   SITE CONFIG
--------------------------------- */

const baseUrl = "https://thenextangle.vercel.app";
const siteName = "the next angle.";

/* --------------------------------
   GET ARTICLE
--------------------------------- */

async function getArticle(slug: string) {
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
    console.error("Article fetch error:", error);
    return null;
  }

  return data;
}

// related articles

async function getRelatedArticles(
  currentArticleId: string,
  categorySlug?: string
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      excerpt,
      cover_image_url,
      published_at,
      categories (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .neq("id", currentArticleId)
    .order("published_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Related articles error:", error);
    return [];
  }

  const filteredArticles = (data || [])
    .filter((item) => {
      if (!categorySlug) return true;

      const itemCategory = Array.isArray(item.categories)
        ? item.categories[0]
        : item.categories;

      return itemCategory?.slug === categorySlug;
    })
    .slice(0, 3);

  return filteredArticles.map((item) => {
    const itemCategory = Array.isArray(item.categories)
      ? item.categories[0]
      : item.categories;

    return {
      id: item.id,
      title: item.title,
      slug: item.slug,
      excerpt: item.excerpt,
      cover_image: item.cover_image_url,
      category: itemCategory?.name || null,
    };
  });
}

/* --------------------------------
   SEO METADATA
--------------------------------- */

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    return {
      title: `Article Not Found | ${siteName}`,
      description: "The requested article could not be found.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const author = Array.isArray(article.authors)
    ? article.authors[0]
    : article.authors;

  const category = Array.isArray(article.categories)
    ? article.categories[0]
    : article.categories;

  const title = article.seo_title || article.title;

  const description =
    article.seo_description ||
    article.excerpt ||
    article.subtitle ||
    "See the story differently.";

  const canonicalUrl = `${baseUrl}/story/${article.slug}`;

  const keywords = [
    category?.name,
    author?.name,
    siteName,
    "news",
    "explainer",
    "current affairs",
    "interesting stories",
  ].filter(Boolean) as string[];

  return {
    title,
    description,

    keywords,

    authors: [
      {
        name: author?.name || siteName,
        url: author?.slug
          ? `${baseUrl}/author/${author.slug}`
          : baseUrl,
      },
    ],

    creator: author?.name || siteName,
    publisher: siteName,

    category: category?.name || "Stories",

    alternates: {
      canonical: canonicalUrl,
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

    openGraph: {
      type: "article",
      locale: "en_IN",
      title,
      description,
      url: canonicalUrl,
      siteName,

      publishedTime: article.published_at || undefined,

      modifiedTime:
        article.updated_at ||
        article.published_at ||
        undefined,

      authors: [
        author?.name || siteName,
      ],

      section: category?.name || "Stories",

      tags: keywords,

      images: article.cover_image_url
        ? [
          {
            url: article.cover_image_url,
            width: 1200,
            height: 630,
            alt: article.title,
          },
        ]
        : [
          {
            url: `${baseUrl}/logo/logo.svg`,
            width: 1200,
            height: 630,
            alt: siteName,
          },
        ],
    },

    twitter: {
      card: article.cover_image_url
        ? "summary_large_image"
        : "summary",

      title,
      description,

      creator: "@thenextangle",

      images: article.cover_image_url
        ? [article.cover_image_url]
        : [`${baseUrl}/logo/logo.svg`],
    },

    other: {
      "article:publisher": baseUrl,
      "article:section": category?.name || "Stories",
    },
  };
}

/* --------------------------------
   ARTICLE PAGE
--------------------------------- */

export default async function StoryPage({
  params,
}: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const category = Array.isArray(article.categories)
    ? article.categories[0]
    : article.categories;

  const relatedArticles = await getRelatedArticles(
    article.id,
    category?.slug
  );

  const author = Array.isArray(article.authors)
    ? article.authors[0]
    : article.authors;

  const articleUrl = `${baseUrl}/story/${article.slug}`;

  const description =
    article.seo_description ||
    article.excerpt ||
    article.subtitle ||
    "See the story differently.";

  const articleText = article.content || "";

  const wordCount = articleText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const keywords = [
    category?.name,
    author?.name,
    "the next angle",
    "news",
    "explainer",
    "current affairs",
    "interesting stories",
  ].filter(Boolean);

  /* --------------------------------
     STRUCTURED DATA
  --------------------------------- */

  const structuredData = {
    "@context": "https://schema.org",

    "@type": "NewsArticle",

    "@id": `${articleUrl}#newsarticle`,

    headline: article.title,

    alternativeHeadline: article.subtitle || undefined,

    description,

    url: articleUrl,

    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },

    isPartOf: {
      "@type": "WebSite",
      "@id": `${baseUrl}#website`,
      name: siteName,
      url: baseUrl,
    },

    inLanguage: "en-IN",

    datePublished: article.published_at || undefined,

    dateModified:
      article.updated_at ||
      article.published_at ||
      undefined,

    wordCount,

    articleSection: category?.name || "Stories",

    keywords: keywords.join(", "),

    isAccessibleForFree: true,

    image: article.cover_image_url
      ? [
        {
          "@type": "ImageObject",
          url: article.cover_image_url,
          width: 1200,
          height: 630,
        },
      ]
      : [`${baseUrl}/logo/logo.svg`],

    author: {
      "@type": "Person",

      name: author?.name || siteName,

      url: author?.slug
        ? `${baseUrl}/author/${author.slug}`
        : baseUrl,
    },

    publisher: {
      "@type": "Organization",

      "@id": `${baseUrl}#organization`,

      name: siteName,

      url: baseUrl,

      logo: {
        "@type": "ImageObject",

        url: `${baseUrl}/logo/logo.svg`,

        width: 1200,

        height: 630,
      },
    },
  };

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <ArticleViewTracker articleId={article.id} />

      <article className="mx-auto max-w-7xl px-5 pb-24 pt-8 sm:px-8 sm:pt-10 lg:px-10 lg:pt-6">
        {/* --------------------------------
            CATEGORY
        --------------------------------- */}

        {category?.name && category?.slug && (
          <Link
            href={`/category/${category.slug}`}
            className="inline-flex text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B] transition-opacity hover:opacity-70"
          >
            {category.name}
          </Link>
        )}

        {/* --------------------------------
            ARTICLE HEADER
        --------------------------------- */}

        <header className="mx-auto mt-5 max-w-7xl">
          <h1 className="max-w-5xl text-3xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="mt-4 max-w-4xl text-lg leading-[1.65] text-[#666666] sm:text-md lg:text-lg">
              {article.subtitle}
            </p>
          )}

          {/* --------------------------------
              ARTICLE META
          --------------------------------- */}

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-black/10 py-5 text-sm text-[#666666]">
            {author?.name && author?.slug && (
              <Link
                href={`/author/${author.slug}`}
                className="font-semibold text-[#0A0A0A] transition-colors hover:text-[#F22B2B]"
              >
                By {author.name}
              </Link>
            )}

            {author?.name && (
              <span aria-hidden="true">·</span>
            )}

            <ArticleTime
              publishedAt={article.published_at}
              showExact
            />

            {article.reading_time && (
              <>
                <span aria-hidden="true">·</span>

                <span>
                  {article.reading_time} min read
                </span>



              </>
            )}
            <div className="flex justify-end ">
              <span>
                <ArticleShare
                  title={article.title}
                  slug={article.slug}
                />
              </span>
            </div>


          </div>
        </header>

        {/* --------------------------------
            COVER IMAGE
        --------------------------------- */}

        {article.cover_image_url && (
          <figure className="relative mt-10 aspect-[16/9] overflow-hidden bg-black/5">
            <ArticleCover
              src={article.cover_image_url}
              alt={article.title}
              sizes="(max-width: 724px) 100vw, 1024px"
              priority
            />
          </figure>
        )}

        {/* --------------------------------
    ARTICLE CONTENT + SIDEBAR
--------------------------------- */}

        <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-2 sm:mt-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main Article Content */}
          <div className="min-w-0">
            <div
              className="
              prose
              prose-lg
              max-w-none
              prose-headings:font-bold
              prose-headings:tracking-[-0.020em]
              prose-headings:text-[#0A0A0A]
              prose-p:leading-[1.4]
              prose-p:text-[#292929]
              prose-strong:text-[#0A0A0A]
              prose-a:text-[#F22B2B]
              prose-a:no-underline
              hover:prose-a:underline
              prose-blockquote:border-l-[#F22B2B]
              prose-blockquote:text-[#666666]
              prose-ul:leading-[1.8]
              prose-ol:leading-[1.8]
              prose-img:rounded-none
            "
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {article.content || ""}
              </ReactMarkdown>

            </div>
            <div className="mx-auto mt-12 max-w-4xl">
              <AuthorBox
                name={author?.name || "The Next Angle"}
                slug={author?.slug}
                avatarUrl={author?.avatar_url}
              />
            </div>
          </div>


          {/* Related Stories Sidebar */}
          <div className="min-w-0 border-t border-black/10 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-10">
            <RelatedStories articles={relatedArticles} />
          </div>
        </div>


        {/* Newsletter CTA */}
        <section className="mx-auto mt-6 max-w-6xl border-y border-black/10 bg-[#F7F5F0] py-8 sm:mt-10 sm:py-10">
          <div className="grid gap-0 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Stay curious
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
                Stories worth your time.
              </h2>

              <p className="mt-4 max-w-md text-base leading-7 text-[#666666]">
                Get thoughtful stories, fresh perspectives and meaningful updates
                from The Next Angle, delivered straight to your inbox.
              </p>
            </div>

            <div>
              <NewsletterForm />
            </div>
          </div>
        </section>
      </article>


      {/* --------------------------------
          STRUCTURED DATA
      --------------------------------- */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
    </main>
  );
}