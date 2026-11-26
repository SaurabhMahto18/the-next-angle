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
      // Categories with a missing parent are shown as root categories
      // instead of disappearing from the admin directory.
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

  const renderCategoryCard = (
    category: CategoryWithStats,
    index: number,
    isChild = false
  ) => (
    <article
      key={category.id}
      className={`group relative min-w-0 overflow-hidden border bg-white transition-colors duration-200 hover:border-[#F22B2B]/55 ${
        isChild
          ? "border-[#0A0A0A]/10"
          : "border-[#0A0A0A]/15"
      }`}
    >
      <div
        className={`absolute bottom-0 left-0 top-0 ${
          isChild ? "w-[2px] bg-[#0A0A0A]/25" : "w-[3px] bg-[#F22B2B]"
        }`}
      />

      <div className="p-4 pl-5 sm:p-5 sm:pl-6">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
                isChild
                  ? "border-black/10 bg-[#F7F5F0]"
                  : "border-[#F22B2B]/15 bg-[#F22B2B]/[0.06]"
              }`}
            >
              {isChild ? (
                <ChevronRight className="h-4 w-4 text-[#777]" />
              ) : (
                <Folder className="h-5 w-5 text-[#F22B2B]" />
              )}
            </div>

            <div className="min-w-0">
              <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#A3A3A3]">
                {isChild ? "SUBCATEGORY" : `SECTION ${String(index + 1).padStart(2, "0")}`}
              </p>

              <h3 className="mt-1 break-words text-base font-black leading-tight tracking-[-0.03em] text-[#0A0A0A] sm:text-lg">
                {category.name}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href={`/admin/categories/${category.id}/edit`}
              title="Edit category"
              aria-label={`Edit ${category.name}`}
              className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 bg-white text-[#666] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Link>

            <Link
              href={`/category/${category.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              title="View category"
              aria-label={`View ${category.name}`}
              className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 bg-white text-[#666] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-5 border-t border-[#0A0A0A]/10 pt-3">
          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#999]">
            Category URL
          </p>

          <p className="mt-2 truncate bg-[#F7F5F0] px-3 py-2 text-[11px] font-medium text-[#666]">
            /category/{category.slug}
          </p>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#999]">
              Assigned Articles
            </p>

            <div className="mt-1 flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#F22B2B]" />
              <span className="text-2xl font-black tracking-[-0.04em] text-[#0A0A0A]">
                {category.articleCount}
              </span>
            </div>
          </div>

          <Link
            href={`/category/${category.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border-b border-black/15 pb-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
          >
            View Section
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9">
        {/* HEADER */}
        <header className="border-b-2 border-[#0A0A0A] pb-7 sm:pb-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#F22B2B] sm:text-[10px]">
                  Publication / Structure
                </p>
              </div>

              <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                Categories<span className="text-[#F22B2B]">.</span>
              </h1>

              <p className="mt-3 max-w-xl text-xs leading-6 text-[#666] sm:text-sm">
                Organise stories, manage parent sections and subcategories,
                and build a clear editorial structure for The Next Angle.
              </p>
            </div>

            <Link
              href="/admin/categories/new"
              className="inline-flex h-12 w-full items-center justify-center gap-2 bg-[#F22B2B] px-6 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#0A0A0A] sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Create Category
            </Link>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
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
        <section className="mt-10 sm:mt-12">
          <div className="flex flex-col justify-between gap-3 border-b border-[#0A0A0A]/15 pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-3.5 w-3.5 text-[#F22B2B]" />
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Editorial Management
                </p>
              </div>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
                Category Directory
              </h2>

              <p className="mt-1 text-xs text-[#888]">
                Parent categories, nested sections and assigned story counts.
              </p>
            </div>

            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
              {totalCategories} Categories
            </p>
          </div>

          <div className="mt-6 space-y-7 grid grid-cols-3 gap-3">
            {rootCategories.length > 0 ? (
              rootCategories.map((category, index) => (
                <section key={category.id}>
                  {renderCategoryCard(category, index)}

                  {category.children.length > 0 && (
                    <div className="ml-4 mt-3 border-l border-[#0A0A0A]/15 pl-3 sm:ml-7 sm:pl-5">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="h-px w-4 bg-[#F22B2B]" />
                        <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#888]">
                          {category.children.length} Subcategories
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {category.children.map((child, childIndex) =>
                          renderCategoryCard(child, childIndex, true)
                        )}
                      </div>
                    </div>
                  )}
                </section>
              ))
            ) : (
              <div className="border border-[#0A0A0A]/10 bg-white px-5 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                  <Folder className="h-6 w-6 text-[#F22B2B]" />
                </div>

                <h2 className="mt-5 text-xl font-black tracking-tight">
                  No Categories Yet
                </h2>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#666]">
                  Your editorial directory is currently empty. Create your
                  first category to start organising stories.
                </p>

                <Link
                  href="/admin/categories/new"
                  className="mt-6 inline-flex h-11 items-center gap-2 bg-[#0A0A0A] px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
                >
                  <Plus className="h-4 w-4" />
                  Create First Category
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-[#0A0A0A]/15 pt-5 sm:flex-row sm:items-center">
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
    <div className="relative min-w-0 overflow-hidden border border-[#0A0A0A]/10 bg-white px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#999] sm:text-[9px]">
          {label}
        </p>
        <Icon className="h-4 w-4 shrink-0 text-[#F22B2B]" />
      </div>

      <p className="mt-3 text-3xl font-black tracking-[-0.05em] tabular-nums sm:text-4xl">
        {value.toLocaleString("en-IN")}
      </p>

      <p className="mt-2 text-[10px] text-[#888]">{note}</p>

      {accent && (
        <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
      )}
    </div>
  );
}
