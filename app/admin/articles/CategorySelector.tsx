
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

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name)),
    [categories]
  );

  const selectedCategories = sortedCategories.filter((category) =>
    selectedIds.includes(category.id)
  );

  const availableSubcategories = useMemo(
    () =>
      subcategories
        .filter((subcategory) =>
          selectedCategories.some(
            (category) => category.id === subcategory.category_id
          )
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [subcategories, selectedCategories]
  );

  const selectedSubcategories = availableSubcategories.filter((item) =>
    selectedIds.includes(item.id)
  );

  const filteredCategories = sortedCategories.filter((category) =>
    category.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredSubcategories = availableSubcategories.filter((item) =>
    item.name.toLowerCase().includes(subcategorySearch.toLowerCase())
  );

  function updateSelection(ids: string[], nextPrimary: string) {
    const uniqueIds = Array.from(new Set(ids));

    const validMainCategories = sortedCategories
      .filter((category) => uniqueIds.includes(category.id))
      .map((category) => category.id);

    const validPrimary = validMainCategories.includes(nextPrimary)
      ? nextPrimary
      : validMainCategories[0] ?? "";

    onChange(uniqueIds, validPrimary);
  }

  function toggleCategory(id: string) {
    if (selectedIds.includes(id)) {
      const childIds = subcategories
        .filter((item) => item.category_id === id)
        .map((item) => item.id);

      const removeIds = new Set([id, ...childIds]);
      const nextIds = selectedIds.filter((item) => !removeIds.has(item));

      updateSelection(nextIds, primaryId);
    } else {
      updateSelection([...selectedIds, id], primaryId || id);
    }
  }

  function toggleSubcategory(id: string) {
    const subcategory = subcategories.find((item) => item.id === id);

    if (
      !subcategory ||
      !selectedCategories.some(
        (category) => category.id === subcategory.category_id
      )
    ) {
      return;
    }

    if (selectedIds.includes(id)) {
      updateSelection(
        selectedIds.filter((item) => item !== id),
        primaryId
      );
    } else {
      updateSelection([...selectedIds, id], primaryId);
    }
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

  function getItemName(id: string) {
    return (
      categories.find((item) => item.id === id)?.name ??
      subcategories.find((item) => item.id === id)?.name ??
      id
    );
  }

  function DropdownRow({
    name,
    selected,
    onToggle,
  }: {
    name: string;
    selected: boolean;
    onToggle: () => void;
  }) {
    return (
      <div className="flex min-h-12 items-center gap-3 border-b border-[#EEEAE2] px-3 py-2 last:border-0 hover:bg-[#FAF9F6]">
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggle}
            className="h-4 w-4 shrink-0 accent-[#D52B2B]"
          />

          <span className="truncate text-sm font-medium text-[#24262B]">
            {name}
          </span>
        </label>

        {selected && (
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-[#D52B2B]">
            Selected
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* MAIN CATEGORIES */}
      <div className="relative">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label className="text-xs font-bold uppercase tracking-[0.08em] text-[#4D4D4D]">
            Main Categories
          </label>

          <span className="text-[10px] font-bold text-[#D52B2B]">
            {selectedCategories.length} selected
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setCategoryOpen(!categoryOpen);
            setSubcategoryOpen(false);
          }}
          aria-expanded={categoryOpen}
          className="flex min-h-12 w-full items-center justify-between gap-3 border border-[#E5E1D8] bg-[#F8F7F3] px-4 py-3 text-left text-sm hover:border-[#D52B2B] focus:border-[#D52B2B]"
        >
          <span className="min-w-0 truncate text-[#24262B]">
            {selectedCategories.length
              ? selectedCategories.map((item) => item.name).join(", ")
              : "Select main categories"}
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 text-black/50 transition ${
              categoryOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {categoryOpen && (
          <div className="absolute left-0 right-0 top-full z-40 mt-1 border border-[#E5E1D8] bg-white shadow-xl">
            <div className="border-b border-[#EEEAE2] p-3">
              <div className="flex items-center gap-2 border border-[#E5E1D8] px-3">
                <Search size={15} className="shrink-0 text-black/35" />

                <input
                  value={categorySearch}
                  onChange={(event) => setCategorySearch(event.target.value)}
                  placeholder="Search main categories..."
                  className="h-11 w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="max-h-[min(55vh,20rem)] overflow-y-auto">
              {filteredCategories.length ? (
                filteredCategories.map((category) => (
                  <DropdownRow
                    key={category.id}
                    name={category.name}
                    selected={selectedIds.includes(category.id)}
                    onToggle={() => toggleCategory(category.id)}
                  />
                ))
              ) : (
                <p className="px-4 py-6 text-center text-xs text-black/40">
                  No categories found.
                </p>
              )}
            </div>

            <div className="flex justify-between border-t border-[#EEEAE2] px-3 py-3">
              <button
                type="button"
                onClick={() => {
                  onChange([], "");
                  setCategorySearch("");
                }}
                className="text-xs font-bold text-[#D52B2B]"
              >
                Clear selection
              </button>

              <button
                type="button"
                onClick={() => setCategoryOpen(false)}
                className="text-xs font-bold text-[#24262B]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SUBCATEGORIES */}
      <div className="relative">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label className="text-xs font-bold uppercase tracking-[0.08em] text-[#4D4D4D]">
            Subcategories
          </label>

          <span className="text-[10px] font-bold text-[#777]">
            {selectedSubcategories.length} selected
          </span>
        </div>

        <button
          type="button"
          disabled={!selectedCategories.length}
          onClick={() => {
            setSubcategoryOpen(!subcategoryOpen);
            setCategoryOpen(false);
          }}
          aria-expanded={subcategoryOpen}
          className="flex min-h-12 w-full items-center justify-between gap-3 border border-[#E5E1D8] bg-[#F8F7F3] px-4 py-3 text-left text-sm transition hover:border-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="min-w-0 truncate text-[#24262B]">
            {!selectedCategories.length
              ? "Select a main category first"
              : selectedSubcategories.length
                ? selectedSubcategories.map((item) => item.name).join(", ")
                : "Select subcategories"}
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 text-black/50 transition ${
              subcategoryOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {subcategoryOpen && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1 border border-[#E5E1D8] bg-white shadow-xl">
            <div className="border-b border-[#EEEAE2] p-3">
              <div className="flex items-center gap-2 border border-[#E5E1D8] px-3">
                <Search size={15} className="shrink-0 text-black/35" />

                <input
                  value={subcategorySearch}
                  onChange={(event) =>
                    setSubcategorySearch(event.target.value)
                  }
                  placeholder="Search subcategories..."
                  className="h-11 w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="max-h-[min(55vh,20rem)] overflow-y-auto">
              {filteredSubcategories.length ? (
                filteredSubcategories.map((subcategory) => {
                  const parent = categories.find(
                    (item) => item.id === subcategory.category_id
                  );

                  return (
                    <div key={subcategory.id}>
                      <div className="border-b border-[#F2F0EB] bg-[#FAF9F6] px-3 py-1.5">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#999]">
                          {parent?.name ?? "Main category"}
                        </p>
                      </div>

                      <DropdownRow
                        name={subcategory.name}
                        selected={selectedIds.includes(subcategory.id)}
                        onToggle={() => toggleSubcategory(subcategory.id)}
                      />
                    </div>
                  );
                })
              ) : (
                <p className="px-4 py-6 text-center text-xs text-black/40">
                  No subcategories available for the selected categories.
                </p>
              )}
            </div>

            <div className="flex justify-end border-t border-[#EEEAE2] px-3 py-3">
              <button
                type="button"
                onClick={() => setSubcategoryOpen(false)}
                className="text-xs font-bold text-[#24262B]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SELECTED ITEMS */}
      {selectedIds.length > 0 && (
        <div className="border border-[#E7E4DC] bg-[#FAF9F6] p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777]">
              Selected categories
            </p>

            <span className="text-[10px] text-black/40">
              Choose a primary main category
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedIds.map((id) => {
              const category = categories.find((item) => item.id === id);
              const subcategory = subcategories.find(
                (item) => item.id === id
              );

              if (!category && !subcategory) return null;

              const isMainCategory = Boolean(category);

              return (
                <div
                  key={id}
                  className="flex max-w-full items-center gap-2 border border-[#E5E1D8] bg-white px-2.5 py-2"
                >
                  {isMainCategory && (
                    <input
                      type="radio"
                      name="article-primary-category"
                      checked={primaryId === id}
                      onChange={() => updateSelection(selectedIds, id)}
                      aria-label={`Set ${category!.name} as primary category`}
                      className="h-3.5 w-3.5 shrink-0 accent-[#D52B2B]"
                    />
                  )}

                  <span
                    className={`max-w-[180px] truncate text-xs ${
                      isMainCategory
                        ? "font-bold text-[#24262B]"
                        : "font-medium text-[#777]"
                    }`}
                  >
                    {getItemName(id)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeSelection(id)}
                    aria-label={`Remove ${getItemName(id)}`}
                    className="shrink-0 text-black/35 hover:text-[#D52B2B]"
                  >
                    <X size={13} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-3 border-t border-[#E7E4DC] pt-3 text-xs text-black/50">
            Primary category:{" "}
            <strong className="text-[#17181B]">
              {primaryId ? getItemName(primaryId) : "Not selected"}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}
