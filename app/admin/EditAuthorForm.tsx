
"use client";

import { useState } from "react";
import { ArrowLeft, Save, UserRound, Loader2 } from "lucide-react";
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

const ADMIN_USER_ID = "42012660-d389-475a-8091-2c6d23257d76";

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function EditAuthorForm({
  author,
}: {
  author: Author;
}) {
  const router = useRouter();

  const [name, setName] = useState(author.name);
  const [slug, setSlug] = useState(author.slug);
  const [bio, setBio] = useState(author.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(author.avatar_url || "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSave() {
    if (saving) return;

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

    if (avatarUrl.trim()) {
      try {
        new URL(avatarUrl.trim());
      } catch {
        setError("Please enter a valid profile image URL.");
        return;
      }
    }

    setSaving(true);

    try {
      const supabase = createClient();

      // Verify current Supabase session
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Your session has expired. Please login again.");
        return;
      }

      // Verify admin UUID against the authors RLS policy
      if (user.id !== ADMIN_USER_ID) {
        console.error("Author update authorization failed:", {
          loggedInUserId: user.id,
          expectedAdminId: ADMIN_USER_ID,
        });

        setError(
          "You are not authorized to update authors. Please check your admin account."
        );
        return;
      }

      const updatedAuthor = {
        name: name.trim(),
        slug: makeSlug(slug),
        bio: bio.trim() || null,
        avatar_url: avatarUrl.trim() || null,
      };

      // Update and verify that a row was actually updated
      const { data, error: updateError } = await supabase
        .from("authors")
        .update(updatedAuthor)
        .eq("id", author.id)
        .select("id")
        .maybeSingle();

      if (updateError) {
        console.error("Author update error:", updateError);

        if (updateError.code === "23505") {
          setError("This author name or slug already exists.");
        } else if (updateError.code === "42501") {
          setError(
            "Supabase RLS blocked this update. Verify your admin UUID and database permissions."
          );
        } else {
          setError(updateError.message);
        }

        return;
      }

      // RLS can silently filter an UPDATE query
      if (!data) {
        setError(
          "No author was updated. The author may not exist or your account does not have UPDATE permission."
        );
        return;
      }

      setSuccess("Author updated successfully.");

      router.refresh();

      setTimeout(() => {
        router.push("/admin/authors");
      }, 700);

    } catch (err) {
      console.error("Author update failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating the author."
      );
    } finally {
      setSaving(false);
    }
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
                  onChange={(e) => setAvatarUrl(e.target.value)}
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
                onChange={(e) => setSlug(makeSlug(e.target.value))}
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
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {saving ? "Saving..." : "Save Changes"}
        </button>

      </div>

    </div>
  );
}
