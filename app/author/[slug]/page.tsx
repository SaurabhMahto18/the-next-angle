import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Reveal from "@/app/Reveal";
import ArticleTime from "@/app/ArticleTime";
import { createClient } from "@/lib/supabase/server";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://thenextangle.vercel.app"
).replace(/\/$/, "");

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

/* =========================================================
   DATA
========================================================= */

async function getAuthor(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("authors")
    .select(`
      id,
      name,
      slug,
      bio,
      avatar_url
    `)
    .eq("slug", slug)
    .single();

  if (error || !data) return null;

  return data;
}

async function getAuthorArticles(authorId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      subtitle,
      excerpt,
      published_at,
      reading_time,
      cover_image_url,
      is_featured,
      is_trending,
      is_daily,
      categories (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .eq("author_id", authorId)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch author articles:", error);
    return [];
  }

  return data ?? [];
}

async function getAuthorArticleCount(authorId: string): Promise<number> {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .eq("author_id", authorId);

  if (error) {
    console.error("Author article count error:", error);
    return 0;
  }

  return count ?? 0;
}

/* =========================================================
   SEO METADATA
========================================================= */

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const author = await getAuthor(slug);

  if (!author) {
    return {
      title: "Author Not Found | The Next Angle",
      robots: { index: false, follow: false },
    };
  }

  const articleCount = await getAuthorArticleCount(author.id);
  const authorUrl = `${SITE_URL}/author/${encodeURIComponent(author.slug)}`;
  const hasPublishedWork = articleCount > 0;
  const description =
    author.bio?.trim() ||
    `Read published stories and perspectives by ${author.name} on The Next Angle.`;

  return {
    title: `${author.name} | The Next Angle`,
    description,
    keywords: [
      author.name,
      "The Next Angle",
      "journalist",
      "author",
      "news",
      "India news",
      "journalism",
    ],
    alternates: {
      canonical: authorUrl,
    },
    // Do not index empty author archives. Keep links crawlable.
    robots: {
      index: hasPublishedWork,
      follow: true,
      googleBot: {
        index: hasPublishedWork,
        follow: true,
        "max-image-preview": "large",
      },
    },
    openGraph: {
      title: `${author.name} | The Next Angle`,
      description,
      url: authorUrl,
      siteName: "The Next Angle",
      type: "profile",
      ...(author.avatar_url
        ? {
            images: [
              {
                url: author.avatar_url,
                alt: `${author.name} - author profile`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${author.name} | The Next Angle`,
      description,
      ...(author.avatar_url ? { images: [author.avatar_url] } : {}),
    },
  };
}

/* =========================================================
   PAGE
========================================================= */

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = await getAuthor(slug);

  if (!author) notFound();

  const articles = await getAuthorArticles(author.id);
  const featured =
    articles.find((article) => article.is_featured) ?? articles[0];
  const remaining = articles.filter(
    (article) => article.id !== featured?.id
  );

  const authorUrl = `${SITE_URL}/author/${encodeURIComponent(author.slug)}`;

  const profileDescription =
    author.bio ||
    `Author profile for ${author.name} on The Next Angle.`;

  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#24262B]">
      {/* PROFILE PAGE STRUCTURED DATA */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            name: `${author.name} | The Next Angle`,
            url: authorUrl,
            description: profileDescription,
            mainEntity: {
              "@type": "Person",
              name: author.name,
              url: authorUrl,
              ...(author.bio ? { description: author.bio } : {}),
              ...(author.avatar_url ? { image: author.avatar_url } : {}),
            },
            isPartOf: {
              "@type": "NewsMediaOrganization",
              name: "The Next Angle",
              url: SITE_URL,
            },
          }).replace(/</g, "\\u003c"),
        }}
      />

      {/* BREADCRUMB STRUCTURED DATA */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: SITE_URL,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Authors",
                item: `${SITE_URL}/authors`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: author.name,
                item: authorUrl,
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />

      {/* TOP BAR */}
      <div className="border-b border-[#24262B]/10">
        <div className="mx-auto flex min-h-12 w-full max-w-[1340px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#888]"
          >
            <Link href="/" className="shrink-0 transition-colors hover:text-[#D52B2B]">
              Home
            </Link>
            <span className="text-[#C7C4BC]">/</span>
            <span className="shrink-0">Authors</span>
            <span className="text-[#C7C4BC]">/</span>
            <span className="min-w-0 truncate text-[#24262B]">{author.name}</span>
          </nav>

          <Link
            href="/latest"
            className="shrink-0 text-[10px] font-extrabold uppercase tracking-[0.14em] transition-colors hover:text-[#D52B2B]"
          >
            Latest stories <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>

      {/* AUTHOR PROFILE */}
      <section className="border-b border-[#24262B]/10">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-[76px]">
          <Reveal>
            <div className="grid gap-8 sm:gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-center lg:gap-14">
              <div className="relative aspect-square w-28 overflow-hidden rounded-full border border-[#24262B]/10 bg-[#EDEAE0] sm:w-36 lg:w-[200px]">
                {author.avatar_url ? (
                  <Image
                    src={author.avatar_url}
                    alt={`${author.name} — author profile`}
                    fill
                    priority
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 640px) 112px, (max-width: 1024px) 144px, 200px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="font-serif text-5xl font-semibold text-[#24262B] sm:text-6xl">
                      {author.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B]">
                  The Next Angle <span className="px-1 text-[#B7B2A7]">/</span> Contributor
                </p>

                <h1 className="mt-4 max-w-4xl font-serif text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
                  {author.name}
                </h1>

                {author.bio && (
                  <p className="mt-5 max-w-3xl text-[15px] leading-7 text-[#666] sm:text-base sm:leading-8">
                    {author.bio}
                  </p>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-[#24262B]/10 pt-5">
                  <div>
                    <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#999]">
                      Published work
                    </p>
                    <p className="mt-1.5 text-xl font-bold tabular-nums">
                      {articles.length}
                    </p>
                  </div>
                  <div className="h-9 w-px bg-[#24262B]/10" />
                  <div>
                    <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#999]">
                      Archive
                    </p>
                    <p className="mt-1.5 text-sm font-semibold">
                      {articles.length === 1 ? "1 story" : `${articles.length} stories`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* AUTHOR ARCHIVE HEADING */}
      <section>
        <div className="mx-auto w-full max-w-[1340px] px-5 pt-12 sm:px-8 sm:pt-16 lg:px-10">
          <Reveal>
            <div className="flex flex-col gap-4 border-b border-[#24262B]/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B]">
                  From the author
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                  Stories by {author.name}
                </h2>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#888]">
                {articles.length} {articles.length === 1 ? "published story" : "published stories"}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURED STORY */}
      {featured && (
        <section>
          <div className="mx-auto w-full max-w-[1340px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
            <Reveal>
              <article className="group grid overflow-hidden border border-[#24262B]/10 bg-white lg:grid-cols-[1.15fr_0.85fr]">
                <Link
                  href={`/story/${featured.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-[#EDEAE0] lg:aspect-auto lg:min-h-[390px]"
                  aria-label={`Read ${featured.title}`}
                >
                  {featured.cover_image_url ? (
                    <Image
                      src={featured.cover_image_url}
                      alt={featured.title}
                      fill
                      priority
                      unoptimized
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      sizes="(max-width: 1024px) 100vw, 58vw"
                    />
                  ) : (
                    <div className="flex h-full min-h-[240px] items-center justify-center">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999]">
                        The Next Angle
                      </span>
                    </div>
                  )}
                  <span className="absolute left-4 top-4 bg-[#D52B2B] px-3 py-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-white">
                    Featured story
                  </span>
                </Link>

                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#D52B2B]">
                    {(() => {
                      const category = Array.isArray(featured.categories)
                        ? featured.categories[0]
                        : featured.categories;
                      return category?.name ? (
                        <Link
                          href={`/category/${category.slug}`}
                          className="hover:underline"
                        >
                          {category.name}
                        </Link>
                      ) : (
                        <span>Latest story</span>
                      );
                    })()}
                  </div>

                  <Link href={`/story/${featured.slug}`} className="mt-4 block">
                    <h3 className="font-serif text-2xl font-semibold leading-[1.12] tracking-[-0.035em] transition-colors group-hover:text-[#D52B2B] sm:text-3xl lg:text-[2.15rem]">
                      {featured.title}
                    </h3>
                  </Link>

                  {(featured.subtitle || featured.excerpt) && (
                    <p className="mt-4 line-clamp-3 text-sm leading-7 text-[#6B6B6B]">
                      {featured.subtitle || featured.excerpt}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#24262B]/10 pt-4 text-xs text-[#888]">
                    <ArticleTime
                      publishedAt={featured.published_at}
                      showExact={false}
                    />
                    {featured.reading_time && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{featured.reading_time} min read</span>
                      </>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </section>
      )}

      {/* REMAINING STORIES */}
      {remaining.length > 0 && (
        <section>
          <div className="mx-auto w-full max-w-[1340px] px-5 pb-14 sm:px-8 sm:pb-16 lg:px-10 lg:pb-20">
            {featured && (
              <div className="mb-6 flex items-center gap-4">
                <p className="shrink-0 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#777]">
                  More stories
                </p>
                <div className="h-px flex-1 bg-[#24262B]/10" />
              </div>
            )}

            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {remaining.map((article, index) => {
                const category = Array.isArray(article.categories)
                  ? article.categories[0]
                  : article.categories;

                return (
                  <Reveal key={article.id} delay={(index % 3) * 0.05}>
                    <article className="group h-full">
                      <Link
                        href={`/story/${article.slug}`}
                        className="relative block aspect-[16/10] overflow-hidden border border-[#24262B]/10 bg-[#EDEAE0]"
                      >
                        {article.cover_image_url ? (
                          <Image
                            src={article.cover_image_url}
                            alt={article.title}
                            fill
                            unoptimized
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#999]">
                              The Next Angle
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="pt-4">
                        {category?.name && (
                          <Link
                            href={`/category/${category.slug}`}
                            className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#D52B2B] hover:underline"
                          >
                            {category.name}
                          </Link>
                        )}

                        <Link href={`/story/${article.slug}`} className="block">
                          <h3 className="mt-2.5 text-lg font-bold leading-[1.2] tracking-[-0.025em] transition-colors group-hover:text-[#D52B2B] sm:text-xl">
                            {article.title}
                          </h3>
                        </Link>

                        {(article.subtitle || article.excerpt) && (
                          <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-[#707070]">
                            {article.subtitle || article.excerpt}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#24262B]/10 pt-3 text-xs text-[#888]">
                          <ArticleTime
                            publishedAt={article.published_at}
                            showExact={false}
                          />
                          {article.reading_time && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{article.reading_time} min read</span>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* EMPTY STATE */}
      {articles.length === 0 && (
        <section>
          <div className="mx-auto w-full max-w-[1340px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
            <Reveal>
              <div className="border border-[#24262B]/10 bg-white px-6 py-16 text-center sm:py-20">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Author archive
                </p>
                <h2 className="mt-4 font-serif text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  No published stories yet.
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#707070]">
                  Published work by {author.name} will appear here once stories
                  are published.
                </p>
                <Link
                  href="/latest"
                  className="mt-7 inline-flex min-h-11 items-center justify-center bg-[#24262B] px-6 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#D52B2B]"
                >
                  Explore latest stories <span className="ml-3">↗</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* FINAL DISCOVERY CTA */}
      <section className="bg-[#24262B] text-white">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <Reveal>
            <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#E45B54]">
                  The Next Angle
                </p>
                <h2 className="mt-3 font-serif text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">
                  See the story differently.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
                  Explore the latest reporting, explainers, perspectives and
                  stories from The Next Angle.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {[
                  { href: "/latest", label: "Latest" },
                  { href: "/trending", label: "Trending" },
                  { href: "/daily-angle", label: "Daily Angle" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex min-h-11 items-center border border-white/25 px-5 text-[10px] font-extrabold uppercase tracking-[0.15em] transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B]"
                  >
                    {item.label} <span className="ml-3">↗</span>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
