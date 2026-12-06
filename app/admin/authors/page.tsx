import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { UserRound, Plus, Pencil, ArrowUpRight } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Authors | TNA Admin",
  description:
    "Manage author profiles, bios, and editorial contributions for The Next Angle.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

function AuthorsLoading() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-slate-900">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-4 sm:px-5 lg:px-7">
        <header className="mb-4 border-b border-slate-200 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="h-9 w-32 animate-pulse bg-slate-200" />
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex gap-4">
                <div className="h-5 w-20 animate-pulse bg-slate-200" />
                <div className="h-5 w-24 animate-pulse bg-slate-200" />
                <div className="h-5 w-20 animate-pulse bg-slate-200" />
              </div>
              <div className="h-10 w-32 animate-pulse bg-slate-300" />
            </div>
          </div>
        </header>

        <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="h-5 w-32 animate-pulse bg-slate-200" />
          <div className="h-4 w-16 animate-pulse bg-slate-200" />
        </div>

        <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <article
              key={index}
              className="flex min-w-0 items-center gap-3 border border-slate-200 bg-white px-3 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
            >
              <div className="h-10 w-10 shrink-0 animate-pulse border border-slate-200 bg-slate-200" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-28 max-w-full animate-pulse bg-slate-200" />
                <div className="h-3 w-36 max-w-full animate-pulse bg-slate-100" />
                <div className="h-3 w-24 max-w-full animate-pulse bg-slate-100" />
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden h-7 w-16 animate-pulse bg-slate-100 sm:block" />
                <div className="h-9 w-9 animate-pulse border border-slate-200 bg-slate-100" />
                <div className="h-9 w-9 animate-pulse border border-slate-200 bg-slate-100" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

async function AuthorsContent() {
  const supabase = await createClient();

  const { data: authors, error } = await supabase
    .from("authors")
    .select(`
      id,
      name,
      slug,
      bio,
      avatar_url,
      articles (
        id
      )
    `)
    .order("name");

  if (error) {
    console.error("Authors error:", error);
  }

  const formattedAuthors =
    authors?.map((author) => ({
      ...author,
      articleCount: Array.isArray(author.articles)
        ? author.articles.length
        : 0,
    })) ?? [];

  const totalArticles = formattedAuthors.reduce(
    (total, author) => total + author.articleCount,
    0
  );

  const activeAuthors = formattedAuthors.filter(
    (author) => author.articleCount > 0
  ).length;

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-slate-900">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-4 sm:px-5 lg:px-7">
        <header className="mb-4 border-b border-slate-200 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">
              Authors
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                <span>
                  <strong className="font-semibold text-slate-950">
                    {formattedAuthors.length}
                  </strong>{" "}
                  Authors
                </span>
                <span>
                  <strong className="font-semibold text-slate-950">
                    {activeAuthors}
                  </strong>{" "}
                  Contributors
                </span>
                <span>
                  <strong className="font-semibold text-slate-950">
                    {totalArticles}
                  </strong>{" "}
                  Articles
                </span>
              </div>

              <Link
                href="/admin/authors/new"
                className="inline-flex min-h-10 items-center justify-center gap-2 bg-slate-950 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
              >
                <Plus size={16} />
                Add author
              </Link>
            </div>
          </div>
        </header>

        <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-sm font-semibold text-slate-800">
            Editorial directory
          </h2>
          <span className="text-xs text-slate-500">
            {formattedAuthors.length} results
          </span>
        </div>

        {error && (
          <div className="mb-3 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Unable to load author records. Check the Supabase query and
            permissions, then refresh.
          </div>
        )}

        {formattedAuthors.length > 0 ? (
          <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
            {formattedAuthors.map((author) => (
              <article
                key={author.id}
                className="flex min-w-0 self-start items-center gap-3 border border-slate-200 bg-white px-3 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition-colors hover:border-slate-400"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-slate-50">
                  {author.avatar_url ? (
                    <img
                      src={author.avatar_url}
                      alt={author.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound className="h-5 w-5 text-slate-500" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-slate-900">
                    {author.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    /author/{author.slug}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                    {author.bio || "No biography added"}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden whitespace-nowrap border border-slate-100 bg-slate-50 px-2 py-1 text-xs text-slate-600 sm:inline-flex">
                    {author.articleCount} articles
                  </span>
                  <Link
                    href={`/admin/authors/${author.id}/edit`}
                    aria-label={`Edit ${author.name}`}
                    title="Edit author"
                    className="flex h-9 w-9 items-center justify-center border border-slate-200 text-slate-600 transition-colors hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                  >
                    <Pencil size={15} />
                  </Link>
                  <Link
                    href={`/author/${author.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${author.name} profile`}
                    title="View profile"
                    className="flex h-9 w-9 items-center justify-center border border-slate-200 text-slate-600 transition-colors hover:bg-red-700 hover:text-white"
                  >
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center border border-slate-200 bg-white px-4 py-10 text-center">
            <UserRound className="h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              No authors yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create an author profile to get started.
            </p>
            <Link
              href="/admin/authors/new"
              className="mt-4 inline-flex items-center gap-2 border border-slate-950 bg-slate-950 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              <Plus size={15} />
              Create first author
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default function AdminAuthorsPage() {
  return (
    <Suspense fallback={<AuthorsLoading />}>
      <AuthorsContent />
    </Suspense>
  );
}
