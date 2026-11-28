
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Folder,
  Layers3,
  ChevronDown,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ParentCategory = {
  id: string;
  name: string;
  slug: string;
};

type CategoryType = "main" | "subcategory";

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const inputClass =
  "h-12 w-full min-w-0 border border-[#DCD8CF] bg-[#F8F7F3] px-4 text-sm font-medium text-[#171717] outline-none transition focus:border-[#D52B2B] focus:bg-white disabled:opacity-50";

const labelClass =
  "mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-[#555]";

export default function NewCategoryPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [type, setType] = useState<CategoryType>("main");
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
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchCategories() {
      const { data, error: fetchError } = await supabase
        .from("categories")
        .select("id, name, slug, parent_id")
        .is("parent_id", null)
        .order("name", { ascending: true });

      if (!active) return;

      if (fetchError) {
        console.error("Main category fetch error:", fetchError);
        setError(`Could not load categories: ${fetchError.message}`);
      } else {
        setParentCategories(
          (data ?? []).map((item) => ({
            id: item.id,
            name: item.name,
            slug: item.slug,
          }))
        );
      }

      setLoadingCategories(false);
    }

    void fetchCategories();

    return () => {
      active = false;
    };
  }, [supabase]);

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

  function handleTypeChange(nextType: CategoryType) {
    setType(nextType);
    setError("");
    setSuccess("");
    setName("");
    setSlug("");
    setSlugEdited(false);
    setParentId("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanName = name.trim();
    const cleanSlug = createSlug(slug);

    if (!cleanName) {
      setError("Please enter a name.");
      return;
    }

    if (!cleanSlug) {
      setError("Please enter a valid slug.");
      return;
    }

    if (type === "subcategory" && !parentId) {
      setError("Please select a main category.");
      return;
    }

    if (
      type === "subcategory" &&
      !parentCategories.some((category) => category.id === parentId)
    ) {
      setError("Please select a valid main category.");
      return;
    }

    setLoading(true);

    try {
      if (type === "main") {
        const { error: insertError } = await supabase
          .from("categories")
          .insert({
            name: cleanName,
            slug: cleanSlug,
          });

        if (insertError) throw insertError;
      } else {
        const { error: insertError } = await supabase
          .from("subcategories")
          .insert({
            category_id: parentId,
            name: cleanName,
            slug: cleanSlug,
          });

        if (insertError) throw insertError;
      }

      setSuccess(
        type === "main"
          ? "Main category created successfully."
          : "Subcategory created successfully."
      );

      router.refresh();

      setName("");
      setSlug("");
      setSlugEdited(false);
      setParentId("");

      window.setTimeout(() => {
        router.push("/admin/categories");
      }, 900);
    } catch (submitError: unknown) {
      console.error("Category creation error:", submitError);

      const errorObject = submitError as {
        message?: string;
        code?: string;
      };

      if (errorObject.code === "23505") {
        setError(
          "A category or subcategory with this name or slug already exists."
        );
      } else {
        setError(
          errorObject.message || "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  const selectedParent = parentCategories.find(
    (category) => category.id === parentId
  );

  return (
    <main className="min-h-screen bg-[#F5F3EE] px-3 py-5 text-[#111] sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-3xl">

        <Link
          href="/admin/categories"
          className="mb-6 inline-flex min-h-10 items-center gap-2 text-[10px] font-black uppercase tracking-[0.13em] text-[#666] transition hover:text-[#D52B2B]"
        >
          <ArrowLeft size={15} />
          Back to Categories
        </Link>

        <header className="border-b-2 border-[#111] pb-6 sm:pb-8">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
            The Next Angle / Administration
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-5xl">
            Create Category<span className="text-[#D52B2B]">.</span>
          </h1>

          <p className="mt-3 max-w-xl text-xs leading-6 text-[#666] sm:text-sm">
            Organize your newsroom with main categories and their
            corresponding subcategories.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="mt-6 border border-[#E2DED5] bg-white p-4 sm:mt-8 sm:p-8"
        >
          <div>
            <label className={labelClass}>Select category type</label>

            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => handleTypeChange("main")}
                aria-pressed={type === "main"}
                className={`flex min-h-[88px] items-center gap-3 border p-3 text-left transition sm:min-h-[100px] sm:p-4 ${
                  type === "main"
                    ? "border-[#D52B2B] bg-[#D52B2B]/5"
                    : "border-[#E5E1D8] bg-[#F8F7F3] hover:border-black/30"
                }`}
              >
                <Folder
                  size={21}
                  className={
                    type === "main" ? "text-[#D52B2B]" : "text-[#777]"
                  }
                />

                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-black sm:text-sm">
                    Main Category
                  </span>
                  <span className="mt-1 block text-[10px] leading-4 text-[#888]">
                    Create a new section
                  </span>
                </span>

                {type === "main" && (
                  <Check size={16} className="shrink-0 text-[#D52B2B]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange("subcategory")}
                aria-pressed={type === "subcategory"}
                className={`flex min-h-[88px] items-center gap-3 border p-3 text-left transition sm:min-h-[100px] sm:p-4 ${
                  type === "subcategory"
                    ? "border-[#D52B2B] bg-[#D52B2B]/5"
                    : "border-[#E5E1D8] bg-[#F8F7F3] hover:border-black/30"
                }`}
              >
                <Layers3
                  size={21}
                  className={
                    type === "subcategory"
                      ? "text-[#D52B2B]"
                      : "text-[#777]"
                  }
                />

                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-black sm:text-sm">
                    Subcategory
                  </span>
                  <span className="mt-1 block text-[10px] leading-4 text-[#888]">
                    Add under a section
                  </span>
                </span>

                {type === "subcategory" && (
                  <Check size={16} className="shrink-0 text-[#D52B2B]" />
                )}
              </button>
            </div>
          </div>

          {(error || success) && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-5 border-l-4 px-4 py-3 ${
                error
                  ? "border-[#D52B2B] bg-[#D52B2B]/5 text-[#A51E1E]"
                  : "border-[#26834A] bg-[#26834A]/5 text-[#21683D]"
              }`}
            >
              <p className="text-xs font-semibold leading-5">
                {error || success}
              </p>
            </div>
          )}

          <div className="mt-7 space-y-6">

            {type === "subcategory" && (
              <div>
                <label htmlFor="parent-category" className={labelClass}>
                  Parent Main Category *
                </label>

                <div className="relative">
                  <select
                    id="parent-category"
                    value={parentId}
                    onChange={(event) => setParentId(event.target.value)}
                    disabled={loadingCategories || loading}
                    required
                    className={`${inputClass} appearance-none pr-11`}
                  >
                    <option value="">
                      {loadingCategories
                        ? "Loading categories..."
                        : "Select a main category"}
                    </option>

                    {parentCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#777]"
                  />
                </div>

                {!loadingCategories && parentCategories.length === 0 && (
                  <p className="mt-2 text-xs text-[#B91C1C]">
                    Create a main category before adding a subcategory.
                  </p>
                )}

                {selectedParent && (
                  <div className="mt-3 flex items-center gap-2 border border-[#D52B2B]/15 bg-[#D52B2B]/5 px-3 py-3">
                    <Folder size={16} className="shrink-0 text-[#D52B2B]" />
                    <p className="text-xs text-[#555]">
                      Subcategory will be created under{" "}
                      <strong className="text-[#111]">
                        {selectedParent.name}
                      </strong>
                    </p>
                  </div>
                )}
              </div>
            )}

            <div>
              <label htmlFor="category-name" className={labelClass}>
                {type === "main" ? "Main Category Name *" : "Subcategory Name *"}
              </label>

              <input
                id="category-name"
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                placeholder={
                  type === "main"
                    ? "e.g. Technology"
                    : "e.g. Artificial Intelligence"
                }
                required
                maxLength={100}
                disabled={loading}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="category-slug" className={labelClass}>
                URL Slug *
              </label>

              <div className="flex min-w-0 border border-[#DCD8CF] bg-[#F8F7F3] focus-within:border-[#D52B2B]">
                <span className="flex shrink-0 items-center border-r border-[#DCD8CF] px-2.5 text-[10px] text-[#999] sm:px-4 sm:text-xs">
                  /{type === "main" ? "category" : "subcategory"}/
                </span>

                <input
                  id="category-slug"
                  value={slug}
                  onChange={(event) => handleSlugChange(event.target.value)}
                  placeholder="technology"
                  required
                  maxLength={150}
                  disabled={loading}
                  className="h-12 min-w-0 flex-1 bg-transparent px-3 text-xs font-semibold outline-none sm:text-sm"
                />
              </div>

              <p className="mt-2 text-[10px] leading-5 text-[#888]">
                Automatically generated from the name. You can edit it.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#EAE7E0] pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/admin/categories"
              className="flex h-12 items-center justify-center border border-[#DCD8CF] px-6 text-xs font-bold transition hover:border-black"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                loading ||
                (type === "subcategory" &&
                  (loadingCategories || parentCategories.length === 0))
              }
              className="flex h-12 items-center justify-center gap-2 bg-[#D52B2B] px-7 text-xs font-black text-white transition hover:bg-[#111] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Plus size={16} />
              )}

              {loading
                ? "Creating..."
                : type === "main"
                  ? "Create Main Category"
                  : "Create Subcategory"}
            </button>
          </div>
        </form>

        <div className="mt-4 border border-[#E2DED5] bg-white p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Layers3 size={17} className="mt-0.5 shrink-0 text-[#D52B2B]" />

            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.15em]">
                Category Structure
              </p>

              <p className="mt-1 text-xs leading-5 text-[#777]">
                Main categories and subcategories are stored in separate
                database tables. Subcategories belong to one main category
                and cannot contain further nested levels.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
