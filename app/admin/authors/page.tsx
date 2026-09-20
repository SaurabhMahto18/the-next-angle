import Link from "next/link";
import {
  UserRound,
  Plus,
  Pencil,
  FileText,
  ArrowUpRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminAuthorsPage() {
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

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

        {/* HEADER */}
        <header className="border-b-2 border-[#0A0A0A] pb-8">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  Publication
                </p>
              </div>

              <h1 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">
                Authors
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#666]">
                Editorial voices behind the stories published
                by The Next Angle.
              </p>
            </div>

            <Link
              href="/admin/authors/new"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#0A0A0A] px-6 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#F22B2B]"
            >
              <Plus className="h-4 w-4" />
              New Author
            </Link>

          </div>
        </header>

        {/* OVERVIEW STRIP */}
        <section className="mt-7 grid border border-[#0A0A0A]/10 bg-white md:grid-cols-3">

          <div className="border-b border-[#0A0A0A]/10 px-5 py-5 md:border-b-0 md:border-r">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#999]">
              Authors
            </p>

            <div className="mt-2 flex items-end gap-2">
              <span className="text-3xl font-black">
                {formattedAuthors.length}
              </span>

              <span className="pb-1 text-xs text-[#888]">
                profiles
              </span>
            </div>
          </div>

          <div className="border-b border-[#0A0A0A]/10 px-5 py-5 md:border-b-0 md:border-r">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#999]">
              Published Articles
            </p>

            <div className="mt-2 flex items-end gap-2">
              <span className="text-3xl font-black">
                {totalArticles}
              </span>

              <span className="pb-1 text-xs text-[#888]">
                stories
              </span>
            </div>
          </div>

          <div className="px-5 py-5">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#999]">
              Section
            </p>

            <p className="mt-2 text-sm font-bold">
              Editorial Directory
            </p>

            <p className="mt-1 text-xs text-[#888]">
              Profiles & publishing activity
            </p>
          </div>

        </section>

        {/* SECTION TITLE */}
        <div className="mt-10 flex items-end justify-between border-b border-[#0A0A0A]/15 pb-4">

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
              People
            </p>

            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em]">
              Editorial Voices
            </h2>
          </div>

          <p className="hidden text-[9px] font-bold uppercase tracking-[0.15em] text-[#999] sm:block">
            Manage profiles
          </p>

        </div>

        {/* AUTHORS */}
        <section className="mt-5">

          {formattedAuthors.length > 0 ? (
            <div className="space-y-3">

              {formattedAuthors.map((author, index) => (

                <article
                  key={author.id}
                  className="group relative overflow-hidden border border-[#0A0A0A]/10 bg-white transition-colors duration-200 hover:bg-[#0A0A0A] hover:text-white"
                >

                  {/* RED INDEX LINE */}
                  <div className="absolute left-0 top-0 h-full w-[3px] bg-transparent transition-colors group-hover:bg-[#F22B2B]" />

                  <div className="grid gap-6 px-5 py-6 sm:px-7 lg:grid-cols-[70px_280px_minmax(0,1fr)_150px_110px] lg:items-center">

                    {/* INDEX */}

                    <div className="hidden text-[11px] font-black text-[#C7C7C7] group-hover:text-white/30 lg:block">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    {/* AUTHOR */}

                    <div className="flex items-center gap-4">

                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-[#0A0A0A]/10 bg-[#F7F5F0] group-hover:border-white/15">

                        {author.avatar_url ? (
                          <img
                            src={author.avatar_url}
                            alt={author.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound className="h-6 w-6 text-[#F22B2B]" />
                        )}

                      </div>

                      <div className="min-w-0">

                        <h3 className="truncate text-lg font-bold">
                          {author.name}
                        </h3>

                        <p className="mt-1 truncate text-[9px] uppercase tracking-[0.08em] text-[#999] group-hover:text-white/40">
                          /author/{author.slug}
                        </p>

                      </div>

                    </div>

                    {/* BIO */}

                    <div>
                      <p className="line-clamp-2 max-w-2xl text-sm leading-6 text-[#666] group-hover:text-white/60">
                        {author.bio ||
                          "No biography added yet."}
                      </p>
                    </div>

                    {/* ARTICLES */}

                    <div className="flex items-center gap-3">

                      <div className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 group-hover:border-white/15">
                        <FileText className="h-4 w-4 text-[#999] group-hover:text-[#F22B2B]" />
                      </div>

                      <div>
                        <p className="text-lg font-black">
                          {author.articleCount}
                        </p>

                        <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#999] group-hover:text-white/40">
                          Articles
                        </p>
                      </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="flex items-center gap-2 lg:justify-end">

                      <Link
                        href={`/admin/authors/${author.id}/edit`}
                        className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/15 text-[#666] transition-colors hover:bg-[#F22B2B] hover:text-white group-hover:border-white/20 group-hover:text-white"
                        title="Edit author"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>

                      <Link
                        href={`/author/${author.slug}`}
                        target="_blank"
                        className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/15 text-[#666] transition-colors hover:bg-white hover:text-[#0A0A0A] group-hover:border-white/20 group-hover:text-white"
                        title="View profile"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>

                    </div>

                  </div>

                </article>

              ))}

            </div>
          ) : (

            <div className="border border-[#0A0A0A]/10 bg-white px-5 py-16 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                <UserRound className="h-6 w-6 text-[#F22B2B]" />
              </div>

              <h2 className="mt-5 text-xl font-bold">
                No authors yet
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#666]">
                Create your first editorial profile to start
                assigning stories.
              </p>

              <Link
                href="/admin/authors/new"
                className="mt-6 inline-flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#F22B2B]"
              >
                <Plus className="h-4 w-4" />
                Create Author
              </Link>

            </div>

          )}

        </section>

        <div className="h-12" />

      </div>
    </main>
  );
}