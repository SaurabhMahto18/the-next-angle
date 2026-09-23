import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleContent from "@/app/ArticleContent";

import { createClient } from "@/lib/supabase/server";

type PreviewPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  content: string | null;
  status: string;
  published_at: string | null;
  scheduled_at: string | null;
  updated_at: string | null;
  reading_time: number | null;
  cover_image_url: string | null;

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

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
   GET ARTICLE
========================================================= */

async function getPreviewArticle(
  id: string,
): Promise<Article | null> {
  const supabase = await createClient();

  /*
   * IMPORTANT:
   *
   * We intentionally DO NOT filter by status = published.
   *
   * This allows admin users to preview:
   * draft
   * scheduled
   * published
   * archived
   */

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
        scheduled_at,
        updated_at,
        reading_time,
        cover_image_url,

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
    .eq("id", id)
    .single();

  if (error || !data) {
    console.error(
      "Preview article fetch error:",
      error,
    );

    return null;
  }

  return data as Article;
}

/* =========================================================
   STATUS LABEL
========================================================= */

function getStatusLabel(status: string) {
  switch (status) {
    case "published":
      return "Published";

    case "scheduled":
      return "Scheduled";

    case "archived":
      return "Archived";

    default:
      return "Draft";
  }
}

/* =========================================================
   STATUS STYLE
========================================================= */

function getStatusClass(status: string) {
  switch (status) {
    case "published":
      return "bg-green-600";

    case "scheduled":
      return "bg-[#F22B2B]";

    case "archived":
      return "bg-black/60";

    default:
      return "bg-black";
  }
}

/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(
  value: string | null,
) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    },
  ).format(date);
}

/* =========================================================
   PREVIEW PAGE
========================================================= */

export default async function ArticlePreviewPage({
  params,
}: PreviewPageProps) {
  const { id } = await params;

  const article =
    await getPreviewArticle(id);

  if (!article) {
    notFound();
  }

  const categoryName =
    article.categories?.name ||
    "News & Trends";

  const categorySlug =
    article.categories?.slug ||
    "news-trends";

  const authorName =
    article.authors?.name ||
    "The Next Angle";

  const statusLabel =
    getStatusLabel(article.status);

  const statusClass =
    getStatusClass(article.status);

  return (
    <main className="min-h-screen bg-[#F7F5F0]">

      {/* =================================================
          ADMIN PREVIEW BAR
      ================================================== */}

      <div className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0A0A] text-white">

        <div className="mx-auto flex min-h-[58px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

          {/* LEFT */}

          <div className="flex min-w-0 items-center gap-3">

            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F22B2B]" />

            <div className="min-w-0">

              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/45">
                The Next Angle
              </p>

              <p className="truncate text-xs font-semibold sm:text-sm">
                Article Preview
              </p>

            </div>

            <span
              className={`hidden px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] sm:inline-block ${statusClass}`}
            >
              {statusLabel}
            </span>

          </div>

          {/* RIGHT */}

          <Link
            href={`/admin/articles/${article.id}/edit`}
            className="shrink-0 border border-white/25 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition hover:bg-white hover:text-black sm:px-4"
          >
            ← Edit Article
          </Link>

        </div>

      </div>


      {/* =================================================
          PREVIEW NOTICE
      ================================================== */}

      <div className="border-b border-[#F22B2B]/20 bg-[#F22B2B]/5">

        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 py-3 sm:px-6 lg:px-8">

          <p className="text-[10px] font-medium leading-5 text-black/65 sm:text-xs">
            Internal preview — this page is visible only
            inside the admin area and does not publish the
            article.
          </p>

          <span className="hidden shrink-0 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F22B2B] sm:block">
            {statusLabel}
          </span>

        </div>

      </div>


      {/* =================================================
          ARTICLE HEADER
      ================================================== */}

      <header className="mx-auto w-full max-w-[1080px] px-5 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-16">

        {/* CATEGORY */}

        <div className="mb-5 flex items-center gap-2">

          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F22B2B]">
            {categoryName}
          </span>

          <span className="text-[10px] text-black/30">
            /
          </span>

          <span className="text-[10px] uppercase tracking-[0.12em] text-black/45">
            Preview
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

          {article.status === "scheduled" &&
          article.scheduled_at ? (
            <span>
              Scheduled{" "}
              {formatDate(
                article.scheduled_at,
              )}
            </span>
          ) : article.published_at ? (
            <span>
              {formatDate(
                article.published_at,
              )}
            </span>
          ) : (
            <span>
              Draft Preview
            </span>
          )}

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
          COVER IMAGE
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
          ARTICLE CONTENT
      ================================================== */}

      <div className="mx-auto mt-10 w-full max-w-[820px] px-5 pb-20 sm:px-6 lg:mt-12 lg:px-8">

        {/* EXCERPT */}

        {article.excerpt && (
          <p className="mb-8 border-l-2 border-[#F22B2B] pl-4 text-[16px] font-medium leading-[1.6] text-black/75 sm:text-[18px]">
            {article.excerpt}
          </p>
        )}


        {/* CONTENT */}

        {article.content?.trim() ? (
          <div className="prose prose-neutral max-w-none prose-headings:font-bold prose-headings:tracking-[-0.02em] prose-p:text-[16px] prose-p:leading-[1.8] prose-p:text-black/85 prose-a:text-[#F22B2B] prose-a:no-underline hover:prose-a:underline prose-strong:text-black prose-img:w-full prose-img:object-cover sm:prose-p:text-[17px] sm:prose-p:leading-[1.85]">

            <ArticleContent
              content={article.content}
            />

          </div>
        ) : (
          <div className="border border-black/10 bg-white p-8 text-center">

            <p className="text-sm font-medium text-black/50">
              No article content has been added yet.
            </p>

          </div>
        )}


        {/* =================================================
            PREVIEW FOOTER
        ================================================== */}

        <div className="mt-16 border-t-2 border-[#0A0A0A] pt-6">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                The Next Angle
              </p>

              <p className="mt-2 text-xs text-black/50">
                Internal article preview.
              </p>

            </div>

            <Link
              href={`/admin/articles/${article.id}/edit`}
              className="inline-flex w-fit border border-black px-4 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition hover:bg-black hover:text-white"
            >
              ← Continue Editing
            </Link>

          </div>

        </div>

      </div>

    </main>
  );
}