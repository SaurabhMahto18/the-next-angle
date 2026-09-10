"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function NewCategoryPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleNameChange(value: string) {
    setName(value);

    if (!slugEdited) {
      setSlug(createSlug(value));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    if (!name.trim()) {
      setError("Category name is required.");
      setLoading(false);
      return;
    }

    if (!slug.trim()) {
      setError("Category slug is required.");
      setLoading(false);
      return;
    }

    const supabase = createClient();

    const { error: insertError } = await supabase
      .from("categories")
      .insert({
        name: name.trim(),
        slug: slug.trim(),
      });

    if (insertError) {
      if (insertError.code === "23505") {
        setError("This category name or slug already exists.");
      } else {
        setError(insertError.message);
      }

      setLoading(false);
      return;
    }

    router.push("/admin/categories");
    router.refresh();
  }

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-3xl">

        <Link
          href="/admin/categories"
          className="mb-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#777777] transition-colors hover:text-[#F22B2B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Categories
        </Link>

        <div className="border-b-2 border-[#0A0A0A] pb-7">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
            Organization
          </p>

          <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A]">
            New Category
          </h1>

          <p className="mt-3 text-sm font-medium text-[#555555]">
            Create a topic for organizing your stories.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8"
        >

          {error && (
            <div className="mb-6 border-l-4 border-[#F22B2B] bg-[#F22B2B]/5 px-4 py-3">
              <p className="text-sm font-semibold text-[#B51E1E]">
                {error}
              </p>
            </div>
          )}

          <div className="space-y-6">

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#444444]">
                Category Name *
              </label>

              <input
                value={name}
                onChange={(event) =>
                  handleNameChange(event.target.value)
                }
                placeholder="e.g. AI & Technology"
                required
                className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm font-semibold outline-none transition focus:border-[#F22B2B] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#444444]">
                Slug *
              </label>

              <div className="flex border border-[#0A0A0A]/15 bg-[#F7F5F0] focus-within:border-[#F22B2B]">
                <span className="border-r border-[#0A0A0A]/10 px-3 py-3 text-sm text-[#999999]">
                  /category/
                </span>

                <input
                  value={slug}
                  onChange={(event) => {
                    setSlug(createSlug(event.target.value));
                    setSlugEdited(true);
                  }}
                  required
                  className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-medium outline-none"
                />
              </div>
            </div>

          </div>

          <div className="mt-8 flex justify-end gap-3 border-t border-[#0A0A0A]/10 pt-6">

            <Link
              href="/admin/categories"
              className="flex h-11 items-center border border-[#0A0A0A]/15 px-5 text-sm font-bold text-[#0A0A0A] hover:border-[#0A0A0A]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 items-center gap-2 bg-[#F22B2B] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0A0A0A] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}

              Create Category
            </button>

          </div>

        </form>
      </div>
    </main>
  );
}