import Link from "next/link";
import {
  UserRound,
  Plus,
  Pencil,
  FileText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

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

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">

        {/* Header */}
        <div className="border-b-2 border-[#0A0A0A] pb-7">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F22B2B]" />

                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  People
                </p>
              </div>

              <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
                Authors
              </h1>

              <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-[#555555]">
                Manage the people and editorial voices behind your stories.
              </p>
            </div>

            <Link
              href="/admin/authors/new"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#F22B2B] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0A0A0A]"
            >
              <Plus className="h-4 w-4" />
              New Author
            </Link>

          </div>
        </div>

        {/* Summary */}
        <div className="mt-8 flex items-center justify-between border-b border-[#0A0A0A]/10 pb-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#777777]">
            {formattedAuthors.length}{" "}
            {formattedAuthors.length === 1 ? "Author" : "Authors"}
          </p>
        </div>

        {/* Authors */}
        <section className="mt-6">

          {formattedAuthors.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {formattedAuthors.map((author) => (
                <article
                  key={author.id}
                  className="group border border-[#0A0A0A]/10 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0A0A0A]/25"
                >

                  {/* Top */}
                  <div className="flex items-start justify-between gap-4">

                    {author.avatar_url ? (
                      <img
                        src={author.avatar_url}
                        alt={author.name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F5F0]">
                        <UserRound className="h-6 w-6 text-[#F22B2B]" />
                      </div>
                    )}

                    <Link
                      href={`/admin/authors/${author.id}/edit`}
                      className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 text-[#666666] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
                      title="Edit author"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>

                  </div>

                  {/* Name */}
                  <h2 className="mt-5 text-lg font-bold text-[#0A0A0A]">
                    {author.name}
                  </h2>

                  <p className="mt-1 text-xs font-medium text-[#888888]">
                    /author/{author.slug}
                  </p>

                  {/* Bio */}
                  <p className="mt-4 min-h-[72px] line-clamp-3 text-sm leading-6 text-[#666666]">
                    {author.bio || "No biography added yet."}
                  </p>

                  {/* Footer */}
                  <div className="mt-5 flex items-center justify-between border-t border-[#0A0A0A]/10 pt-4">

                    <div className="flex items-center gap-2 text-xs font-semibold text-[#777777]">
                      <FileText className="h-3.5 w-3.5" />

                      {author.articleCount}{" "}
                      {author.articleCount === 1
                        ? "article"
                        : "articles"}
                    </div>

                    <Link
                      href={`/author/${author.slug}`}
                      target="_blank"
                      className="text-xs font-bold uppercase tracking-[0.12em] text-[#777777] transition-colors hover:text-[#F22B2B]"
                    >
                      View Profile →
                    </Link>

                  </div>

                </article>
              ))}

            </div>
          ) : (
            <div className="border border-[#0A0A0A]/10 bg-white p-12 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#F7F5F0]">
                <UserRound className="h-6 w-6 text-[#F22B2B]" />
              </div>

              <h2 className="mt-5 text-lg font-bold text-[#0A0A0A]">
                No authors yet
              </h2>

              <p className="mt-2 text-sm text-[#666666]">
                Create your first author profile.
              </p>

              <Link
                href="/admin/authors/new"
                className="mt-5 inline-flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#F22B2B]"
              >
                <Plus className="h-4 w-4" />
                Create Author
              </Link>

            </div>
          )}

        </section>

      </div>
    </main>
  );
}