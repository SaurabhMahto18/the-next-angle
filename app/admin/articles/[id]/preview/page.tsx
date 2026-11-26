import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleContent from "@/app/ArticleContent";
import { createClient } from "@/lib/supabase/server";

type PreviewPageProps = {
  params: Promise<{ id: string }>;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type ArticleCategoryRow = {
  is_primary: boolean;
  categories: Category | null;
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
  category_id: string | null;
  authors: {
    name: string | null;
    slug: string | null;
    avatar_url: string | null;
  } | null;
};

type PreviewCategory = {
  category: Category;
  isPrimary: boolean;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getPreviewArticle(id: string) {
  const supabase = await createClient();

  const [
    { data: articleData, error: articleError },
    { data: categoryData, error: categoryError },
  ] = await Promise.all([
    supabase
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
        scheduled_at,
        updated_at,
        reading_time,
        cover_image_url,
        category_id,
        authors (
          name,
          slug,
          avatar_url
        )
      `)
      .eq("id", id)
      .single(),

    supabase
      .from("article_categories")
      .select(`
        is_primary,
        categories (
          id,
          name,
          slug
        )
      `)
      .eq("article_id", id),
  ]);

  if (articleError || !articleData) {
    console.error("Preview article fetch error:", articleError);
    return null;
  }

  if (categoryError) {
    console.error("Preview category fetch error:", categoryError);
    throw new Error(
      "Could not load article categories. Check the article_categories table and its SELECT policy."
    );
  }

  const article = articleData as unknown as Article;
  const rows = (categoryData ?? []) as unknown as ArticleCategoryRow[];

  const validRows = rows.filter(
    (row): row is ArticleCategoryRow & { categories: Category } =>
      row.categories !== null
  );

  // Prefer the explicit primary flag. If no row is marked primary,
  // fall back to the legacy articles.category_id during migration.
  let primaryId =
    validRows.find((row) => row.is_primary)?.categories.id ??
    article.category_id ??
    validRows[0]?.categories.id ??
    null;

  // If the legacy category_id is present in the junction rows and
  // no explicit primary flag exists, keep that category primary.
  if (!validRows.some((row) => row.is_primary) && article.category_id) {
    const legacyMatch = validRows.find(
      (row) => row.categories.id === article.category_id
    );
    if (legacyMatch) primaryId = legacyMatch.categories.id;
  }

  const categories: PreviewCategory[] = validRows
    .map((row) => ({
      category: row.categories,
      isPrimary: row.categories.id === primaryId,
    }))
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));

  // Backward compatibility: older articles may have no junction rows.
  if (categories.length === 0 && article.category_id) {
    const { data: legacyCategory, error: legacyCategoryError } =
      await supabase
        .from("categories")
        .select("id, name, slug")
        .eq("id", article.category_id)
        .maybeSingle();

    if (legacyCategoryError) {
      console.error("Legacy category fetch error:", legacyCategoryError);
    }

    if (legacyCategory) {
      categories.push({
        category: legacyCategory as Category,
        isPrimary: true,
      });
    }
  }

  return { ...article, categories };
}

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

function formatDate(value: string | null) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export default async function ArticlePreviewPage({
  params,
}: PreviewPageProps) {
  const { id } = await params;
  const article = await getPreviewArticle(id);

  if (!article) notFound();

  const primaryCategory = article.categories.find(
    (item) => item.isPrimary
  )?.category;

  const secondaryCategories = article.categories
    .filter((item) => !item.isPrimary)
    .map((item) => item.category);

  const authorName = article.authors?.name || "The Next Angle";
  const statusLabel = getStatusLabel(article.status);
  const statusClass = getStatusClass(article.status);

  return (
    <main className="min-h-screen bg-[#F7F5F0]">
      {/* ADMIN PREVIEW BAR */}
      <div className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto flex min-h-[58px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-2.5 w-2.5 shrink-0 bg-[#F22B2B]" />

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

          <Link
            href={`/admin/articles/${article.id}/edit`}
            className="shrink-0 border border-white/25 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition hover:bg-white hover:text-black sm:px-4"
          >
            ← Edit Article
          </Link>
        </div>
      </div>

      {/* PREVIEW NOTICE */}
      <div className="border-b border-[#F22B2B]/20 bg-[#F22B2B]/5">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 py-3 sm:px-6 lg:px-8">
          <p className="text-[10px] font-medium leading-5 text-black/65 sm:text-xs">
            Internal preview — this page shows the last saved version of
            this article. Unsaved editor changes will not appear here.
          </p>

          <span className="hidden shrink-0 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F22B2B] sm:block">
            {statusLabel}
          </span>
        </div>
      </div>

      {/* ARTICLE HEADER */}
      <header className="mx-auto w-full max-w-[1080px] px-5 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-16">
        <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-2">
          {primaryCategory ? (
            <>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F22B2B]">
                {primaryCategory.name}
              </span>

              {secondaryCategories.map((category) => (
                <span
                  key={category.id}
                  className="border border-black/15 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-black/55"
                >
                  {category.name}
                </span>
              ))}
            </>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F22B2B]">
              News &amp; Trends
            </span>
          )}

          <span className="text-[10px] text-black/30">/</span>
          <span className="text-[10px] uppercase tracking-[0.12em] text-black/45">
            Preview
          </span>
        </div>

        <h1 className="max-w-[1020px] text-[34px] font-bold leading-[1.05] tracking-[-0.035em] text-black sm:text-[42px] md:text-[50px] lg:text-[58px]">
          {article.title}
        </h1>

        {article.subtitle && (
          <p className="mt-5 max-w-[920px] text-[16px] leading-[1.55] text-black/65 sm:text-[18px]">
            {article.subtitle}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-black/15 pb-6 text-[10px] uppercase tracking-[0.08em] text-black/50">
          <span>
            By{" "}
            <span className="font-semibold text-black">{authorName}</span>
          </span>

          <span className="h-1 w-1 bg-black/30" />

          {article.status === "scheduled" && article.scheduled_at ? (
            <span>Scheduled {formatDate(article.scheduled_at)}</span>
          ) : article.published_at ? (
            <span>{formatDate(article.published_at)}</span>
          ) : (
            <span>Draft Preview</span>
          )}

          {article.reading_time ? (
            <>
              <span className="h-1 w-1 bg-black/30" />
              <span>{article.reading_time} min read</span>
            </>
          ) : null}
        </div>
      </header>

      {/* COVER IMAGE */}
      <div className="mx-auto mt-8 w-full max-w-[1200px] px-5 sm:mt-10 sm:px-6 lg:px-8">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/5">
          {article.cover_image_url ? (
            <Image
              src={article.cover_image_url}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1200px"
              quality={75}
              className="object-cover"
            />
          ) : (
            <Image
              src="/opengraph-image"
              alt="The Next Angle"
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1200px"
              quality={75}
              className="object-cover"
            />
          )}
        </div>
      </div>

      {/* ARTICLE CONTENT */}
      <div className="mx-auto mt-10 w-full max-w-[820px] px-5 pb-20 sm:px-6 lg:mt-12 lg:px-8">
        {article.excerpt && (
          <p className="mb-8 border-l-2 border-[#F22B2B] pl-4 text-[16px] font-medium leading-[1.6] text-black/75 sm:text-[18px]">
            {article.excerpt}
          </p>
        )}

        {article.content?.trim() ? (
          <div className="prose prose-neutral max-w-none prose-headings:font-bold prose-headings:tracking-[-0.02em] prose-p:text-[16px] prose-p:leading-[1.8] prose-p:text-black/85 prose-a:text-[#F22B2B] prose-a:no-underline hover:prose-a:underline prose-strong:text-black prose-img:w-full prose-img:object-cover sm:prose-p:text-[17px] sm:prose-p:leading-[1.85]">
            <ArticleContent content={article.content} />
          </div>
        ) : (
          <div className="border border-black/10 bg-white p-8 text-center">
            <p className="text-sm font-medium text-black/50">
              No article content has been added yet.
            </p>
          </div>
        )}

        {/* PREVIEW FOOTER */}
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
