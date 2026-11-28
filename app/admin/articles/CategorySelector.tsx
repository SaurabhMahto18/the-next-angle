
"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
};

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  selectedIds: string[];
  primaryId: string;
  onChange: (ids: string[], primaryId: string) => void;
};

export default function CategorySelector({
  categories,
  subcategories,
  selectedIds,
  primaryId,
  onChange,
}: Props) {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [subcategoryOpen, setSubcategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [subcategorySearch, setSubcategorySearch] = useState("");

  const selectedCategories = useMemo(
    () => categories.filter((item) => selectedIds.includes(item.id)),
    [categories, selectedIds]
  );

  const selectedSubcategories = useMemo(
    () => subcategories.filter((item) => selectedIds.includes(item.id)),
    [subcategories, selectedIds]
  );

  const availableSubcategories = useMemo(
    () =>
      subcategories.filter((item) =>
        selectedCategories.some(
          (category) => category.id === item.category_id
        )
      ),
    [subcategories, selectedCategories]
  );

  const filteredCategories = categories.filter((item) =>
    item.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredSubcategories = availableSubcategories.filter((item) =>
    item.name.toLowerCase().includes(subcategorySearch.toLowerCase())
  );

  function updateSelection(ids: string[], nextPrimary: string) {
    const uniqueIds = [...new Set(ids)];

    const mainCategoryIds = categories
      .filter((item) => uniqueIds.includes(item.id))
      .map((item) => item.id);

    const validPrimary = mainCategoryIds.includes(nextPrimary)
      ? nextPrimary
      : mainCategoryIds[0] ?? "";

    onChange(uniqueIds, validPrimary);
  }

  function toggleCategory(id: string) {
    if (selectedIds.includes(id)) {
      const childIds = subcategories
        .filter((item) => item.category_id === id)
        .map((item) => item.id);

      const removeIds = new Set([id, ...childIds]);

      updateSelection(
        selectedIds.filter((item) => !removeIds.has(item)),
        primaryId
      );
      return;
    }

    updateSelection([...selectedIds, id], primaryId || id);
  }

  function toggleSubcategory(id: string) {
    const item = subcategories.find((sub) => sub.id === id);

    if (
      !item ||
      !selectedCategories.some(
        (category) => category.id === item.category_id
      )
    ) {
      return;
    }

    const nextIds = selectedIds.includes(id)
      ? selectedIds.filter((itemId) => itemId !== id)
      : [...selectedIds, id];

    updateSelection(nextIds, primaryId);
  }

  function removeSelection(id: string) {
    const category = categories.find((item) => item.id === id);

    if (category) {
      const childIds = subcategories
        .filter((item) => item.category_id === id)
        .map((item) => item.id);

      const removeIds = new Set([id, ...childIds]);

      updateSelection(
        selectedIds.filter((item) => !removeIds.has(item)),
        primaryId
      );
      return;
    }

    updateSelection(
      selectedIds.filter((item) => item !== id),
      primaryId
    );
  }

  function getName(id: string) {
    return (
      categories.find((item) => item.id === id)?.name ??
      subcategories.find((item) => item.id === id)?.name ??
      id
    );
  }

  return (
    <div className="space-y-3">
      {/* MAIN CATEGORY DROPDOWN */}
      <div className="relative">
        <label className="mb-1.5 block text-xs font-bold text-[#4D4D4D]">
          Main Categories
        </label>

        <button
          type="button"
          onClick={() => {
            setCategoryOpen((value) => !value);
            setSubcategoryOpen(false);
          }}
          aria-expanded={categoryOpen}
          className="flex min-h-11 w-full items-center justify-between gap-3 border border-[#E5E1D8] bg-[#F8F7F3] px-3 text-left text-sm hover:border-[#D52B2B]"
        >
          <span className="truncate text-[#24262B]">
            {selectedCategories.length
              ? selectedCategories.map((item) => item.name).join(", ")
              : "Select main categories"}
          </span>

          <ChevronDown
            size={16}
            className={`shrink-0 transition ${
              categoryOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {categoryOpen && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 border border-[#E5E1D8] bg-white shadow-lg">
            <div className="flex items-center gap-2 border-b border-[#EEEAE2] px-3">
              <Search size={15} className="text-black/40" />
              <input
                value={categorySearch}
                onChange={(event) =>
                  setCategorySearch(event.target.value)
                }
                placeholder="Search categories..."
                className="h-10 w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="max-h-52 overflow-y-auto">
              {filteredCategories.length ? (
                filteredCategories.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center gap-2 border-b border-[#F1EFEA] px-3 py-2.5 text-sm hover:bg-[#FAF9F6]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleCategory(item.id)}
                      className="accent-[#D52B2B]"
                    />
                    <span>{item.name}</span>
                  </label>
                ))
              ) : (
                <p className="px-3 py-4 text-xs text-black/40">
                  No categories found.
                </p>
              )}
            </div>

            <div className="flex justify-between border-t border-[#EEEAE2] px-3 py-2">
              <button
                type="button"
                onClick={() => {
                  onChange([], "");
                  setCategorySearch("");
                }}
                className="text-xs font-semibold text-[#D52B2B]"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={() => setCategoryOpen(false)}
                className="text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SUBCATEGORY DROPDOWN */}
      <div className="relative">
        <label className="mb-1.5 block text-xs font-bold text-[#4D4D4D]">
          Subcategories
        </label>

        <button
          type="button"
          disabled={!selectedCategories.length}
          onClick={() => {
            setSubcategoryOpen((value) => !value);
            setCategoryOpen(false);
          }}
          aria-expanded={subcategoryOpen}
          className="flex min-h-11 w-full items-center justify-between gap-3 border border-[#E5E1D8] bg-[#F8F7F3] px-3 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="truncate text-[#24262B]">
            {!selectedCategories.length
              ? "Select a main category first"
              : selectedSubcategories.length
                ? selectedSubcategories.map((item) => item.name).join(", ")
                : "Select subcategories"}
          </span>

          <ChevronDown
            size={16}
            className={`shrink-0 transition ${
              subcategoryOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {subcategoryOpen && (
          <div className="absolute left-0 right-0 top-full z-40 mt-1 border border-[#E5E1D8] bg-white shadow-lg">
            <div className="flex items-center gap-2 border-b border-[#EEEAE2] px-3">
              <Search size={15} className="text-black/40" />
              <input
                value={subcategorySearch}
                onChange={(event) =>
                  setSubcategorySearch(event.target.value)
                }
                placeholder="Search subcategories..."
                className="h-10 w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="max-h-52 overflow-y-auto">
              {filteredSubcategories.length ? (
                filteredSubcategories.map((item) => {
                  const parent = categories.find(
                    (category) => category.id === item.category_id
                  );

                  return (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center gap-2 border-b border-[#F1EFEA] px-3 py-2.5 text-sm hover:bg-[#FAF9F6]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSubcategory(item.id)}
                        className="accent-[#D52B2B]"
                      />

                      <span className="min-w-0 flex-1">
                        {item.name}
                        <span className="ml-2 text-[10px] text-black/40">
                          {parent?.name}
                        </span>
                      </span>
                    </label>
                  );
                })
              ) : (
                <p className="px-3 py-4 text-xs text-black/40">
                  No subcategories available.
                </p>
              )}
            </div>

            <div className="flex justify-end border-t border-[#EEEAE2] px-3 py-2">
              <button
                type="button"
                onClick={() => setSubcategoryOpen(false)}
                className="text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SELECTED ITEMS */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedIds.map((id) => {
            const isMain = categories.some(
              (category) => category.id === id
            );

            return (
              <span
                key={id}
                className="inline-flex max-w-full items-center gap-1 border border-[#E5E1D8] bg-white px-2 py-1 text-xs"
              >
                {isMain && (
                  <input
                    type="radio"
                    name="primary-category"
                    checked={primaryId === id}
                    onChange={() => updateSelection(selectedIds, id)}
                    aria-label={`Set ${getName(id)} as primary`}
                    className="accent-[#D52B2B]"
                  />
                )}

                <span className="max-w-36 truncate">
                  {getName(id)}
                </span>

                <button
                  type="button"
                  onClick={() => removeSelection(id)}
                  aria-label={`Remove ${getName(id)}`}
                  className="text-black/40 hover:text-[#D52B2B]"
                >
                  <X size={12} />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {selectedCategories.length > 0 && (
        <p className="text-[11px] text-black/45">
          Primary category:{" "}
          <strong className="text-[#24262B]">
            {primaryId ? getName(primaryId) : "Not selected"}
          </strong>
        </p>
      )}
    </div>
  );
}
