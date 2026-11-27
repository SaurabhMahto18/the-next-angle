
import Link from "next/link";
import {
  Folder,
  Plus,
  Pencil,
  FileText,
  ArrowUpRight,
  Layers3,
  BookOpen,
  LayoutGrid,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
};

type ArticleCategory = {
  article_id: string;
  category_id: string;
};

type CategoryWithStats = Category & {
  articleCount: number;
  children: CategoryWithStats[];
};

export default async function AdminCategoriesPage() {
  const supabase = await createClient();

  const [
    { data: categoryRows, error: categoriesError },
    { data: articleCategoryRows, error: articleCategoriesError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, parent_id")
      .order("name", { ascending: true }),

    supabase
      .from("article_categories")
      .select("article_id, category_id"),
  ]);

  if (categoriesError) {
    console.error("[Admin categories] Fetch failed:", {
      message: categoriesError.message,
      code: categoriesError.code,
      details: categoriesError.details,
      hint: categoriesError.hint,
    });

    throw new Error(
      `Could not load categories: ${categoriesError.message}`
    );
  }

  if (articleCategoriesError) {
    console.error("[Admin category article counts] Fetch failed:", {
      message: articleCategoriesError.message,
      code: articleCategoriesError.code,
      details: articleCategoriesError.details,
      hint: articleCategoriesError.hint,
    });

    throw new Error(
      `Could not load category article counts: ${articleCategoriesError.message}`
    );
  }

  const categories = (categoryRows ?? []) as Category[];
  const articleCategoryLinks = (articleCategoryRows ??
    []) as ArticleCategory[];

  // Count unique articles assigned to each category.
  const articleIdsByCategory = new Map<string, Set<string>>();

  for (const row of articleCategoryLinks) {
    if (!row.category_id || !row.article_id) continue;

    if (!articleIdsByCategory.has(row.category_id)) {
      articleIdsByCategory.set(row.category_id, new Set());
    }

    articleIdsByCategory.get(row.category_id)!.add(row.article_id);
  }

  // Build category tree.
  const categoryMap = new Map<string, CategoryWithStats>();

  for (const category of categories) {
    categoryMap.set(category.id, {
      ...category,
      articleCount:
        articleIdsByCategory.get(category.id)?.size ?? 0,
      children: [],
    });
  }

  const rootCategories: CategoryWithStats[] = [];

  for (const category of categoryMap.values()) {
    const parent = category.parent_id
      ? categoryMap.get(category.parent_id)
      : null;

    if (parent && parent.id !== category.id) {
      parent.children.push(category);
    } else {
      rootCategories.push(category);
    }
  }

  const sortTree = (items: CategoryWithStats[]) => {
    items.sort((a, b) => a.name.localeCompare(b.name));

    for (const item of items) {
      sortTree(item.children);
    }
  };

  sortTree(rootCategories);

  // Statistics.
  const totalCategories = categories.length;
  const parentCategoryCount = rootCategories.length;

  const subcategoryCount = categories.filter(
    (category) => category.parent_id !== null
  ).length;

  const totalAssignedArticles = new Set(
    articleCategoryLinks.map((row) => row.article_id)
  ).size;

  const activeCategories = categories.filter(
    (category) =>
      (articleIdsByCategory.get(category.id)?.size ?? 0) > 0
  ).length;

  // Compact category card.
  const renderCategoryCard = (
    category: CategoryWithStats,
    index: number,
    isChild = false
  ) => (
    <article
      key={category.id}
      className={`relative min-w-0 border bg-white transition-colors hover:border-[#F22B2B]/50 ${
        isChild
          ? "border-[#E7E4DC]"
          : "border-[#0A0A0A]/15"
      }`}
    >
      {!isChild && (
        <div className="absolute inset-y-0 left-0 w-[3px] bg-[#F22B2B]" />
      )}

      <div className={`min-w-0 p-3 ${isChild ? "pl-4" : "pl-5"}`}>
        {/* TITLE + ACTIONS */}
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            {isChild ? (
              <ChevronRight className="h-4 w-4 shrink-0 text-[#999]" />
            ) : (
              <Folder className="h-4 w-4 shrink-0 text-[#F22B2B]" />
            )}

            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-wider text-[#999]">
                {isChild
                  ? "SUBCATEGORY"
                  : `SECTION ${String(index + 1).padStart(2, "0")}`}
              </p>

              <h3
                title={category.name}
                className="truncate text-sm font-black text-[#0A0A0A]"
              >
                {category.name}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Link
              href={`/admin/categories/${category.id}/edit`}
              title="Edit category"
              aria-label={`Edit ${category.name}`}
              className="flex h-8 w-8 items-center justify-center border border-black/10 text-[#666] transition hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Link>

            <Link
              href={`/category/${category.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              title="View category"
              aria-label={`View ${category.name}`}
              className="flex h-8 w-8 items-center justify-center border border-black/10 text-[#666] transition hover:border-black hover:bg-black hover:text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* URL + ARTICLE COUNT */}
        <div className="mt-3 flex min-w-0 items-center justify-between gap-2 border-t border-[#EEEAE2] pt-2">
          <p
            title={`/category/${category.slug}`}
            className="min-w-0 truncate text-[10px] text-[#888]"
          >
            /category/{category.slug}
          </p>

          <div className="flex shrink-0 items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#F22B2B]" />

            <span className="text-sm font-black tabular-nums text-[#0A0A0A]">
              {category.articleCount}
            </span>
          </div>
        </div>
      </div>
    </article>
  );

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 sm:px-6 sm:py-5 lg:px-8">

        {/* HEADER */}
        <header className="border-b-2 border-[#0A0A0A] pb-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="h-2 w-2 bg-[#F22B2B]" />

                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                  Publication / Structure
                </p>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.055em] sm:text-4xl">
                Categories<span className="text-[#F22B2B]">.</span>
              </h1>

              <p className="mt-2 max-w-xl text-xs leading-5 text-[#666]">
                Manage editorial sections, parent categories and
                subcategories for The Next Angle.
              </p>
            </div>

            <Link
              href="/admin/categories/new"
              className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 bg-[#F22B2B] px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#0A0A0A] sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Create Category
            </Link>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatCard
            label="Total Categories"
            value={totalCategories}
            note="All editorial sections"
            icon={Folder}
            accent
          />

          <StatCard
            label="Parent Categories"
            value={parentCategoryCount}
            note="Top-level sections"
            icon={Layers3}
          />

          <StatCard
            label="Subcategories"
            value={subcategoryCount}
            note="Nested sections"
            icon={LayoutGrid}
          />

          <StatCard
            label="Unique Articles"
            value={totalAssignedArticles}
            note={`${activeCategories} categories with articles`}
            icon={BookOpen}
          />
        </section>

        {/* CATEGORY DIRECTORY */}
        <section className="mt-7">
          <div className="flex flex-col justify-between gap-2 border-b border-[#0A0A0A]/15 pb-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-3.5 w-3.5 text-[#F22B2B]" />

                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Editorial Management
                </p>
              </div>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.04em]">
                Category Directory
              </h2>

              <p className="mt-1 text-[11px] text-[#888]">
                Parent categories, subcategories and assigned story counts.
              </p>
            </div>

            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
              {totalCategories} Categories
            </p>
          </div>

          {/* RESPONSIVE PARENT CATEGORY GRID */}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {rootCategories.length > 0 ? (
              rootCategories.map((category, index) => (
                <section
                  key={category.id}
                  className="min-w-0 border border-[#E7E4DC] bg-white p-3"
                >
                  {renderCategoryCard(category, index)}

                  {/* SUBCATEGORIES */}
                  {category.children.length > 0 && (
                    <div className="mt-3 border-t border-[#EEEAE2] pt-3">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="h-px w-3 bg-[#F22B2B]" />

                          <p className="text-[9px] font-black uppercase tracking-wider text-[#888]">
                            Subcategories
                          </p>
                        </div>

                        <span className="text-[9px] font-bold text-[#D52B2B]">
                          {category.children.length}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {category.children.map((child, childIndex) =>
                          renderCategoryCard(child, childIndex, true)
                        )}
                      </div>
                    </div>
                  )}
                </section>
              ))
            ) : (
              <div className="col-span-full border border-black/10 bg-white px-5 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-black/10 bg-[#F7F5F0]">
                  <Folder className="h-5 w-5 text-[#F22B2B]" />
                </div>

                <h2 className="mt-4 text-lg font-black tracking-tight">
                  No Categories Yet
                </h2>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#666]">
                  Your editorial directory is currently empty.
                  Create your first category to organise stories.
                </p>

                <Link
                  href="/admin/categories/new"
                  className="mt-4 inline-flex h-10 items-center gap-2 bg-[#0A0A0A] px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#F22B2B]"
                >
                  <Plus className="h-4 w-4" />
                  Create First Category
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[#0A0A0A]/15 pt-4 sm:flex-row sm:items-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#999]">
            The Next Angle / Editorial Command Center
          </p>

          <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-[#B0B0B0]">
            See the story differently.
          </p>
        </footer>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  note: string;
  icon: typeof Folder;
  accent?: boolean;
}) {
  return (
    <div className="relative min-w-0 overflow-hidden border border-[#0A0A0A]/10 bg-white px-3 py-3.5 sm:px-4 sm:py-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#999] sm:text-[9px]">
          {label}
        </p>

        <Icon className="h-4 w-4 shrink-0 text-[#F22B2B]" />
      </div>

      <p className="mt-2 text-2xl font-black tracking-[-0.05em] tabular-nums sm:text-3xl">
        {value.toLocaleString("en-IN")}
      </p>

      <p className="mt-1 text-[9px] text-[#888]">
        {note}
      </p>

      {accent && (
        <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
      )}
    </div>
  );
}
