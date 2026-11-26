"use client";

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
  const parents = categories.filter((category) => !category.parent_id);
  const childrenOf = (parentId: string) =>
    categories.filter((category) => category.parent_id === parentId);

  function toggleCategory(id: string) {
    if (selectedIds.includes(id)) {
      const nextIds = selectedIds.filter((item) => item !== id);
      const nextPrimary = primaryId === id ? nextIds[0] ?? "" : primaryId;
      onChange(nextIds, nextPrimary);
      return;
    }

    const nextIds = [...selectedIds, id];
    onChange(nextIds, primaryId || id);
  }

  function renderCategory(category: Category, nested = false) {
    const selected = selectedIds.includes(category.id);

    return (
      <div
        key={category.id}
        className={nested ? "ml-5 border-l border-[#E7E4DC] pl-4" : ""}
      >
        <div className="flex min-w-0 items-center gap-3 py-3">
          <input
            id={`article-category-${category.id}`}
            type="checkbox"
            checked={selected}
            onChange={() => toggleCategory(category.id)}
            className="h-4 w-4 shrink-0 accent-[#D52B2B]"
          />
          <label
            htmlFor={`article-category-${category.id}`}
            className="min-w-0 flex-1 cursor-pointer text-sm font-medium text-[#24262B]"
          >
            {category.name}
          </label>
          {selected && (
            <label className="flex shrink-0 items-center gap-1.5 text-xs text-black/55">
              <input
                type="radio"
                name="article-primary-category"
                checked={primaryId === category.id}
                onChange={() => onChange(selectedIds, category.id)}
                className="h-3.5 w-3.5 accent-[#D52B2B]"
              />
              Primary
            </label>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="border border-[#E7E4DC] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEEAE2] px-4 py-3">
        <div>
          <p className="text-sm font-bold text-[#17181B]">Categories</p>
          <p className="mt-1 text-xs text-black/45">
            Select multiple categories and mark one as primary.
          </p>
        </div>
        <span className="text-xs font-bold text-[#D52B2B]">
          {selectedIds.length} selected
        </span>
      </div>

      <div className="max-h-[360px] overflow-y-auto px-4 py-2">
        {parents.length === 0 ? (
          <p className="py-5 text-sm text-black/45">No categories available.</p>
        ) : (
          parents.map((parent) => (
            <div key={parent.id} className="border-b border-[#F0EEE9] last:border-0">
              {renderCategory(parent)}
              {childrenOf(parent.id).map((child) => renderCategory(child, true))}
            </div>
          ))
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="border-t border-[#EEEAE2] bg-[#FAF9F6] px-4 py-3">
          <p className="text-xs text-black/55">
            Primary category: <strong className="text-[#17181B]">
              {categories.find((category) => category.id === primaryId)?.name ?? "Choose one"}
            </strong>
          </p>
        </div>
      )}
    </div>
  );
}
