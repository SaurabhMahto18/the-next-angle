
"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Folder,
  Save,
  ChevronDown,
  Loader2,
  Layers3,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
};

type ParentCategory = {
  id: string;
  name: string;
  slug: string;
};

export default function EditCategoryForm({
  category,
  parentCategories,
  hasChildren,
}: {
  category: Category;
  parentCategories: ParentCategory[];
  hasChildren: boolean;
}) {
  const router = useRouter();

  const [name, setName] = useState(category.name);
  const [slug, setSlug] = useState(category.slug);
  const [parentId, setParentId] = useState(
    category.parent_id ?? ""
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
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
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

    const cleanName = name.trim();
    const cleanSlug = makeSlug(slug);

    if (!cleanName) {
      setError("Category name is required.");
      return;
    }

    if (!cleanSlug) {
      setError("A valid category slug is required.");
      return;
    }

    if (parentId === category.id) {
      setError("A category cannot be its own parent.");
      return;
    }

    if (
      parentId &&
      !parentCategories.some((item) => item.id === parentId)
    ) {
      setError("Please select a valid parent category.");
      return;
    }

    if (hasChildren && parentId) {
      setError(
        "This category already has subcategories. It must remain a parent category to preserve the two-level structure."
      );
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const { error: updateError } = await supabase
        .from("categories")
        .update({
          name: cleanName,
          slug: cleanSlug,
          parent_id: parentId || null,
        })
        .eq("id", category.id);

      if (updateError) {
        console.error("Category update error:", {
          message: updateError.message,
          code: updateError.code,
          details: updateError.details,
          hint: updateError.hint,
        });

        if (updateError.code === "23505") {
          setError(
            "This category name or slug already exists."
          );
        } else {
          setError(updateError.message);
        }

        return;
      }

      setSuccess("Category updated successfully.");

      router.refresh();

      window.setTimeout(() => {
        router.push("/admin/categories");
      }, 700);
    } catch (saveError) {
      console.error("Unexpected category update error:", saveError);

      setError(
        saveError instanceof Error
          ? saveError.message
          : "Something went wrong while updating the category."
      );
    } finally {
      setSaving(false);
    }
  }

  const selectedParent = parentCategories.find(
    (item) => item.id === parentId
  );

  return (
    <div className="space-y-6">

      {/* MESSAGES */}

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

      {/* CATEGORY INFORMATION */}

      <section className="border border-[#0A0A0A]/10 bg-white p-5 sm:p-8">
        <div className="mb-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            01 — Section
          </p>

          <h2 className="mt-2 text-xl font-black text-[#0A0A0A]">
            Category Information
          </h2>

          <p className="mt-2 text-sm text-[#777]">
            Update the editorial section details.
          </p>
        </div>

        <div className="space-y-6">

          {/* NAME */}

          <div>
            <label
              htmlFor="category-name"
              className="text-[10px] font-bold uppercase tracking-[0.15em]"
            >
              Category Name *
            </label>

            <input
              id="category-name"
              value={name}
              onChange={(event) =>
                handleNameChange(event.target.value)
              }
              maxLength={100}
              className="mt-3 h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm font-semibold outline-none focus:border-[#F22B2B]"
            />
          </div>

          {/* PARENT CATEGORY */}

          <div>
            <label
              htmlFor="parent-category"
              className="text-[10px] font-bold uppercase tracking-[0.15em]"
            >
              Parent Category
            </label>

            <div className="relative mt-3">
              <select
                id="parent-category"
                value={parentId}
                onChange={(event) =>
                  setParentId(event.target.value)
                }
                disabled={hasChildren}
                className="h-12 w-full appearance-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 pr-11 text-sm font-semibold outline-none focus:border-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">
                  None — Main Category
                </option>

                {parentCategories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777]" />
            </div>

            {hasChildren ? (
              <p className="mt-2 text-[10px] leading-5 text-[#B45309]">
                This category contains subcategories. Its parent
                status is locked to prevent creating a third level.
              </p>
            ) : (
              <p className="mt-2 text-[10px] leading-5 text-[#888]">
                Select a parent to make this a subcategory.
                Leave empty to keep it as a main category.
              </p>
            )}

            {selectedParent && (
              <div className="mt-3 flex items-center gap-2 border border-[#F22B2B]/15 bg-[#F22B2B]/5 px-3 py-3">
                <Layers3 className="h-4 w-4 text-[#F22B2B]" />

                <p className="text-xs text-[#555]">
                  Subcategory of{" "}
                  <strong className="text-black">
                    {selectedParent.name}
                  </strong>
                </p>
              </div>
            )}
          </div>

          {/* SLUG */}

          <div>
            <label
              htmlFor="category-slug"
              className="text-[10px] font-bold uppercase tracking-[0.15em]"
            >
              URL Slug *
            </label>

            <div className="mt-3 flex">
              <span className="flex items-center border border-r-0 border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 text-xs text-[#888]">
                /category/
              </span>

              <input
                id="category-slug"
                value={slug}
                onChange={(event) =>
                  setSlug(makeSlug(event.target.value))
                }
                maxLength={150}
                className="h-12 min-w-0 flex-1 border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PREVIEW */}

      <section className="border border-[#0A0A0A]/10 bg-white p-5 sm:p-8">
        <div className="mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            02 — Preview
          </p>

          <h2 className="mt-2 text-xl font-black text-[#0A0A0A]">
            Section Preview
          </h2>
        </div>

        <div className="flex items-center gap-4 border border-[#0A0A0A]/10 bg-[#F7F5F0] p-4 sm:p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-white">
            <Folder className="h-5 w-5 text-[#F22B2B]" />
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-lg font-bold text-[#0A0A0A]">
              {name || "Category Name"}
            </h3>

            <p className="mt-1 truncate text-xs text-[#888]">
              /category/{slug || "category-slug"}
            </p>

            <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#F22B2B]">
              {selectedParent
                ? `Subcategory of ${selectedParent.name}`
                : "Main Category"}
            </p>
          </div>
        </div>
      </section>

      {/* ACTIONS */}

      <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
        <Link
          href="/admin/categories"
          className="inline-flex h-12 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-6 text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Categories
        </Link>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex h-12 items-center justify-center gap-2 bg-[#F22B2B] px-7 text-xs font-bold text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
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
