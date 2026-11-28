
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Folder,
  Tags,
  Plus,
  Pencil,
  Trash2,
  FileText,
  ArrowUpRight,
  Layers3,
  BookOpen,
  Search,
  AlertTriangle,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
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

type Tab = "categories" | "subcategories";

export default function CategoryManager({
  initialCategories,
  initialSubcategories,
  uniqueArticleCount,
}: Props) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("categories");
  const [categories, setCategories] = useState(initialCategories);
  const [subcategories, setSubcategories] = useState(initialSubcategories);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const totalRecords = categories.length + subcategories.length;

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.slug.toLowerCase().includes(query)
    );
  }, [categories, search]);

  const filteredSubcategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return subcategories;

    return subcategories.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.slug.toLowerCase().includes(query) ||
        item.parentName.toLowerCase().includes(query)
    );
  }, [subcategories, search]);

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  async function deleteSubcategory(item: Subcategory) {
    const confirmed = window.confirm(
      `Delete "${item.name}"?\n\nIts article-subcategory assignments will also be deleted. Articles themselves will not be deleted.`
    );

    if (!confirmed) return;

    setDeletingId(item.id);
    clearMessages();

    try {
      const supabase = createClient();

      const { data, error: deleteError } = await supabase
        .from("subcategories")
        .delete()
        .eq("id", item.id)
        .select("id");

      if (deleteError) throw deleteError;

      if (!data?.length) {
        throw new Error(
          "Subcategory was not deleted. Check admin permissions."
        );
      }

      setSubcategories((current) =>
        current.filter((sub) => sub.id !== item.id)
      );

      setCategories((current) =>
        current.map((category) =>
          category.id === item.category_id
            ? {
                ...category,
                subcategoryCount: Math.max(
                  0,
                  category.subcategoryCount - 1
                ),
              }
            : category
        )
      );

      setSuccess(`"${item.name}" deleted successfully.`);
      router.refresh();
    } catch (err) {
      console.error("[Delete subcategory]", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete subcategory."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function deleteCategory(item: Category) {
    setDeletingId(item.id);
    clearMessages();

    try {
      const supabase = createClient();

      const checks = await Promise.all([
        supabase
          .from("subcategories")
          .select("id", { count: "exact", head: true })
          .eq("category_id", item.id),

        supabase
          .from("categories")
          .select("id", { count: "exact", head: true })
          .eq("parent_id", item.id),

        supabase
          .from("articles")
          .select("id", { count: "exact", head: true })
          .eq("category_id", item.id),

        supabase
          .from("article_categories")
          .select("article_id", { count: "exact", head: true })
          .eq("category_id", item.id),
      ]);

      const checkError = checks.find((result) => result.error)?.error;

      if (checkError) throw checkError;

      const hasDependencies = checks.some(
        (result) => (result.count ?? 0) > 0
      );

      if (hasDependencies) {
        setError(
          `"${item.name}" cannot be deleted. It still has subcategories, legacy child categories or article assignments.`
        );
        return;
      }

      const confirmed = window.confirm(
        `Delete main category "${item.name}"?\n\nThis action cannot be undone.`
      );

      if (!confirmed) return;

      const { data, error: deleteError } = await supabase
        .from("categories")
        .delete()
        .eq("id", item.id)
        .select("id");

      if (deleteError) throw deleteError;

      if (!data?.length) {
        throw new Error(
          "Category was not deleted. Check admin permissions."
        );
      }

      setCategories((current) =>
        current.filter((category) => category.id !== item.id)
      );

      setSuccess(`"${item.name}" deleted successfully.`);
      router.refresh();
    } catch (err) {
      console.error("[Delete category]", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete category."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">

        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 border-b-2 border-black pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 bg-[#F22B2B]" />
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                Publication / Structure
              </p>
            </div>

            <h1 className="text-3xl font-black tracking-[-0.05em] sm:text-5xl">
              Categories<span className="text-[#F22B2B]">.</span>
            </h1>

            <p className="mt-2 text-xs text-[#777]">
              Manage main categories and subcategories independently.
            </p>
          </div>

          <Link
            href="/admin/categories/new"
            className="inline-flex h-10 items-center justify-center gap-2 bg-[#F22B2B] px-5 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-black"
          >
            <Plus size={16} />
            Create Category
          </Link>
        </header>

        {/* STATISTICS */}
        <section className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatCard label="Total Records" value={totalRecords} icon={Folder} />
          <StatCard label="Main Categories" value={categories.length} icon={Layers3} />
          <StatCard label="Subcategories" value={subcategories.length} icon={Tags} />
          <StatCard label="Unique Articles" value={uniqueArticleCount} icon={BookOpen} />
        </section>

        {/* SEPARATE SECTION NAVIGATION */}
        <section className="mt-7 grid grid-cols-2 border border-[#DED9CF] bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("categories");
              setSearch("");
              clearMessages();
            }}
            className={`flex min-h-12 items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wide transition sm:text-xs ${
              activeTab === "categories"
                ? "bg-black text-white"
                : "text-[#777] hover:bg-[#F7F5F0]"
            }`}
          >
            <Folder size={16} />
            Main Categories ({categories.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("subcategories");
              setSearch("");
              clearMessages();
            }}
            className={`flex min-h-12 items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wide transition sm:text-xs ${
              activeTab === "subcategories"
                ? "bg-black text-white"
                : "text-[#777] hover:bg-[#F7F5F0]"
            }`}
          >
            <Tags size={16} />
            Subcategories ({subcategories.length})
          </button>
        </section>

        {/* ALERTS */}
        {error && (
          <Alert type="error" message={error} />
        )}

        {success && (
          <Alert type="success" message={success} />
        )}

        {/* SEARCH */}
        <div className="mt-5 flex items-center gap-3 border border-[#E5E1D8] bg-white px-4">
          <Search size={17} className="shrink-0 text-[#999]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              activeTab === "categories"
                ? "Search main categories..."
                : "Search subcategories or parent category..."
            }
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-[#AAA]"
          />
        </div>

        {/* MAIN CATEGORY SECTION */}
        {activeTab === "categories" && (
          <section className="mt-7">
            <SectionHeading
              number="01"
              title="Main Categories"
              description="Primary editorial sections of The Next Angle."
              count={filteredCategories.length}
            />

            {filteredCategories.length ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredCategories.map((item, index) => (
                  <article
                    key={item.id}
                    className="group border border-[#E5E1D8] bg-white transition hover:border-[#C9C1B5]"
                  >
                    <div className="border-l-[3px] border-[#F22B2B] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[#F22B2B]">
                            MAIN CATEGORY / {String(index + 1).padStart(2, "0")}
                          </p>

                          <h3 className="mt-1 break-words text-lg font-black">
                            {item.name}
                          </h3>

                          <p className="mt-1 truncate text-[10px] text-[#999]">
                            /category/{item.slug}
                          </p>
                        </div>

                        <div className="flex shrink-0 gap-1">
                          <IconLink
                            href={`/admin/categories/${item.id}/edit`}
                            label={`Edit ${item.name}`}
                          >
                            <Pencil size={15} />
                          </IconLink>

                          <IconLink
                            href={`/category/${item.slug}`}
                            label={`View ${item.name}`}
                            external
                          >
                            <ArrowUpRight size={15} />
                          </IconLink>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 border-t border-[#EEEAE2] pt-3">
                        <Count
                          label="Assigned Articles"
                          value={item.articleCount}
                          icon={FileText}
                        />

                        <Count
                          label="Subcategories"
                          value={item.subcategoryCount}
                          icon={Tags}
                        />
                      </div>

                      {/* MAIN CATEGORY DELETE BUTTON */}
                      <div className="mt-4 border-t border-[#EEEAE2] pt-3">
                        <DeleteButton
                          label={item.name}
                          loading={deletingId === item.id}
                          disabled={deletingId !== null}
                          onClick={() => deleteCategory(item)}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No Main Categories Found"
                description="Create a main category or change your search."
              />
            )}
          </section>
        )}

        {/* SUBCATEGORY SECTION */}
        {activeTab === "subcategories" && (
          <section className="mt-7">
            <SectionHeading
              number="02"
              title="Subcategories"
              description="Manage child sections and their parent categories."
              count={filteredSubcategories.length}
            />

            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <MiniStat label="Total Subcategories" value={subcategories.length} />
              <MiniStat
                label="With Articles"
                value={subcategories.filter((item) => item.articleCount > 0).length}
              />
              <div className="col-span-2 sm:col-span-1">
                <MiniStat label="Main Categories" value={categories.length} />
              </div>
            </div>

            {filteredSubcategories.length ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredSubcategories.map((item) => (
                  <article
                    key={item.id}
                    className="border border-[#E5E1D8] bg-white transition hover:border-[#C9C1B5]"
                  >
                    <div className="flex items-start justify-between gap-3 p-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#E5E1D8] bg-[#F7F5F0]">
                          <Tags size={16} className="text-[#F22B2B]" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[#999]">
                            SUBCATEGORY
                          </p>

                          <h3 className="mt-1 break-words text-base font-black">
                            {item.name}
                          </h3>

                          <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#777]">
                            {item.hasValidParent ? (
                              <Folder size={12} className="shrink-0 text-[#F22B2B]" />
                            ) : (
                              <AlertTriangle size={12} className="shrink-0 text-amber-600" />
                            )}
                            <span className="truncate">{item.parentName}</span>
                          </div>
                        </div>
                      </div>

                      <IconLink
                        href={`/admin/categories/${item.id}/edit`}
                        label={`Edit ${item.name}`}
                      >
                        <Pencil size={15} />
                      </IconLink>
                    </div>

                    {!item.hasValidParent && (
                      <div className="mx-4 mb-3 flex items-center gap-2 bg-amber-50 p-2 text-[10px] text-amber-800">
                        <AlertTriangle size={14} />
                        Parent category needs attention.
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 border-t border-[#EEEAE2] bg-[#FAF9F6] px-4 py-3">
                      <span className="min-w-0 truncate text-[10px] text-[#888]">
                        {item.slug}
                      </span>

                      <span className="flex shrink-0 items-center gap-1 text-xs font-bold">
                        <FileText size={14} className="text-[#F22B2B]" />
                        {item.articleCount}
                      </span>
                    </div>

                    {/* SUBCATEGORY DELETE BUTTON */}
                    <div className="border-t border-[#EEEAE2] p-3">
                      <DeleteButton
                        label={item.name}
                        loading={deletingId === item.id}
                        disabled={deletingId !== null}
                        onClick={() => deleteSubcategory(item)}
                      />
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No Subcategories Found"
                description="Create a subcategory or change your search."
              />
            )}
          </section>
        )}

        <footer className="mt-10 border-t border-black/15 pt-4">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[#999]">
            The Next Angle / Editorial Command Center
          </p>
        </footer>
      </div>
    </main>
  );
}

function SectionHeading({
  number,
  title,
  description,
  count,
}: {
  number: string;
  title: string;
  description: string;
  count: number;
}) {
  return (
    <div className="mb-4 flex flex-col justify-between gap-2 border-b border-black/15 pb-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
          SECTION {number}
        </p>
        <h2 className="mt-1 text-2xl font-black tracking-tight">{title}</h2>
        <p className="mt-1 text-[11px] text-[#888]">{description}</p>
      </div>

      <span className="text-[10px] font-bold uppercase tracking-wider text-[#999]">
        {count} Records
      </span>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <div className="border border-[#E5E1D8] bg-white p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-bold uppercase tracking-wider text-[#999]">
          {label}
        </p>
        <Icon size={16} className="shrink-0 text-[#F22B2B]" />
      </div>
      <p className="mt-2 text-2xl font-black tabular-nums">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="border border-[#E5E1D8] bg-white p-3">
      <p className="text-[9px] font-bold uppercase tracking-wider text-[#999]">
        {label}
      </p>
      <p className="mt-1 text-xl font-black tabular-nums">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function Count({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <div>
      <p className="text-[9px] font-bold uppercase tracking-wider text-[#999]">
        {label}
      </p>
      <div className="mt-1 flex items-center gap-2">
        <Icon size={15} className="text-[#F22B2B]" />
        <span className="text-xl font-black tabular-nums">{value}</span>
      </div>
    </div>
  );
}

function IconLink({
  href,
  label,
  external = false,
  children,
}: {
  href: string;
  label: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      title={label}
      aria-label={label}
      className="flex h-9 w-9 shrink-0 items-center justify-center border border-black/10 text-[#666] transition hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
    >
      {children}
    </Link>
  );
}

function DeleteButton({
  label,
  loading,
  disabled,
  onClick,
}: {
  label: string;
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-9 w-full items-center justify-center gap-2 border border-[#F22B2B]/25 text-[10px] font-bold uppercase tracking-wider text-[#D52222] transition hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      title={`Delete ${label}`}
      aria-label={`Delete ${label}`}
    >
      {loading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : (
        <Trash2 size={14} />
      )}
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}

function Alert({
  type,
  message,
}: {
  type: "error" | "success";
  message: string;
}) {
  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mt-4 flex items-start gap-3 border-l-[3px] bg-white p-3 ${
        isError ? "border-[#F22B2B]" : "border-green-600"
      }`}
    >
      {isError ? (
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#F22B2B]" />
      ) : (
        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-green-700" />
      )}
      <p className="text-xs leading-5 text-[#555]">{message}</p>
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border border-[#E5E1D8] bg-white px-5 py-12 text-center">
      <Folder size={28} className="mx-auto text-[#F22B2B]" />
      <h3 className="mt-3 text-lg font-black">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#777]">
        {description}
      </p>
    </div>
  );
}
