
"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
};

type Props = {
  categories: Category[];
  selectedIds: string[];
  primaryId: string;
  onChange: (ids: string[], primaryId: string) => void;
};

export default function CategorySelector({
  categories,
  selectedIds,
  primaryId,
  onChange,
}: Props) {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [subcategoryOpen, setSubcategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [subcategorySearch, setSubcategorySearch] = useState("");

  const parents = useMemo(
    () =>
      categories
        .filter((category) => !category.parent_id)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [categories]
  );

  const selectedParents = parents.filter((category) =>
    selectedIds.includes(category.id)
  );

  const availableSubcategories = useMemo(
    () =>
      categories
        .filter(
          (category) =>
            category.parent_id &&
            selectedIds.includes(category.parent_id)
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [categories, selectedIds]
  );

  const filteredParents = parents.filter((category) =>
    category.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredSubcategories = availableSubcategories.filter(
    (category) =>
      category.name.toLowerCase().includes(subcategorySearch.toLowerCase())
  );

  function updateSelection(ids: string[], nextPrimary: string) {
    const uniqueIds = Array.from(new Set(ids));

    const validPrimary = uniqueIds.includes(nextPrimary)
      ? nextPrimary
      : uniqueIds[0] ?? "";

    onChange(uniqueIds, validPrimary);
  }

  function toggleParent(id: string) {
    const isSelected = selectedIds.includes(id);

    if (isSelected) {
      const childIds = categories
        .filter((category) => category.parent_id === id)
        .map((category) => category.id);

      const removeIds = new Set([id, ...childIds]);
      const nextIds = selectedIds.filter((item) => !removeIds.has(item));

      updateSelection(nextIds, primaryId);
    } else {
      updateSelection([...selectedIds, id], primaryId || id);
    }
  }

  function toggleSubcategory(id: string) {
    if (selectedIds.includes(id)) {
      updateSelection(
        selectedIds.filter((item) => item !== id),
        primaryId
      );
    } else {
      updateSelection([...selectedIds, id], primaryId || id);
    }
  }

  function removeSelection(id: string) {
    const category = categories.find((item) => item.id === id);

    const removeIds = new Set([id]);

    // Removing a parent also removes its selected subcategories.
    if (!category?.parent_id) {
      categories
        .filter((item) => item.parent_id === id)
        .forEach((item) => removeIds.add(item.id));
    }

    const nextIds = selectedIds.filter((item) => !removeIds.has(item));

    updateSelection(nextIds, primaryId);
  }

  function getCategoryName(id: string) {
    return categories.find((category) => category.id === id)?.name ?? id;
  }

  function DropdownRow({
    category,
    selected,
    onToggle,
  }: {
    category: Category;
    selected: boolean;
    onToggle: () => void;
  }) {
    return (
      <div className="flex items-center gap-3 border-b border-[#EEEAE2] px-3 py-2.5 last:border-0 hover:bg-[#FAF9F6]">
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggle}
            className="h-4 w-4 shrink-0 accent-[#D52B2B]"
          />

          <span className="truncate text-sm font-medium text-[#24262B]">
            {category.name}
          </span>
        </label>

        {selected && (
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[10px] font-bold text-[#D52B2B]">
            <input
              type="radio"
              name="article-primary-category"
              checked={primaryId === category.id}
              onChange={() =>
                onChange(selectedIds, category.id)
              }
              className="h-3.5 w-3.5 accent-[#D52B2B]"
            />
            Primary
          </label>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* PARENT CATEGORIES */}
      <div className="relative">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label className="text-xs font-bold uppercase tracking-[0.08em] text-[#4D4D4D]">
            Categories
          </label>

          <span className="text-[10px] font-bold text-[#D52B2B]">
            {selectedParents.length} selected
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
          <span className="truncate text-[#24262B]">
            {selectedParents.length
              ? selectedParents.map((item) => item.name).join(", ")
              : "Select categories"}
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 text-black/50 transition ${
              categoryOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {categoryOpen && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1 border border-[#E5E1D8] bg-white shadow-xl">
            <div className="border-b border-[#EEEAE2] p-3">
              <div className="flex items-center gap-2 border border-[#E5E1D8] px-3">
                <Search size={15} className="shrink-0 text-black/35" />

                <input
                  value={categorySearch}
                  onChange={(event) =>
                    setCategorySearch(event.target.value)
                  }
                  placeholder="Search categories..."
                  className="h-10 w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {filteredParents.length ? (
                filteredParents.map((category) => (
                  <DropdownRow
                    key={category.id}
                    category={category}
                    selected={selectedIds.includes(category.id)}
                    onToggle={() => toggleParent(category.id)}
                  />
                ))
              ) : (
                <p className="px-4 py-6 text-center text-xs text-black/40">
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

          <span className="text-[10px] font-bold text-[#D52B2B]">
            {selectedIds.filter((id) =>
              availableSubcategories.some((item) => item.id === id)
            ).length} selected
          </span>
        </div>

        <button
          type="button"
          disabled={!selectedParents.length}
          onClick={() => {
            setSubcategoryOpen(!subcategoryOpen);
            setCategoryOpen(false);
          }}
          aria-expanded={subcategoryOpen}
          className="flex min-h-12 w-full items-center justify-between gap-3 border border-[#E5E1D8] bg-[#F8F7F3] px-4 py-3 text-left text-sm transition hover:border-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="truncate text-[#24262B]">
            {!selectedParents.length
              ? "Select a category first"
              : selectedIds.some((id) =>
                    availableSubcategories.some((item) => item.id === id)
                  )
                ? availableSubcategories
                    .filter((item) => selectedIds.includes(item.id))
                    .map((item) => item.name)
                    .join(", ")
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
          <div className="absolute left-0 right-0 top-full z-20 mt-1 border border-[#E5E1D8] bg-white shadow-xl">
            <div className="border-b border-[#EEEAE2] p-3">
              <div className="flex items-center gap-2 border border-[#E5E1D8] px-3">
                <Search size={15} className="shrink-0 text-black/35" />

                <input
                  value={subcategorySearch}
                  onChange={(event) =>
                    setSubcategorySearch(event.target.value)
                  }
                  placeholder="Search subcategories..."
                  className="h-10 w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {filteredSubcategories.length ? (
                filteredSubcategories.map((category) => (
                  <div key={category.id}>
                    <div className="border-b border-[#F2F0EB] bg-[#FAF9F6] px-3 py-1.5">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#999]">
                        {getCategoryName(category.parent_id!)}
                      </p>
                    </div>

                    <DropdownRow
                      category={category}
                      selected={selectedIds.includes(category.id)}
                      onToggle={() => toggleSubcategory(category.id)}
                    />
                  </div>
                ))
              ) : (
                <p className="px-4 py-6 text-center text-xs text-black/40">
                  No subcategories available for the selected categories.
                </p>
              )}
            </div>

            <div className="flex justify-end border-t border-[#EEEAE2] px-3 py-2">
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

      {/* SELECTED CATEGORY CHIPS */}
      {selectedIds.length > 0 && (
        <div className="border border-[#E7E4DC] bg-[#FAF9F6] p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777]">
              Selected categories
            </p>

            <span className="text-[10px] text-black/40">
              Choose one as primary
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedIds.map((id) => {
              const category = categories.find((item) => item.id === id);
              if (!category) return null;

              const isSubcategory = Boolean(category.parent_id);

              return (
                <div
                  key={id}
                  className="flex max-w-full items-center gap-2 border border-[#E5E1D8] bg-white px-2.5 py-2"
                >
                  <label className="flex min-w-0 cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="article-primary-category"
                      checked={primaryId === id}
                      onChange={() => onChange(selectedIds, id)}
                      className="h-3.5 w-3.5 shrink-0 accent-[#D52B2B]"
                    />

                    <span className="truncate text-xs font-medium text-[#24262B]">
                      {isSubcategory ? `${category.name}` : category.name}
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => removeSelection(id)}
                    aria-label={`Remove ${category.name}`}
                    className="shrink-0 text-black/35 hover:text-[#D52B2B]"
                  >
                    <X size={13} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-3 border-t border-[#E7E4DC] pt-2 text-xs text-black/50">
            Primary category:{" "}
            <strong className="text-[#17181B]">
              {primaryId ? getCategoryName(primaryId) : "Not selected"}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}
