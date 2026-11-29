import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Reveal from "@/app/Reveal";
import { createClient } from "@/lib/supabase/server";

type CategoryArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  cover_image_url: string | null;
  published_at: string | null;
  views: number | null;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  name: string;
  slug: string;
};

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ subcategory?: string }>;
};

const SITE_NAME = "The Next Angle";
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://thenextangle.vercel.app"
).replace(/\/$/, "");
const DEFAULT_OG_IMAGE = `${SITE_URL}/opengraph-image`;

async function getCategory(slug: string): Promise<Category | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("slug", slug)
    .is("parent_id", null)
    .maybeSingle();

  if (error) {
    console.error("Category fetch error:", error);
    return null;
  }

  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    return {
      title: `Category Not Found | ${SITE_NAME}`,
      description: "The requested news category could not be found.",
      robots: {
        index: false,
        follow: false,
        googleBot: { index: false, follow: false },
      },
    };
  }

  const categoryName = category.name.trim();
  const title = `${categoryName} News & Latest Updates | ${SITE_NAME}`;
  const description = `Read the latest ${categoryName.toLowerCase()} news, stories, reporting and perspectives from ${SITE_NAME}. See the story differently.`;
  const canonicalUrl = `${SITE_URL}/category/${encodeURIComponent(category.slug)}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
      `${categoryName} news`,
      `${categoryName} latest news`,
      `${categoryName} news India`,
      `latest ${categoryName} updates`,
      `${categoryName} stories`,
      "India news",
      SITE_NAME,
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_IN",
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${categoryName} news on ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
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
  };
}

async function getSubcategories(categoryId: string): Promise<Subcategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subcategories")
    .select("id,name,slug")
    .eq("category_id", categoryId)
    .order("name", { ascending: true });

  if (error) {
    console.error("Subcategory fetch error:", error);
    return [];
  }

  return (data ?? []) as Subcategory[];
}

async function getCategoryArticles(
  categoryId: string,
  subcategoryId?: string,
): Promise<CategoryArticle[]> {
  const supabase = await createClient();

  let subcategoryArticleIds: string[] | null = null;
  if (subcategoryId) {
    const { data: links, error: linksError } = await supabase
      .from("article_subcategories")
      .select("article_id")
      .eq("subcategory_id", subcategoryId);

    if (linksError) {
      console.error("Article subcategory fetch error:", linksError);
      return [];
    }

    subcategoryArticleIds = [
      ...new Set((links ?? []).map((row) => row.article_id)),
    ];
    if (subcategoryArticleIds.length === 0) return [];
  }

  // Primary category + junction table (article_categories) dono se article IDs nikalein
  const { data: catLinks } = await supabase
    .from("article_categories")
    .select("article_id")
    .eq("category_id", categoryId);

  const junctionIds = (catLinks ?? []).map((row) => row.article_id);

  let query = supabase
    .from("articles")
    .select("id,title,slug,subtitle,cover_image_url,published_at,views")
    .eq("status", "published");

  if (junctionIds.length > 0) {
    query = query.or(
      `category_id.eq.${categoryId},id.in.(${junctionIds.join(",")})`,
    );
  } else {
    query = query.eq("category_id", categoryId);
  }

  if (subcategoryArticleIds) {
    query = query.in("id", subcategoryArticleIds);
  }

  const { data, error } = await query.order("published_at", {
    ascending: false,
  });

  if (error) {
    console.error("Category articles fetch error:", error);
    return [];
  }

  return (data ?? []) as CategoryArticle[];
}

function formatPublishedDate(value: string | null) {
  if (!value) return "Recently published";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently published";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatViews(value: number | null) {
  const views = value ?? 0;
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return String(views);
}

function StoryCard({
  article,
  categoryName,
  categorySlug,
  priority = false,
}: {
  article: CategoryArticle;
  categoryName: string;
  categorySlug: string;
  priority?: boolean;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[3px] border border-[#E4E1DA] bg-white transition-shadow duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.07)]">
      <Link
        href={`/story/${article.slug}`}
        aria-label={article.title}
        className="relative block aspect-[16/10] overflow-hidden bg-[#E8E5DE]"
      >
        {article.cover_image_url ? (
          <Image
            src={article.cover_image_url}
            alt={article.title}
            fill
            unoptimized
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#EAE7DF]">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/30">
              The Next Angle
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-[18px]">
        <Link
          href={`/category/${categorySlug}`}
          className="mb-3 w-fit bg-[#D52B2B] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-white"
        >
          {categoryName}
        </Link>

        <h2 className="font-serif text-[19px] font-bold leading-[1.18] tracking-[-0.02em] text-[#171717] transition-colors group-hover:text-[#C92727] sm:text-[20px]">
          <Link href={`/story/${article.slug}`}>{article.title}</Link>
        </h2>

        {article.subtitle ? (
          <p className="mt-2 line-clamp-3 text-[12px] leading-[1.65] text-[#696761] sm:text-[13px]">
            {article.subtitle}
          </p>
        ) : null}

        <div className="mt-auto mt-4 flex items-center justify-between gap-3 border-t border-[#EEECE6] pt-3">
          <span className="text-[10px] text-[#77746D]">
            {formatPublishedDate(article.published_at)}
          </span>
          <span className="shrink-0 text-[10px] font-semibold text-[#8A8780]">
            {formatViews(article.views)} views
          </span>
        </div>
      </div>
    </article>
  );
}

function MostRead({
  articles,
  categoryName,
}: {
  articles: CategoryArticle[];
  categoryName: string;
}) {
  return (
    <aside className="h-fit rounded-[3px] border border-[#E4E1DA] bg-white p-5 sm:p-6 lg:sticky lg:top-20">
      <div className="mb-4 flex items-center justify-between border-b-2 border-[#D52B2B] pb-3">
        <h2 className="text-[14px] font-black uppercase tracking-[0.06em] text-[#171717]">
          Most Read
        </h2>
        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#96928A]">
          {categoryName}
        </span>
      </div>

      {articles.length ? (
        <ol className="divide-y divide-[#EAE8E2]">
          {articles.map((article, index) => (
            <li key={article.id} className="py-3 first:pt-1 last:pb-0">
              <Link href={`/story/${article.slug}`} className="group flex gap-3">
                <span className="w-5 shrink-0 font-serif text-[23px] font-bold leading-none text-[#D52B2B]">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-[15px] font-bold leading-[1.25] text-[#202020] transition-colors group-hover:text-[#C92727]">
                    {article.title}
                  </span>
                  <span className="mt-1.5 block text-[10px] text-[#89867F]">
                    {formatViews(article.views)} views
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm leading-6 text-[#77746D]">
          The most-read stories in this section will appear here.
        </p>
      )}
    </aside>
  );
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, { subcategory: requestedSubcategory }] = await Promise.all([
    params,
    searchParams,
  ]);
  const category = await getCategory(slug);

  if (!category) notFound();

  const subcategories = await getSubcategories(category.id);
  const activeSubcategory = subcategories.find(
    (item) => item.slug === requestedSubcategory,
  );
  const articles = await getCategoryArticles(
    category.id,
    activeSubcategory?.id,
  );
  const mostReadArticles = [...articles]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 6);

  const categoryUrl = `${SITE_URL}/category/${encodeURIComponent(category.slug)}`;
  const articleListJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${categoryUrl}#webpage`,
        url: categoryUrl,
        name: `${category.name} News & Latest Updates`,
        description: `Latest ${category.name.toLowerCase()} stories from ${SITE_NAME}.`,
        isPartOf: {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: SITE_URL,
        },
        mainEntity: { "@id": `${categoryUrl}#article-list` },
      },
      {
        "@type": "ItemList",
        "@id": `${categoryUrl}#article-list`,
        name: `Latest ${category.name} Stories`,
        numberOfItems: articles.length,
        itemListElement: articles.slice(0, 20).map((article, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/story/${encodeURIComponent(article.slug)}`,
          name: article.title,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: category.name,
            item: categoryUrl,
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#F3F3F1] text-[#171717]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleListJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* CATEGORY TITLE */}
      <section className="border-b border-[#DCDAD4] bg-[#F3F3F1]">
        <div className="mx-auto flex max-w-[1340px] items-end justify-between gap-4 px-5 pb-4 pt-8 sm:px-8 sm:pt-10 lg:px-10">
          <Reveal>
            <div>
              <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#D52B2B]">
                The Next Angle / Sections
              </p>
              <h1 className="font-serif text-[34px] font-bold leading-none tracking-[-0.035em] sm:text-[42px] lg:text-[48px]">
                {category.name}
              </h1>
              <div className="mt-4 h-[3px] w-16 bg-[#D52B2B]" />
            </div>
          </Reveal>

          <p className="shrink-0 pb-1 text-[11px] font-medium text-[#55534E] sm:text-[13px]">
            <span className="font-bold text-[#171717]">{articles.length}</span>{" "}
            {articles.length === 1 ? "article" : "articles"}
          </p>
        </div>
      </section>

      {/* COMPACT SUBCATEGORY NAVIGATION */}
      {subcategories.length > 0 && (
        <nav
          aria-label={`${category.name} subcategories`}
          className="border-b border-[#DCDAD4] bg-white"
        >
          <div className="mx-auto flex max-w-[1340px] items-center gap-2 overflow-x-auto px-5 py-2.5 sm:px-8 lg:px-10">
            <span className="mr-1 shrink-0 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#8A8780]">
              Explore
            </span>
            <Link
              href={`/category/${category.slug}`}
              aria-current={!activeSubcategory ? "page" : undefined}
              className={`shrink-0 border px-3 py-1.5 text-[10px] font-bold transition-colors ${
                !activeSubcategory
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E4E1DA] bg-white text-[#55534E] hover:border-[#D52B2B] hover:text-[#D52B2B]"
              }`}
            >
              All {category.name}
            </Link>
            {subcategories.map((item) => {
              const isActive = activeSubcategory?.id === item.id;
              return (
                <Link
                  key={item.id}
                  href={`/category/${category.slug}?subcategory=${encodeURIComponent(item.slug)}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`shrink-0 border px-3 py-1.5 text-[10px] font-bold transition-colors ${
                    isActive
                      ? "border-[#D52B2B] bg-[#D52B2B] text-white"
                      : "border-[#E4E1DA] bg-white text-[#55534E] hover:border-[#D52B2B] hover:text-[#D52B2B]"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* STORIES + MOST READ */}
      <section className="mx-auto max-w-[1340px] px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(290px,0.36fr)] lg:gap-8 xl:gap-9">
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-[#222]/20 pb-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  Latest Coverage
                </p>
                <h2 className="mt-1 font-serif text-[22px] font-bold leading-tight sm:text-[25px]">
                  {activeSubcategory
                    ? `${activeSubcategory.name} Stories`
                    : `Latest ${category.name} Stories`}
                </h2>
              </div>
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.12em] text-[#89867F] sm:block">
                Updated regularly
              </span>
            </div>

            {articles.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {articles.map((article, index) => (
                  <Reveal
                    key={article.id}
                    delay={Math.min(index % 6, 5) * 0.035}
                  >
                    <StoryCard
                      article={article}
                      categoryName={category.name}
                      categorySlug={category.slug}
                      priority={index < 3}
                    />
                  </Reveal>
                ))}
              </div>
            ) : (
              <Reveal>
                <div className="border border-[#E4E1DA] bg-white px-5 py-16 text-center sm:py-20">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                    No Stories Yet
                  </p>
                  <h2 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
                    {activeSubcategory
                      ? `No published stories in ${activeSubcategory.name} yet.`
                      : "Nothing published in this category yet."}
                  </h2>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#77746D]">
                    {activeSubcategory
                      ? "Choose another topic above to explore more coverage."
                      : "New reporting and perspectives will appear here as they are published."}
                  </p>
                  <Link
                    href="/latest"
                    className="mt-7 inline-flex bg-[#171717] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#D52B2B]"
                  >
                    Browse Latest Stories
                  </Link>
                </div>
              </Reveal>
            )}
          </div>

          <MostRead articles={mostReadArticles} categoryName={category.name} />
        </div>
      </section>
    </main>
  );
}