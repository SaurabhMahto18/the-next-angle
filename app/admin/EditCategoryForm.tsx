"use client";

import { useState } from "react";
import { ArrowLeft, Folder, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  slug: string;
};

export default function EditCategoryForm({
  category,
}: {
  category: Category;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState(category.name);
  const [slug, setSlug] = useState(category.slug);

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

  function handleNameChange(value: string) {
    setName(value);

    if (slug === makeSlug(category.name)) {
      setSlug(makeSlug(value));
    }
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    if (!slug.trim()) {
      setError("Category slug is required.");
      return;
    }

    setSaving(true);

    const { error: updateError } = await supabase
      .from("categories")
      .update({
        name: name.trim(),
        slug: makeSlug(slug),
      })
      .eq("id", category.id);

    if (updateError) {
      console.error("Category update error:", updateError);
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setSuccess("Category updated successfully.");

    setTimeout(() => {
      router.push("/admin/categories");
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

      {/* Form */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            01 — Section
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#0A0A0A]">
            Category Information
          </h2>

          <p className="mt-2 text-sm text-[#777777]">
            Keep category names clear and consistent with the publication.
          </p>
        </div>

        <div className="space-y-6">

          {/* Name */}
          <div>
            <label
              htmlFor="category-name"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Category Name *
            </label>

            <input
              id="category-name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Science"
              className="mt-3 h-14 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-base font-semibold outline-none focus:border-[#F22B2B]"
            />
          </div>

          {/* Slug */}
          <div>
            <label
              htmlFor="category-slug"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              URL Slug *
            </label>

            <div className="mt-3 flex">

              <span className="flex items-center border border-r-0 border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm text-[#888888]">
                /category/
              </span>

              <input
                id="category-slug"
                value={slug}
                onChange={(e) =>
                  setSlug(makeSlug(e.target.value))
                }
                className="h-14 min-w-0 flex-1 border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
              />

            </div>
          </div>

        </div>
      </section>

      {/* Preview */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            02 — Preview
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#0A0A0A]">
            Section Preview
          </h2>
        </div>

        <div className="flex items-center gap-4 border border-[#0A0A0A]/10 bg-[#F7F5F0] p-5">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-white">
            <Folder className="h-5 w-5 text-[#F22B2B]" />
          </div>

          <div className="min-w-0">
            <h3 className="text-lg font-bold text-[#0A0A0A]">
              {name || "Category Name"}
            </h3>

            <p className="mt-1 text-xs text-[#888888]">
              /category/{slug || "category-slug"}
            </p>
          </div>

        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">

        <Link
          href="/admin/categories"
          className="inline-flex h-12 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-6 text-sm font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Categories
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