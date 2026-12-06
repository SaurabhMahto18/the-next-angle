
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const ADMIN_USER_ID = "42012660-d389-475a-8091-2c6d23257d76";

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function NewAuthorPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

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

    if (!name.trim()) {
      setError("Author name is required.");
      return;
    }

    if (!slug.trim()) {
      setError("Author slug is required.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      // Verify authenticated user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Your session has expired. Please login again.");
        return;
      }

      // Verify admin identity
      if (user.id !== ADMIN_USER_ID) {
        console.error("Author creation permission denied:", {
          loggedInUserId: user.id,
          expectedAdminId: ADMIN_USER_ID,
        });

        setError(
          `You are not authorized to create authors. Logged-in user: ${user.id}`
        );
        return;
      }

      const cleanName = name.trim();
      const cleanSlug = createSlug(slug);

      // Insert author
      const { data, error: insertError } = await supabase
        .from("authors")
        .insert({
          name: cleanName,
          slug: cleanSlug,
          bio: bio.trim() || null,
          avatar_url: avatarUrl.trim() || null,
        })
        .select("id")
        .single();

      if (insertError) {
        console.error("Author creation error:", insertError);

        if (insertError.code === "23505") {
          setError("This author name or slug already exists.");
        } else if (insertError.code === "42501") {
          setError(
            "Supabase RLS blocked this request. Verify the logged-in user UUID and Supabase project configuration."
          );
        } else {
          setError(insertError.message);
        }

        return;
      }

      if (!data) {
        setError("Author could not be created. Please try again.");
        return;
      }

      router.push("/admin/authors");
      router.refresh();
    } catch (err) {
      console.error("Author creation failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating the author."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          href="/admin/authors"
          className="mb-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#777777] transition-colors hover:text-[#F22B2B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Authors
        </Link>

        <div className="border-b-2 border-[#0A0A0A] pb-7">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
            People
          </p>

          <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A]">
            New Author
          </h1>

          <p className="mt-3 text-sm font-medium text-[#555555]">
            Create an editorial profile for your publication.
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
                Author Name *
              </label>

              <input
                value={name}
                onChange={(event) =>
                  handleNameChange(event.target.value)
                }
                placeholder="e.g. Saurabh Kumar"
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
                  /author/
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

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#444444]">
                Bio
              </label>

              <textarea
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                rows={5}
                placeholder="Tell readers about this author..."
                className="w-full resize-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#F22B2B] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#444444]">
                Profile Image URL
              </label>

              <input
                type="url"
                value={avatarUrl}
                onChange={(event) => setAvatarUrl(event.target.value)}
                placeholder="https://..."
                className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm outline-none transition focus:border-[#F22B2B] focus:bg-white"
              />

              <p className="mt-2 text-xs text-[#888888]">
                Image upload will be added with Supabase Storage.
              </p>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3 border-t border-[#0A0A0A]/10 pt-6">
            <Link
              href="/admin/authors"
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

              {loading ? "Creating..." : "Create Author"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
