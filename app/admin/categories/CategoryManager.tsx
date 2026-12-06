"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Layers3,
  Trash2,
  Pencil,
  Save,
  X,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  slug: string;
  articleCount: number;
  subcategoryCount: number;
};

type Subcategory = {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  parentName: string;
  articleCount: number;
  hasValidParent: boolean;
};

type Props = {
  initialCategories: Category[];
  initialSubcategories: Subcategory[];
  uniqueArticleCount: number;
};

export default function CategoryManager({
  initialCategories,
  initialSubcategories,
  uniqueArticleCount,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [categories, setCategories] = useState(initialCategories);
  const [subcategories, setSubcategories] = useState(initialSubcategories);

  const [categorySearch, setCategorySearch] = useState("");
  const [subcategorySearch, setSubcategorySearch] = useState("");

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<"categories" | "subcategories">(
    "categories"
  );
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [editingItem, setEditingItem] = useState<
    | { type: "category"; id: string }
    | { type: "subcategory"; id: string }
    | null
  >(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editParentId, setEditParentId] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategorySlug, setNewCategorySlug] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const filteredCategories = useMemo(() => {
    const query = categorySearch.trim().toLowerCase();

    return categories.filter((category) => {
      if (!query) return true;

      const ownMatch =
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query);

      const childMatch = subcategories.some(
        (sub) =>
          sub.category_id === category.id &&
          (sub.name.toLowerCase().includes(query) ||
            sub.slug.toLowerCase().includes(query))
      );

      return ownMatch || childMatch;
    });
  }, [categories, subcategories, categorySearch]);

  const filteredSubcategories = useMemo(() => {
    const query = subcategorySearch.trim().toLowerCase();

    if (!query) return subcategories;

    return subcategories.filter(
      (sub) =>
        sub.name.toLowerCase().includes(query) ||
        sub.slug.toLowerCase().includes(query) ||
        sub.parentName.toLowerCase().includes(query)
    );
  }, [subcategories, subcategorySearch]);

  const allCategoryIds = filteredCategories.map((item) => item.id);
  const allSubcategoryIds = filteredSubcategories.map((item) => item.id);

  const allCategoriesSelected =
    allCategoryIds.length > 0 &&
    allCategoryIds.every((id) => selectedCategories.includes(id));

  const allSubcategoriesSelected =
    allSubcategoryIds.length > 0 &&
    allSubcategoryIds.every((id) => selectedSubcategories.includes(id));

  const selectedCategoryCount = selectedCategories.length;
  const selectedSubcategoryCount = selectedSubcategories.length;
  const totalSelected =
    selectedCategoryCount + selectedSubcategoryCount;

  function toggleCategory(id: string) {
    setSelectedCategories((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleSubcategory(id: string) {
    setSelectedSubcategories((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAllCategories() {
    setSelectedCategories((current) =>
      allCategoriesSelected
        ? current.filter((id) => !allCategoryIds.includes(id))
        : [...new Set([...current, ...allCategoryIds])]
    );
  }

  function toggleAllSubcategories() {
    setSelectedSubcategories((current) =>
      allSubcategoriesSelected
        ? current.filter((id) => !allSubcategoryIds.includes(id))
        : [...new Set([...current, ...allSubcategoryIds])]
    );
  }

  function toggleExpanded(id: string) {
    setExpandedCategories((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function clearSelection() {
    setSelectedCategories([]);
    setSelectedSubcategories([]);
  }

  function openEditCategory(category: Category) {
    setEditingItem({ type: "category", id: category.id });
    setEditName(category.name);
    setEditSlug(category.slug);
    setEditParentId("");
    setErrorMessage("");
    setMessage("");
  }

  function openEditSubcategory(sub: Subcategory) {
    setEditingItem({ type: "subcategory", id: sub.id });
    setEditName(sub.name);
    setEditSlug(sub.slug);
    setEditParentId(sub.category_id);
    setErrorMessage("");
    setMessage("");
  }

  function closeEditor() {
    if (savingEdit) return;
    setEditingItem(null);
    setEditName("");
    setEditSlug("");
    setEditParentId("");
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingItem || savingEdit) return;

    const name = editName.trim();
    const slug = editSlug.trim().toLowerCase();
    if (!name || !slug) {
      setErrorMessage("Name and slug are required.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setErrorMessage("Slug must contain lowercase letters, numbers and hyphens only.");
      return;
    }
    if (editingItem.type === "subcategory" && !editParentId) {
      setErrorMessage("Please select a parent category.");
      return;
    }

    setSavingEdit(true);
    setErrorMessage("");
    setMessage("");
    try {
      if (editingItem.type === "category") {
        const { error } = await supabase
          .from("categories")
          .update({ name, slug })
          .eq("id", editingItem.id);
        if (error) throw error;

        setCategories((current) =>
          current.map((item) =>
            item.id === editingItem.id ? { ...item, name, slug } : item
          )
        );
        setSubcategories((current) =>
          current.map((item) =>
            item.category_id === editingItem.id
              ? { ...item, parentName: name }
              : item
          )
        );
      } else {
        const parent = categories.find((item) => item.id === editParentId);
        if (!parent) throw new Error("Selected parent category was not found.");

        const { error } = await supabase
          .from("subcategories")
          .update({ name, slug, category_id: editParentId })
          .eq("id", editingItem.id);
        if (error) throw error;

        setSubcategories((current) =>
          current.map((item) =>
            item.id === editingItem.id
              ? { ...item, name, slug, category_id: editParentId, parentName: parent.name }
              : item
          )
        );
      }

      setMessage(
        editingItem.type === "category"
          ? "Category updated successfully."
          : "Subcategory updated successfully."
      );
      setEditingItem(null);
      router.refresh();
    } catch (error) {
      console.error("[Category Manager] Update failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update this item."
      );
    } finally {
      setSavingEdit(false);
    }
  }

  function slugify(value: string) {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creatingCategory) return;

    const name = newCategoryName.trim();
    const slug = newCategorySlug.trim().toLowerCase();

    if (!name || !slug) {
      setErrorMessage("Category name and slug are required.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setErrorMessage("Slug must contain lowercase letters, numbers and hyphens only.");
      return;
    }

    setCreatingCategory(true);
    setErrorMessage("");
    setMessage("");

    try {
      const { data, error } = await supabase
        .from("categories")
        .insert({ name, slug, parent_id: null })
        .select("id, name, slug")
        .single();

      if (error) throw error;

      setCategories((current) => [
        ...current,
        {
          id: data.id,
          name: data.name,
          slug: data.slug,
          articleCount: 0,
          subcategoryCount: 0,
        },
      ]);
      setNewCategoryName("");
      setNewCategorySlug("");
      setShowCreateCategory(false);
      setMessage("Category created successfully.");
      router.refresh();
    } catch (error) {
      console.error("[Category Manager] Create category failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create category."
      );
    } finally {
      setCreatingCategory(false);
    }
  }

  async function deleteSelected() {
    if (totalSelected === 0 || deleting) return;

    const selectedCategoryNames = categories
      .filter((item) => selectedCategories.includes(item.id))
      .map((item) => item.name);

    const selectedSubcategoryNames = subcategories
      .filter((item) => selectedSubcategories.includes(item.id))
      .map((item) => item.name);

    const childIdsOfSelectedCategories = subcategories
      .filter((item) => selectedCategories.includes(item.category_id))
      .map((item) => item.id);

    const allSubcategoryIdsToDelete = [
      ...new Set([
        ...selectedSubcategories,
        ...childIdsOfSelectedCategories,
      ]),
    ];

    const categoryNamesText = selectedCategoryNames.length
      ? "\nMain categories: " + selectedCategoryNames.join(", ")
      : "";

    const subcategoryNamesText = selectedSubcategoryNames.length
      ? "\nSubcategories: " + selectedSubcategoryNames.join(", ")
      : "";

    const confirmation =
      "Delete " +
      selectedCategoryCount +
      " main category/categories and " +
      allSubcategoryIdsToDelete.length +
      " subcategory/subcategories?" +
      categoryNamesText +
      subcategoryNamesText +
      "\n\nRelated article-category assignments will be removed. Articles will not be deleted. Primary category assignments will be cleared where necessary.";

    if (!window.confirm(confirmation)) return;

    setDeleting(true);
    setErrorMessage("");
    setMessage("");

    try {
      // Remove subcategory links first.
      if (allSubcategoryIdsToDelete.length > 0) {
        const { error } = await supabase
          .from("article_subcategories")
          .delete()
          .in("subcategory_id", allSubcategoryIdsToDelete);

        if (error) throw error;
      }

      // Remove additional category assignments.
      if (selectedCategories.length > 0) {
        const { error } = await supabase
          .from("article_categories")
          .delete()
          .in("category_id", selectedCategories);

        if (error) throw error;

        // Preserve articles but clear their primary category.
        const { error: articleUpdateError } = await supabase
          .from("articles")
          .update({ category_id: null })
          .in("category_id", selectedCategories);

        if (articleUpdateError) throw articleUpdateError;
      }

      // Delete selected subcategories and children of selected categories.
      if (allSubcategoryIdsToDelete.length > 0) {
        const { error } = await supabase
          .from("subcategories")
          .delete()
          .in("id", allSubcategoryIdsToDelete);

        if (error) throw error;
      }

      // Delete main categories last.
      if (selectedCategories.length > 0) {
        const { error } = await supabase
          .from("categories")
          .delete()
          .in("id", selectedCategories);

        if (error) throw error;
      }

      setCategories((current) =>
        current.filter((item) => !selectedCategories.includes(item.id))
      );

      setSubcategories((current) =>
        current.filter(
          (item) => !allSubcategoryIdsToDelete.includes(item.id)
        )
      );

      setMessage(
        "Selected categories and subcategories deleted successfully."
      );
      clearSelection();
      router.refresh();
    } catch (error) {
      console.error("[Category Manager] Delete failed:", error);

      const message =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";

      setErrorMessage(
        "Delete failed: " +
          message +
          " If some records were already removed, refresh the page and check again."
      );
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  const categoryCount = categories.length;
  const subcategoryCount = subcategories.length;

  return (
    <main className="mx-auto w-full max-w-[1340px] px-3 py-5 sm:px-5 lg:px-7">
      {/* Compact two-row header */}
      <div className="mb-4 border-b border-slate-200 pb-3">
        {/* Row 1: title and statistics */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-black">
            Categories
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="text-slate-600">
              <strong className="font-semibold text-slate-900">{categoryCount}</strong>{" "}
              Categories
            </span>
            <span className="text-slate-600">
              <strong className="font-semibold text-slate-900">{subcategoryCount}</strong>{" "}
              Subcategories
            </span>
            <span className="text-slate-600">
              <strong className="font-semibold text-slate-900">{uniqueArticleCount}</strong>{" "}
              Articles
            </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setMessage("");
                setShowCreateCategory(true);
              }}
              className="bg-black px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              + Create category
            </button>
          </div>
        </div>

        {/* Row 2: tabs */}
        <div className="mt-3 flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={
              "border-b-2 px-3 py-2 text-sm font-medium transition " +
              (activeTab === "categories"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800")
            }
          >
            Main categories
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("subcategories")}
            className={
              "border-b-2 px-3 py-2 text-sm font-medium transition " +
              (activeTab === "subcategories"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800")
            }
          >
            Subcategories
          </button>
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <div className="mb-4 flex items-center justify-between border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 flex items-start justify-between gap-3 border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Search and bulk actions */}
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={
              activeTab === "categories"
                ? categorySearch
                : subcategorySearch
            }
            onChange={(event) =>
              activeTab === "categories"
                ? setCategorySearch(event.target.value)
                : setSubcategorySearch(event.target.value)
            }
            placeholder={
              activeTab === "categories"
                ? "Search categories or subcategories..."
                : "Search subcategories or parent category..."
            }
            className="h-10 w-full border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          />
        </div>

        {totalSelected > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-slate-600">
              {totalSelected} selected
            </span>

            <button
              type="button"
              onClick={clearSelection}
              disabled={deleting}
              className="rounded-none border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={deleteSelected}
              disabled={deleting}
              className="inline-flex items-center gap-2 bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Trash2 size={15} />
              )}
              {deleting ? "Deleting..." : "Delete selected"}
            </button>
          </div>
        )}
      </div>

      {/* Main categories */}
      {activeTab === "categories" && (
        <section className="overflow-hidden border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3 py-3 sm:px-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={allCategoriesSelected}
                onChange={toggleAllCategories}
                className="category-checkbox h-4 w-4 shrink-0"
              />
              Select all
            </label>
            <span className="text-xs text-slate-500">
              {filteredCategories.length} results
            </span>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-slate-500">
              No categories found.
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-3 p-3 md:grid-cols-2">
              {filteredCategories.map((category) => {
                const children = subcategories.filter(
                  (item) => item.category_id === category.id
                );

                const expanded =
                  expandedCategories.includes(category.id) ||
                  Boolean(categorySearch.trim());

                return (
                  <div
                    key={category.id}
                    className="min-w-0 self-start border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.10)]"
                  >
                    <div className="flex min-h-[58px] items-center gap-2 px-3 py-3 transition hover:bg-slate-50/70 sm:px-4">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category.id)}
                        onChange={() => toggleCategory(category.id)}
                        aria-label={"Select " + category.name}
                        className="category-checkbox h-4 w-4 shrink-0"
                      />

                      <button
                        type="button"
                        onClick={() => toggleExpanded(category.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        {expanded ? (
                          <ChevronDown
                            size={16}
                            className="shrink-0 text-slate-400"
                          />
                        ) : (
                          <ChevronRight
                            size={16}
                            className="shrink-0 text-slate-400"
                          />
                        )}

                        {expanded ? (
                          <FolderOpen
                            size={18}
                            className="shrink-0 text-indigo-500"
                          />
                        ) : (
                          <Folder
                            size={18}
                            className="shrink-0 text-indigo-500"
                          />
                        )}

                        <span className="truncate text-sm font-medium text-slate-800">
                          {category.name}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
                        <span className="hidden sm:inline">{category.articleCount} articles</span>
                        <span className="bg-slate-100 px-2 py-1">{children.length} sub</span>
                        <button
                          type="button"
                          onClick={() => openEditCategory(category)}
                          aria-label={`Edit ${category.name}`}
                          title="Edit category"
                          className="border border-slate-200 p-1.5 text-slate-500 hover:border-slate-400 hover:bg-white hover:text-slate-900"
                        >
                          <Pencil size={14} />
                        </button>
                      </div>
                    </div>

                    {expanded && children.length > 0 && (
                      <div className="border-t border-slate-100 bg-slate-50/60 py-1 pl-9 pr-3 sm:pl-10 sm:pr-4">
                        {children.map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center gap-2 px-2 py-2 hover:bg-white"
                          >
                            <input
                              type="checkbox"
                              checked={selectedSubcategories.includes(sub.id)}
                              onChange={() => toggleSubcategory(sub.id)}
                              className="category-checkbox h-3.5 w-3.5 shrink-0"
                            />
                            <Layers3
                              size={14}
                              className="shrink-0 text-slate-400"
                            />
                            <span className="min-w-0 flex-1 truncate text-sm text-slate-600">
                              {sub.name}
                            </span>
                            <span className="shrink-0 text-xs text-slate-400">{sub.articleCount} articles</span>
                            <button
                              type="button"
                              onClick={() => openEditSubcategory(sub)}
                              aria-label={`Edit ${sub.name}`}
                              title="Edit subcategory"
                              className="border border-slate-200 p-1.5 text-slate-500 hover:border-slate-400 hover:bg-white hover:text-slate-900"
                            >
                              <Pencil size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {expanded && children.length === 0 && (
                      <div className="border-t border-slate-100 bg-slate-50/60 py-3 pl-14 text-xs text-slate-400">
                        No subcategories
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Subcategories */}
      {activeTab === "subcategories" && (
        <section className="overflow-hidden border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3 py-3 sm:px-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={allSubcategoriesSelected}
                onChange={toggleAllSubcategories}
                className="category-checkbox h-4 w-4 shrink-0"
              />
              Select all
            </label>
            <span className="text-xs text-slate-500">
              {filteredSubcategories.length} results
            </span>
          </div>

          {filteredSubcategories.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-slate-500">
              No subcategories found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
              {filteredSubcategories.map((sub) => (
                <div
                  key={sub.id}
                  className="flex min-w-0 items-center gap-3 border border-slate-200 bg-white px-3 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.10)] hover:bg-slate-50/70"
                >
                  <input
                    type="checkbox"
                    checked={selectedSubcategories.includes(sub.id)}
                    onChange={() => toggleSubcategory(sub.id)}
                    className="category-checkbox h-4 w-4 shrink-0"
                  />

                  <Layers3
                    size={17}
                    className="shrink-0 text-slate-400"
                  />

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-800">
                      {sub.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-400">
                      {sub.parentName}
                    </span>
                  </span>

                  <span className="shrink-0 text-xs text-slate-500">{sub.articleCount} articles</span>
                  <button
                    type="button"
                    onClick={() => openEditSubcategory(sub)}
                    aria-label={`Edit ${sub.name}`}
                    title="Edit subcategory"
                    className="border border-slate-200 p-1.5 text-slate-500 hover:border-slate-400 hover:bg-white hover:text-slate-900"
                  >
                    <Pencil size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {showCreateCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={createCategory}
            className="w-full max-w-md border border-slate-300 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.18)]"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">Create category</h2>
              <button
                type="button"
                onClick={() => !creatingCategory && setShowCreateCategory(false)}
                disabled={creatingCategory}
                aria-label="Close create category form"
                className="p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <label className="mb-3 block text-sm font-medium text-slate-700">
              Name
              <input
                autoFocus
                value={newCategoryName}
                onChange={(event) => {
                  const value = event.target.value;
                  setNewCategoryName(value);
                  setNewCategorySlug(slugify(value));
                }}
                maxLength={100}
                required
                className="mt-1 block h-10 w-full border border-slate-300 px-3 text-sm outline-none focus:border-slate-700"
              />
            </label>

            <label className="mb-4 block text-sm font-medium text-slate-700">
              Slug
              <input
                value={newCategorySlug}
                onChange={(event) => setNewCategorySlug(event.target.value)}
                maxLength={120}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                title="Use lowercase letters, numbers and hyphens only."
                className="mt-1 block h-10 w-full border border-slate-300 px-3 text-sm outline-none focus:border-slate-700"
              />
            </label>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowCreateCategory(false)}
                disabled={creatingCategory}
                className="border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingCategory}
                className="inline-flex items-center gap-2 bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {creatingCategory ? <Loader2 size={15} className="animate-spin" /> : null}
                {creatingCategory ? "Creating..." : "Create category"}
              </button>
            </div>
          </form>
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={saveEdit}
            className="w-full max-w-md border border-slate-300 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.18)]"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                Edit {editingItem.type === "category" ? "category" : "subcategory"}
              </h2>
              <button type="button" onClick={closeEditor} disabled={savingEdit} aria-label="Close editor" className="p-1 text-slate-500 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            {errorMessage && (
              <div className="mb-3 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            <label className="mb-3 block text-sm font-medium text-slate-700">
              Name
              <input
                autoFocus
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                maxLength={100}
                required
                className="mt-1 block h-10 w-full border border-slate-300 px-3 text-sm outline-none focus:border-slate-700"
              />
            </label>

            <label className="mb-3 block text-sm font-medium text-slate-700">
              Slug
              <input
                value={editSlug}
                onChange={(event) => setEditSlug(event.target.value)}
                maxLength={120}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                title="Use lowercase letters, numbers and hyphens only."
                className="mt-1 block h-10 w-full border border-slate-300 px-3 text-sm outline-none focus:border-slate-700"
              />
            </label>

            {editingItem.type === "subcategory" && (
              <label className="mb-4 block text-sm font-medium text-slate-700">
                Parent category
                <select
                  value={editParentId}
                  onChange={(event) => setEditParentId(event.target.value)}
                  required
                  className="mt-1 block h-10 w-full border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-700"
                >
                  <option value="">Select parent category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </label>
            )}

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button type="button" onClick={closeEditor} disabled={savingEdit} className="border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="inline-flex items-center gap-2 bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60">
                {savingEdit ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      <p className="mt-3 text-xs text-slate-400">
        Select multiple items to delete them together. Deleting a main category
        also deletes its subcategories, but does not delete articles.
      </p>
      <style jsx>{`
        .category-checkbox {
          -webkit-appearance: none;
          appearance: none;
          display: inline-grid;
          place-content: center;
          flex: none;
          border: 1px solid #94a3b8;
          border-radius: 0;
          background: #fff;
          cursor: pointer;
        }

        .category-checkbox:checked {
          border-color: #0f172a;
          background: #0f172a;
        }

        .category-checkbox:checked::before {
          content: "";
          width: 8px;
          height: 4px;
          border-left: 2px solid #fff;
          border-bottom: 2px solid #fff;
          transform: rotate(-45deg);
          margin-top: -2px;
        }

        .category-checkbox:focus-visible {
          outline: 2px solid #94a3b8;
          outline-offset: 2px;
        }
      `}</style>
    </main>
  );
}
