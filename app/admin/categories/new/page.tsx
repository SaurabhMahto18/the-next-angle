
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Folder,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type ParentCategory = {
  id: string;
  name: string;
  slug: string;
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function NewCategoryPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  const [parentId, setParentId] = useState("");
  const [parentCategories, setParentCategories] = useState<
    ParentCategory[]
  >([]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* --------------------------------
     FETCH PARENT CATEGORIES
  --------------------------------- */

  useEffect(() => {
    let active = true;

    async function fetchParentCategories() {
      const supabase = createClient();

      const { data, error: fetchError } = await supabase
        .from("categories")
        .select("id, name, slug, parent_id")
        .is("parent_id", null)
        .order("name", { ascending: true });

      if (!active) return;

      if (fetchError) {
        console.error("Parent categories fetch error:", {
          message: fetchError.message,
          code: fetchError.code,
          details: fetchError.details,
          hint: fetchError.hint,
        });

        setError(
          `Could not load parent categories: ${fetchError.message}`
        );

        setLoadingCategories(false);
        return;
      }

      setParentCategories(data ?? []);
      setLoadingCategories(false);
    }

    fetchParentCategories();

    return () => {
      active = false;
    };
  }, []);

  /* --------------------------------
     NAME / SLUG HANDLERS
  --------------------------------- */

  function handleNameChange(value: string) {
    setName(value);

    if (!slugEdited) {
      setSlug(createSlug(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlug(createSlug(value));
    setSlugEdited(true);
  }

  /* --------------------------------
     CREATE CATEGORY
  --------------------------------- */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const cleanName = name.trim();
    const cleanSlug = createSlug(slug);

    if (!cleanName) {
      setError("Category name is required.");
      return;
    }

    if (!cleanSlug) {
      setError("A valid category slug is required.");
      return;
    }

    if (
      parentId &&
      !parentCategories.some((category) => category.id === parentId)
    ) {
      setError("Please select a valid parent category.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: insertError } = await supabase
        .from("categories")
        .insert({
          name: cleanName,
          slug: cleanSlug,
          parent_id: parentId || null,
        });

      if (insertError) {
        console.error("Category creation error:", {
          message: insertError.message,
          code: insertError.code,
          details: insertError.details,
          hint: insertError.hint,
        });

        if (insertError.code === "23505") {
          setError(
            "This category name or slug already exists."
          );
        } else if (insertError.code === "42703") {
          setError(
            "The parent_id column is missing. Run the category hierarchy database migration first."
          );
        } else {
          setError(insertError.message);
        }

        return;
      }

      router.push("/admin/categories");
      router.refresh();
    } catch (submitError) {
      console.error("Unexpected category creation error:", submitError);

      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while creating the category."
      );
    } finally {
      setLoading(false);
    }
  }

  const selectedParent = parentCategories.find(
    (category) => category.id === parentId
  );

  return (
    <main className="min-h-screen bg-[#F7F5F0] px-4 py-7 text-[#0A0A0A] sm:px-8 sm:py-8 lg:px-10">
      <div className="mx-auto w-full max-w-3xl">

        {/* BACK LINK */}

        <Link
          href="/admin/categories"
          className="mb-7 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#777] transition-colors hover:text-[#F22B2B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Categories
        </Link>

        {/* PAGE HEADER */}

        <div className="border-b-2 border-[#0A0A0A] pb-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
            Organization / Structure
          </p>

          <h1 className="mt-2 text-4xl font-black tracking-[-0.04em] sm:text-5xl">
            New Category<span className="text-[#F22B2B]">.</span>
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#555]">
            Create a new editorial section or add a subcategory
            under an existing section.
          </p>
        </div>

        {/* CATEGORY FORM */}

        <form
          onSubmit={handleSubmit}
          className="mt-8 border border-[#0A0A0A]/10 bg-white p-5 sm:p-8"
        >
          {error && (
            <div className="mb-6 border-l-4 border-[#F22B2B] bg-[#F22B2B]/5 px-4 py-3">
              <p className="text-xs font-semibold leading-5 text-[#B51E1E]">
                {error}
              </p>
            </div>
          )}

          <div className="space-y-7">

            {/* CATEGORY NAME */}

            <div>
              <label
                htmlFor="category-name"
                className="mb-2 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#444]"
              >
                Category Name *
              </label>

              <input
                id="category-name"
                value={name}
                onChange={(event) =>
                  handleNameChange(event.target.value)
                }
                placeholder="e.g. AI & Technology"
                required
                maxLength={100}
                className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm font-semibold outline-none transition focus:border-[#F22B2B] focus:bg-white"
              />
            </div>

            {/* PARENT CATEGORY */}

            <div>
              <label
                htmlFor="parent-category"
                className="mb-2 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#444]"
              >
                Parent Category
              </label>

              <div className="relative">
                <select
                  id="parent-category"
                  value={parentId}
                  onChange={(event) =>
                    setParentId(event.target.value)
                  }
                  disabled={loadingCategories}
                  className="h-12 w-full appearance-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 pr-11 text-sm font-semibold outline-none transition focus:border-[#F22B2B] focus:bg-white disabled:opacity-50"
                >
                  <option value="">
                    {loadingCategories
                      ? "Loading categories..."
                      : "None — Create as a main category"}
                  </option>

                  {parentCategories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777]" />
              </div>

              <p className="mt-2 text-[10px] leading-5 text-[#888]">
                Leave empty to create a parent category.
                Select an existing parent to create a subcategory.
              </p>

              {selectedParent && (
                <div className="mt-3 flex items-center gap-2 border border-[#F22B2B]/15 bg-[#F22B2B]/5 px-3 py-3">
                  <Folder className="h-4 w-4 text-[#F22B2B]" />

                  <p className="text-xs text-[#555]">
                    This category will be created under{" "}
                    <span className="font-bold text-[#0A0A0A]">
                      {selectedParent.name}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* SLUG */}

            <div>
              <label
                htmlFor="category-slug"
                className="mb-2 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#444]"
              >
                Category Slug *
              </label>

              <div className="flex border border-[#0A0A0A]/15 bg-[#F7F5F0] focus-within:border-[#F22B2B]">
                <span className="flex shrink-0 items-center border-r border-[#0A0A0A]/10 px-3 text-xs text-[#999]">
                  /category/
                </span>

                <input
                  id="category-slug"
                  value={slug}
                  onChange={(event) =>
                    handleSlugChange(event.target.value)
                  }
                  placeholder="ai-technology"
                  required
                  maxLength={150}
                  className="h-12 min-w-0 flex-1 bg-transparent px-3 text-sm font-medium outline-none"
                />
              </div>

              <p className="mt-2 text-[10px] leading-5 text-[#888]">
                Automatically generated from the category name.
                You can edit it manually.
              </p>
            </div>
          </div>

          {/* FORM FOOTER */}

          <div className="mt-9 flex flex-col-reverse gap-3 border-t border-[#0A0A0A]/10 pt-6 min-[420px]:flex-row min-[420px]:justify-end">

            <Link
              href="/admin/categories"
              className="flex h-11 items-center justify-center border border-[#0A0A0A]/15 px-5 text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading || loadingCategories}
              className="flex h-11 items-center justify-center gap-2 bg-[#F22B2B] px-6 text-xs font-bold text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}

              {loading
                ? "Creating..."
                : parentId
                  ? "Create Subcategory"
                  : "Create Category"}
            </button>
          </div>
        </form>

        {/* STRUCTURE NOTE */}

        <div className="mt-5 border border-[#0A0A0A]/10 bg-white px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <Folder className="mt-0.5 h-4 w-4 shrink-0 text-[#F22B2B]" />

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.15em]">
                Category Structure
              </p>

              <p className="mt-1 text-xs leading-5 text-[#777]">
                The Next Angle supports two levels: parent categories
                and their subcategories. Subcategories cannot contain
                further nested categories.
              </p>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
