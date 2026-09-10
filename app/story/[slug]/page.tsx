import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ArticleViewTracker from "@/app/ArticleViewTracker";
import ArticleCover from "@/app/ArticleCover";

import { createClient } from "@/lib/supabase/server";
import ArticleTime from "@/app/ArticleTime";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

const baseUrl =
  "https://thenextangle.com";

/* --------------------------------
   GET ARTICLE
--------------------------------- */

async function getArticle(
  slug: string
) {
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
    console.error(
      "Article fetch error:",
      error
    );

    return null;
  }

  return data;
}

/* --------------------------------
   SEO METADATA
--------------------------------- */

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const article =
    await getArticle(slug);

  if (!article) {
    return {
      title: "Article Not Found",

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
    "See the story differently.";

  const canonicalUrl =
    `${baseUrl}/story/${article.slug}`;

  const author = Array.isArray(
    article.authors
  )
    ? article.authors[0]
    : article.authors;

  return {
    title,

    description,

    alternates: {
      canonical: canonicalUrl,
    },

    robots: {
      index: true,
      follow: true,
    },

    openGraph: {
      type: "article",

      title,

      description,

      url: canonicalUrl,

      siteName: "the next angle.",

      publishedTime:
        article.published_at ||
        undefined,

      modifiedTime:
        article.updated_at ||
        article.published_at ||
        undefined,

      authors: [
        author?.name ||
          "the next angle.",
      ],

      images: article.cover_image_url
        ? [
            {
              url: article.cover_image_url,

              width: 1200,

              height: 630,

              alt: article.title,
            },
          ]
        : undefined,
    },

    twitter: {
      card: article.cover_image_url
        ? "summary_large_image"
        : "summary",

      title,

      description,

      images: article.cover_image_url
        ? [article.cover_image_url]
        : undefined,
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

  const article =
    await getArticle(slug);

  if (!article) {
    notFound();
  }

  const category = Array.isArray(
    article.categories
  )
    ? article.categories[0]
    : article.categories;

  const author = Array.isArray(
    article.authors
  )
    ? article.authors[0]
    : article.authors;

  /* --------------------------------
     STRUCTURED DATA
  --------------------------------- */

  const articleUrl =
    `${baseUrl}/story/${article.slug}`;

  const structuredData = {
    "@context":
      "https://schema.org",

    "@type": "Article",

    headline: article.title,

    description:
      article.seo_description ||
      article.excerpt ||
      article.subtitle ||
      "See the story differently.",

    url: articleUrl,

    mainEntityOfPage: {
      "@type": "WebPage",

      "@id": articleUrl,
    },

    datePublished:
      article.published_at ||
      undefined,

    dateModified:
      article.updated_at ||
      article.published_at ||
      undefined,

    author: {
      "@type": "Person",

      name:
        author?.name ||
        "the next angle.",

      url: author?.slug
        ? `${baseUrl}/author/${author.slug}`
        : baseUrl,
    },

    publisher: {
      "@type": "Organization",

      name: "the next angle.",

      url: baseUrl,

      logo: {
        "@type": "ImageObject",

        url:
          `${baseUrl}/logo/logo.svg`,
      },
    },

    image: article.cover_image_url
      ? [article.cover_image_url]
      : undefined,

    articleSection:
      category?.name ||
      undefined,

    isAccessibleForFree: true,
  };

  return (
    
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <ArticleViewTracker articleId={article.id} />
      <ArticleCover
  src={article.cover_image_url}
  alt={article.title}
  sizes="(max-width: 1024px) 100vw, 1200px"
  priority
/>

      {/* =================================
          STRUCTURED DATA
      ================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              structuredData
            ),
        }}
      />

      <article className="mx-auto max-w-5xl px-6 pb-24 pt-16 lg:px-8">

        {/* =================================
            CATEGORY
        ================================== */}

        {category?.name && (
          <Link
            href={`/category/${category.slug}`}
            className="text-xs font-medium uppercase tracking-[0.2em] text-[#F22B2B]"
          >
            {category.name}
          </Link>
        )}

        {/* =================================
            ARTICLE HEADER
        ================================== */}

        <header className="mt-5 max-w-4xl">

          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="mt-6 max-w-3xl text-xl leading-relaxed text-[#666666]">
              {article.subtitle}
            </p>
          )}

          {/* =================================
              ARTICLE META
          ================================== */}

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-black/10 py-4 text-sm text-[#666666]">

            {author?.name && (
              <Link
                href={`/author/${author.slug}`}
                className="font-medium text-[#0A0A0A] transition-colors hover:text-[#F22B2B]"
              >
                {author.name}
              </Link>
            )}

            <ArticleTime
              publishedAt={
                article.published_at
              }
              showExact
            />

            {article.reading_time && (
              <>
                <span aria-hidden="true">
                  ·
                </span>

                <span>
                  {article.reading_time} min
                  read
                </span>
              </>
            )}

          </div>

        </header>

        {/* =================================
            COVER IMAGE
        ================================== */}

        {article.cover_image_url && (
          <div className="relative mt-12 aspect-[16/9] overflow-hidden bg-black/5">

            <Image
              src={
                article.cover_image_url
              }
              alt={article.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 1024px"
            />

          </div>
        )}

        {/* =================================
            ARTICLE CONTENT
        ================================== */}

        <div className="mx-auto mt-14 max-w-3xl">

          <div
            className="
              prose
              prose-lg
              max-w-none

              prose-headings:font-bold
              prose-headings:tracking-tight

              prose-p:leading-[1.8]

              prose-a:text-[#F22B2B]
              prose-a:no-underline

              hover:prose-a:underline

              prose-blockquote:border-l-[#F22B2B]
              prose-blockquote:text-[#666666]

              prose-img:rounded-none
            "
          >
            <ReactMarkdown
              remarkPlugins={[
                remarkGfm,
              ]}
            >
              {article.content || ""}
            </ReactMarkdown>
          </div>

        </div>

      </article>

    </main>
  );
}