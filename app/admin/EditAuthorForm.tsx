"use client";

import { useState } from "react";
import { ArrowLeft, Save, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Author = {
  id: string;
  name: string;
  slug: string;
  bio: string | null;
  avatar_url: string | null;
};

export default function EditAuthorForm({
  author,
}: {
  author: Author;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState(author.name);
  const [slug, setSlug] = useState(author.slug);
  const [bio, setBio] = useState(author.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(
    author.avatar_url || ""
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Author name is required.");
      return;
    }

    if (!slug.trim()) {
      setError("Author slug is required.");
      return;
    }

    setSaving(true);

    const { error: updateError } = await supabase
      .from("authors")
      .update({
        name: name.trim(),
        slug: makeSlug(slug),
        bio: bio.trim() || null,
        avatar_url: avatarUrl.trim() || null,
      })
      .eq("id", author.id);

    if (updateError) {
      console.error("Author update error:", updateError);
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setSuccess("Author updated successfully.");

    setTimeout(() => {
      router.push("/admin/authors");
      router.refresh();
    }, 600);

    setSaving(false);
  }

  return (
    <div className="space-y-8">

      {/* Messages */}
      {error && (
        <div className="border-l-4 border-[#F22B2B] bg-[#F22B2B]/10 px-5 py-4">
          <p className="text-sm font-semibold text-[#B00000]">
            {error}
          </p>
        </div>
      )}

      {success && (
        <div className="border-l-4 border-green-600 bg-green-50 px-5 py-4">
          <p className="text-sm font-semibold text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* Profile */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            01 — Profile
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#0A0A0A]">
            Author Information
          </h2>

          <p className="mt-2 text-sm text-[#777777]">
            Update the author's public profile information.
          </p>
        </div>

        <div className="space-y-6">

          {/* Avatar */}
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.15em]">
              Avatar
            </label>

            <div className="mt-3 flex items-center gap-4">

              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F7F5F0]">
                  <UserRound className="h-7 w-7 text-[#F22B2B]" />
                </div>
              )}

              <div className="flex-1">
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) =>
                    setAvatarUrl(e.target.value)
                  }
                  placeholder="https://example.com/avatar.jpg"
                  className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
                />

                <p className="mt-2 text-xs text-[#888888]">
                  Enter a public image URL.
                </p>
              </div>

            </div>
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Name *
            </label>

            <input
              id="name"
              value={name}
              onChange={(e) => {
                const value = e.target.value;

                setName(value);

                if (slug === makeSlug(author.name)) {
                  setSlug(makeSlug(value));
                }
              }}
              className="mt-3 h-14 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-base font-semibold outline-none focus:border-[#F22B2B]"
              placeholder="Author name"
            />
          </div>

          {/* Slug */}
          <div>
            <label
              htmlFor="slug"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Slug *
            </label>

            <div className="mt-3 flex">

              <span className="flex items-center border border-r-0 border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm text-[#888888]">
                /author/
              </span>

              <input
                id="slug"
                value={slug}
                onChange={(e) =>
                  setSlug(makeSlug(e.target.value))
                }
                className="h-14 min-w-0 flex-1 border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
              />

            </div>
          </div>

          {/* Bio */}
          <div>
            <label
              htmlFor="bio"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Biography
            </label>

            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={6}
              placeholder="Write a short biography..."
              className="mt-3 w-full resize-y border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-4 text-sm leading-6 outline-none focus:border-[#F22B2B]"
            />
          </div>

        </div>
      </section>

      {/* Preview */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            02 — Preview
          </p>

          <h2 className="mt-2 text-xl font-bold">
            Profile Preview
          </h2>
        </div>

        <div className="flex items-start gap-4 border border-[#0A0A0A]/10 bg-[#F7F5F0] p-5">

          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white">
              <UserRound className="h-5 w-5 text-[#F22B2B]" />
            </div>
          )}

          <div className="min-w-0">
            <h3 className="text-lg font-bold text-[#0A0A0A]">
              {name || "Author Name"}
            </h3>

            <p className="mt-1 text-xs text-[#888888]">
              /author/{slug || "author-slug"}
            </p>

            {bio && (
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#666666]">
                {bio}
              </p>
            )}
          </div>

        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">

        <Link
          href="/admin/authors"
          className="inline-flex h-12 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-6 text-sm font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Authors
        </Link>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex h-12 items-center justify-center gap-2 bg-[#F22B2B] px-7 text-sm font-bold text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" />

          {saving ? "Saving..." : "Save Changes"}
        </button>

      </div>

    </div>
  );
}