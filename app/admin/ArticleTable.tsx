
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Search,
  Plus,
  Pencil,
  ExternalLink,
  FileText,
  Eye,
  Trash2,
  Star,
  Flame,
  CircleDot,
  Loader2,
  Archive,
  Clock3,
  Send,
  RotateCcw,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

/* ==================================================
   TYPES
================================================== */

type Relation = {
  id?: string;
  name: string;
  slug?: string;
};

type ArticleStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

type StatusFilter = "all" | ArticleStatus;

type FlagField =
  | "is_featured"
  | "is_trending"
  | "is_daily";

type Article = {
  id: string;
  title: string;
  slug: string;

  status: ArticleStatus;

  published_at: string | null;
  scheduled_at: string | null;

  created_at: string;
  updated_at?: string | null;

  views: number | null;
  reading_time: number | null;

  is_featured: boolean;
  is_trending: boolean;
  is_daily: boolean;

  cover_image_url: string | null;

  categories: Relation | Relation[] | null;
  authors: Relation | Relation[] | null;

  // Optional: populate this relation in getAdminArticles
  // only if article_subcategories is included in that query.
  subcategories?: Relation | Relation[] | null;
};

type ArticleTableProps = {
  articles: Article[];
};

type ConfirmAction = {
  article: Article;
  type: "archive" | "delete";
};

const ARTICLES_PER_PAGE = 10;

/* ==================================================
   MAIN COMPONENT
================================================== */

export default function ArticleTable({
  articles,
}: ArticleTableProps) {
  const supabase = useMemo(() => createClient(), []);

  const [articleList, setArticleList] = useState<Article[]>(articles);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState("all");
  const [author, setAuthor] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] =
    useState<ConfirmAction | null>(null);

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Keep local state in sync when server data changes.
  useEffect(() => {
    setArticleList(articles);
  }, [articles]);

  /* ==================================================
     FILTER OPTIONS
  ================================================== */

  const categoryOptions = useMemo(() => {
    const names = articleList.flatMap((article) => [
      ...getRelationNames(article.categories),
      ...getRelationNames(article.subcategories),
    ]);

    return [...new Set(names)].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [articleList]);

  const authorOptions = useMemo(() => {
    const names = articleList.flatMap((article) =>
      getRelationNames(article.authors)
    );

    return [...new Set(names)].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [articleList]);

  /* ==================================================
     FILTER ARTICLES
  ================================================== */

  const filteredArticles = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return articleList.filter((article) => {
      const categoryNames = [
        ...getRelationNames(article.categories),
        ...getRelationNames(article.subcategories),
      ];

      const authorNames = getRelationNames(article.authors);

      const searchableText = [
        article.title,
        article.slug,
        ...categoryNames,
        ...authorNames,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !searchValue || searchableText.includes(searchValue);

      const matchesStatus =
        status === "all" || article.status === status;

      const matchesCategory =
        category === "all" || categoryNames.includes(category);

      const matchesAuthor =
        author === "all" || authorNames.includes(author);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesAuthor
      );
    });
  }, [articleList, search, status, category, author]);

  /* ==================================================
     PAGINATION
  ================================================== */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / ARTICLES_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex =
    (safeCurrentPage - 1) * ARTICLES_PER_PAGE;

  const endIndex = Math.min(
    startIndex + ARTICLES_PER_PAGE,
    filteredArticles.length
  );

  const paginatedArticles = filteredArticles.slice(
    startIndex,
    endIndex
  );

  function changePage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }

  /* ==================================================
     FILTER HANDLERS
  ================================================== */

  function handleSearch(value: string) {
    setSearch(value);
    setCurrentPage(1);
  }

  function handleStatus(value: StatusFilter) {
    setStatus(value);
    setCurrentPage(1);
  }

  function handleCategory(value: string) {
    setCategory(value);
    setCurrentPage(1);
  }

  function handleAuthor(value: string) {
    setAuthor(value);
    setCurrentPage(1);
  }

  function clearFilters() {
    setSearch("");
    setStatus("all");
    setCategory("all");
    setAuthor("all");
    setCurrentPage(1);
  }

  const hasActiveFilters =
    Boolean(search.trim()) ||
    status !== "all" ||
    category !== "all" ||
    author !== "all";

  /* ==================================================
     STATUS UPDATE
  ================================================== */

  async function updateArticleStatus(
    article: Article,
    nextStatus: "draft" | "published" | "archived"
  ) {
    if (busyId) return;

    setBusyId(article.id);
    setNotice(null);

    const now = new Date().toISOString();

    const updateData = {
      status: nextStatus,

      // Preserve the original publication date when archiving.
      published_at:
        nextStatus === "published"
          ? article.published_at || now
          : nextStatus === "archived"
            ? article.published_at
            : null,

      scheduled_at: null,
    };

    try {
      const { error } = await supabase
        .from("articles")
        .update(updateData)
        .eq("id", article.id);

      if (error) throw error;

      setArticleList((current) =>
        current.map((item) =>
          item.id === article.id
            ? { ...item, ...updateData }
            : item
        )
      );

      setNotice({
        type: "success",
        message: `Article moved to ${nextStatus}.`,
      });
    } catch (error) {
      console.error("ARTICLE STATUS UPDATE FAILED:", error);

      setNotice({
        type: "error",
        message: getErrorMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  }

  /* ==================================================
     FLAG UPDATE
  ================================================== */

  async function toggleArticleFlag(
    article: Article,
    field: FlagField
  ) {
    if (busyId) return;

    const newValue = !article[field];

    setBusyId(article.id);
    setNotice(null);

    try {
      const { error } = await supabase
        .from("articles")
        .update({ [field]: newValue })
        .eq("id", article.id);

      if (error) throw error;

      setArticleList((current) =>
        current.map((item) =>
          item.id === article.id
            ? { ...item, [field]: newValue }
            : item
        )
      );

      setNotice({
        type: "success",
        message: `${getFlagLabel(field)} ${
          newValue ? "enabled" : "disabled"
        }.`,
      });
    } catch (error) {
      console.error("ARTICLE FLAG UPDATE FAILED:", error);

      setNotice({
        type: "error",
        message: getErrorMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  }

  /* ==================================================
     CONFIRM ACTIONS
  ================================================== */

  function requestArchive(article: Article) {
    setConfirmAction({ article, type: "archive" });
  }

  function requestDelete(article: Article) {
    setConfirmAction({ article, type: "delete" });
  }

  async function executeConfirmedAction() {
    if (!confirmAction || busyId) return;

    const { article, type } = confirmAction;

    if (type === "archive") {
      setConfirmAction(null);
      await updateArticleStatus(article, "archived");
      return;
    }

    setBusyId(article.id);
    setNotice(null);

    try {
      // This relies on correctly configured database foreign keys.
      // Related rows should cascade; storage files need separate cleanup.
      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", article.id);

      if (error) throw error;

      setArticleList((current) =>
        current.filter((item) => item.id !== article.id)
      );

      setConfirmAction(null);

      setNotice({
        type: "success",
        message: "Article permanently deleted.",
      });
    } catch (error) {
      console.error("ARTICLE DELETE FAILED:", error);

      setNotice({
        type: "error",
        message: getErrorMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  }

  /* ==================================================
     UI
  ================================================== */

  return (
    <div className="w-full min-w-0 space-y-5 overflow-hidden px-3 py-4 sm:px-4 sm:py-6">

      {/* NOTICE */}

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-3 border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-green-700/20 bg-green-50 text-green-800"
              : "border-red-700/20 bg-red-50 text-red-800"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}

          <p className="min-w-0 flex-1">{notice.message}</p>

          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TOOLBAR */}

      <div className="flex w-full min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

        <div className="relative w-full min-w-0 lg:max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              handleSearch(event.target.value)
            }
            placeholder="Search articles..."
            aria-label="Search articles"
            className="h-11 w-full min-w-0 border border-[#0A0A0A]/15 bg-white pl-10 pr-3 text-sm font-medium text-[#0A0A0A] outline-none transition focus:border-[#F22B2B] focus:ring-1 focus:ring-[#F22B2B] sm:h-12 sm:pl-11 sm:pr-4"
          />
        </div>

        <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-row sm:flex-wrap lg:w-auto">

          <select
            value={status}
            onChange={(event) =>
              handleStatus(event.target.value as StatusFilter)
            }
            aria-label="Filter by status"
            className="h-11 min-w-0 w-full border border-[#0A0A0A]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0A0A0A] outline-none focus:border-[#F22B2B] sm:h-12 sm:px-4 sm:text-sm lg:w-auto"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
            <option value="draft">Drafts</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={category}
            onChange={(event) =>
              handleCategory(event.target.value)
            }
            aria-label="Filter by category"
            className="h-11 min-w-0 w-full border border-[#0A0A0A]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0A0A0A] outline-none focus:border-[#F22B2B] sm:h-12 sm:px-4 sm:text-sm lg:w-auto lg:min-w-[170px]"
          >
            <option value="all">All Categories</option>

            {categoryOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={author}
            onChange={(event) =>
              handleAuthor(event.target.value)
            }
            aria-label="Filter by author"
            className="h-11 min-w-0 w-full border border-[#0A0A0A]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0A0A0A] outline-none focus:border-[#F22B2B] sm:h-12 sm:px-4 sm:text-sm lg:w-auto lg:min-w-[150px]"
          >
            <option value="all">All Authors</option>

            {authorOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <Link
            href="/admin/articles/new"
            className="col-span-2 flex h-11 w-full min-w-0 items-center justify-center gap-2 bg-[#F22B2B] px-3 text-xs font-bold text-white transition-colors hover:bg-[#0A0A0A] sm:col-span-1 sm:h-12 sm:px-5 sm:text-sm lg:w-auto"
          >
            <Plus className="h-4 w-4 shrink-0" />
            New Article
          </Link>
        </div>
      </div>

      {/* RESULT BAR */}

      <div className="flex min-w-0 flex-col gap-2 border-b border-[#0A0A0A]/10 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#777777] sm:text-xs sm:tracking-[0.15em]">
          Showing {filteredArticles.length === 0 ? 0 : startIndex + 1}
          {"–"}
          {endIndex} of {filteredArticles.length} Articles
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex w-fit items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#777777] transition-colors hover:text-[#F22B2B] sm:text-xs sm:tracking-[0.12em]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        )}
      </div>

      {/* DESKTOP TABLE */}

      <div className="hidden w-full overflow-x-auto border border-[#0A0A0A]/10 bg-white md:block">
        <div className="grid min-w-[1000px] grid-cols-[minmax(280px,2fr)_115px_135px_165px_80px_190px] border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-4 text-[10px] font-bold uppercase tracking-[0.15em] text-[#777777]">
          <span>Article</span>
          <span>Status</span>
          <span>Category</span>
          <span>Publication</span>
          <span>Views</span>
          <span className="text-right">Actions</span>
        </div>

        {paginatedArticles.length > 0 ? (
          paginatedArticles.map((article) => (
            <ArticleRow
              key={article.id}
              article={article}
              deleting={busyId === article.id}
              updating={busyId === article.id}
              onArchive={requestArchive}
              onDelete={requestDelete}
              onStatusChange={updateArticleStatus}
              onToggle={toggleArticleFlag}
            />
          ))
        ) : (
          <EmptyState hasFilters={hasActiveFilters} />
        )}
      </div>

      {/* MOBILE CARDS */}

      <div className="grid w-full min-w-0 grid-cols-1 gap-3 md:hidden">
        {paginatedArticles.length > 0 ? (
          paginatedArticles.map((article) => (
            <MobileArticleCard
              key={article.id}
              article={article}
              deleting={busyId === article.id}
              updating={busyId === article.id}
              onArchive={requestArchive}
              onDelete={requestDelete}
              onStatusChange={updateArticleStatus}
              onToggle={toggleArticleFlag}
            />
          ))
        ) : (
          <EmptyState hasFilters={hasActiveFilters} />
        )}
      </div>

      {/* PAGINATION */}

      {filteredArticles.length > ARTICLES_PER_PAGE && (
        <div className="flex flex-col gap-4 border-t border-[#0A0A0A]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-[#777777]">
            Page {safeCurrentPage} of {totalPages}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => changePage(safeCurrentPage - 1)}
              disabled={safeCurrentPage === 1}
              className="flex h-9 items-center gap-1 border border-[#0A0A0A]/15 px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-30"
            >
              ← Previous
            </button>

            {getVisiblePages(safeCurrentPage, totalPages).map(
              (page, index, pages) => {
                const previous = pages[index - 1];

                return (
                  <span key={page} className="contents">
                    {previous !== undefined &&
                      page - previous > 1 && (
                        <span className="flex h-9 w-7 items-center justify-center text-xs text-[#999999]">
                          ...
                        </span>
                      )}

                    <button
                      type="button"
                      onClick={() => changePage(page)}
                      aria-current={
                        safeCurrentPage === page ? "page" : undefined
                      }
                      className={`flex h-9 min-w-9 items-center justify-center border px-3 text-xs font-bold transition-colors ${
                        safeCurrentPage === page
                          ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                          : "border-[#0A0A0A]/15 bg-white text-[#555555] hover:border-[#F22B2B] hover:text-[#F22B2B]"
                      }`}
                    >
                      {page}
                    </button>
                  </span>
                );
              }
            )}

            <button
              type="button"
              onClick={() => changePage(safeCurrentPage + 1)}
              disabled={safeCurrentPage === totalPages}
              className="flex h-9 items-center gap-1 border border-[#0A0A0A]/15 px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}

      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busyId) {
              setConfirmAction(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-md border border-[#0A0A0A]/15 bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="confirm-title"
                  className="text-lg font-black text-[#0A0A0A]"
                >
                  {confirmAction.type === "archive"
                    ? "Archive article?"
                    : "Delete article permanently?"}
                </h2>

                <p className="mt-2 break-words text-sm leading-6 text-[#666666]">
                  {confirmAction.article.title}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={Boolean(busyId)}
                aria-label="Close confirmation"
                className="text-[#777777] hover:text-[#F22B2B] disabled:opacity-40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-5 text-[#777777]">
              {confirmAction.type === "archive"
                ? "The article will be removed from the published state and kept in your archive."
                : "This action cannot be undone. Related database records must have the appropriate foreign-key cleanup rules."}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={Boolean(busyId)}
                className="h-10 border border-[#0A0A0A]/15 px-4 text-xs font-bold text-[#555555] hover:border-[#0A0A0A] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={executeConfirmedAction}
                disabled={Boolean(busyId)}
                className="flex h-10 items-center justify-center gap-2 bg-[#F22B2B] px-4 text-xs font-bold text-white hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : confirmAction.type === "archive" ? (
                  <Archive className="h-4 w-4" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}

                {confirmAction.type === "archive"
                  ? "Archive Article"
                  : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================================================
   RELATION HELPERS
================================================== */

function getRelationNames(
  relation: Relation | Relation[] | null | undefined
): string[] {
  if (!relation) return [];

  const items = Array.isArray(relation) ? relation : [relation];

  return items
    .map((item) => item?.name?.trim())
    .filter((name): name is string => Boolean(name));
}

function getPrimaryRelationName(
  relation: Relation | Relation[] | null | undefined
): string | null {
  return getRelationNames(relation)[0] ?? null;
}

/* ==================================================
   ERROR HELPERS
================================================== */

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function getFlagLabel(field: FlagField): string {
  const labels: Record<FlagField, string> = {
    is_featured: "Featured",
    is_trending: "Trending",
    is_daily: "Daily Angle",
  };

  return labels[field];
}

/* ==================================================
   PAGINATION HELPER
================================================== */

function getVisiblePages(
  currentPage: number,
  totalPages: number
): number[] {
  return Array.from(
    { length: totalPages },
    (_, index) => index + 1
  ).filter(
    (page) =>
      page === 1 ||
      page === totalPages ||
      Math.abs(page - currentPage) <= 1
  );
}

/* ==================================================
   DATE FORMAT
================================================== */

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/* ==================================================
   DESKTOP ROW
================================================== */

function ArticleRow({
  article,
  deleting,
  updating,
  onArchive,
  onDelete,
  onStatusChange,
  onToggle,
}: {
  article: Article;
  deleting: boolean;
  updating: boolean;
  onArchive: (article: Article) => void;
  onDelete: (article: Article) => void;
  onStatusChange: (
    article: Article,
    nextStatus: "draft" | "published" | "archived"
  ) => void;
  onToggle: (article: Article, field: FlagField) => void;
}) {
  const categoryName =
    getPrimaryRelationName(article.categories) || "Uncategorized";

  const authorName =
    getPrimaryRelationName(article.authors) || "Unknown author";

  const subcategoryNames = getRelationNames(article.subcategories);

  return (
    <div className="grid min-w-[1000px] grid-cols-[minmax(280px,2fr)_115px_135px_165px_80px_190px] items-center border-b border-[#0A0A0A]/10 px-5 py-5 transition-colors last:border-0 hover:bg-[#FAF9F6]">

      <div className="min-w-0 pr-5">
        <div className="flex min-w-0 items-center gap-3">
          <ArticleThumbnail
            src={article.cover_image_url}
            title={article.title}
          />

          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-[#0A0A0A]">
              {article.title}
            </h3>

            <p className="mt-1 truncate text-xs text-[#888888]">
              {authorName} · /story/{article.slug}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <FlagButton
                active={article.is_featured}
                label="Featured"
                icon={<Star className="h-3 w-3" />}
                onClick={() => onToggle(article, "is_featured")}
                disabled={updating}
              />

              <FlagButton
                active={article.is_trending}
                label="Trending"
                icon={<Flame className="h-3 w-3" />}
                onClick={() => onToggle(article, "is_trending")}
                disabled={updating}
              />

              <FlagButton
                active={article.is_daily}
                label="Daily Angle"
                icon={<CircleDot className="h-3 w-3" />}
                onClick={() => onToggle(article, "is_daily")}
                disabled={updating}
              />
            </div>
          </div>
        </div>
      </div>

      <div>
        <StatusBadge status={article.status} />
      </div>

      <div className="min-w-0 pr-2">
        <p className="truncate text-sm font-medium text-[#555555]">
          {categoryName}
        </p>

        {subcategoryNames.length > 0 && (
          <p className="mt-1 truncate text-[10px] text-[#999999]">
            {subcategoryNames.join(", ")}
          </p>
        )}
      </div>

      <div className="min-w-0 pr-3">
        {article.status === "scheduled" && article.scheduled_at ? (
          <PublicationInfo
            label="Scheduled"
            date={article.scheduled_at}
            scheduled
          />
        ) : article.status === "published" && article.published_at ? (
          <PublicationInfo
            label="Published"
            date={article.published_at}
          />
        ) : (
          <span className="text-xs text-[#999999]">—</span>
        )}
      </div>

      <div className="flex items-center gap-1 text-sm font-semibold text-[#555555]">
        <Eye className="h-3.5 w-3.5" />
        {formatViews(article.views)}
      </div>

      <div className="flex justify-end gap-2">
        <Link
          href={`/admin/articles/${article.id}/edit`}
          className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
          title="Edit article"
          aria-label={`Edit ${article.title}`}
        >
          <Pencil className="h-4 w-4" />
        </Link>

        {article.status === "published" && (
          <Link
            href={`/story/${article.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
            title="View article"
            aria-label={`View ${article.title}`}
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        )}

        {article.status === "scheduled" && (
          <>
            <ActionIconButton
              title="Publish now"
              disabled={updating}
              onClick={() => onStatusChange(article, "published")}
            >
              {updating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </ActionIconButton>

            <ActionIconButton
              title="Move to draft"
              disabled={updating}
              onClick={() => onStatusChange(article, "draft")}
            >
              <RotateCcw className="h-4 w-4" />
            </ActionIconButton>
          </>
        )}

        {article.status === "published" && (
          <ActionIconButton
            title="Archive article"
            disabled={updating}
            onClick={() => onArchive(article)}
          >
            {updating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Archive className="h-4 w-4" />
            )}
          </ActionIconButton>
        )}

        {article.status === "archived" && (
          <ActionIconButton
            title="Permanently delete"
            disabled={deleting}
            onClick={() => onDelete(article)}
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </ActionIconButton>
        )}
      </div>
    </div>
  );
}

/* ==================================================
   MOBILE CARD
================================================== */

function MobileArticleCard({
  article,
  deleting,
  updating,
  onArchive,
  onDelete,
  onStatusChange,
  onToggle,
}: {
  article: Article;
  deleting: boolean;
  updating: boolean;
  onArchive: (article: Article) => void;
  onDelete: (article: Article) => void;
  onStatusChange: (
    article: Article,
    nextStatus: "draft" | "published" | "archived"
  ) => void;
  onToggle: (article: Article, field: FlagField) => void;
}) {
  const categoryName =
    getPrimaryRelationName(article.categories) || "Uncategorized";

  const authorName =
    getPrimaryRelationName(article.authors) || "Unknown author";

  const subcategoryNames = getRelationNames(article.subcategories);

  return (
    <article className="w-full min-w-0 overflow-hidden border border-[#0A0A0A]/10 bg-white">

      <div className="p-4 sm:p-5">
        <div className="flex min-w-0 gap-3 sm:gap-4">
          <ArticleThumbnail
            src={article.cover_image_url}
            title={article.title}
            mobile
          />

          <div className="min-w-0 flex-1">
            <h3 className="break-words text-sm font-bold leading-5 text-[#0A0A0A] sm:text-base sm:leading-6">
              {article.title}
            </h3>

            <p className="mt-1 truncate text-[11px] text-[#888888] sm:text-xs">
              {authorName}
            </p>

            <div className="mt-2">
              <StatusBadge status={article.status} />
            </div>
          </div>
        </div>

        {(article.status === "scheduled" ||
          article.status === "published") && (
          <div className="mt-4 border-t border-[#0A0A0A]/10 pt-4">
            {article.status === "scheduled" &&
            article.scheduled_at ? (
              <PublicationInfo
                label="Scheduled For"
                date={article.scheduled_at}
                scheduled
              />
            ) : article.published_at ? (
              <PublicationInfo
                label="Published"
                date={article.published_at}
              />
            ) : null}
          </div>
        )}

        <div className="mt-4 flex min-w-0 flex-wrap gap-1.5 border-t border-[#0A0A0A]/10 pt-4">
          <FlagButton
            active={article.is_featured}
            label="Featured"
            icon={<Star className="h-3 w-3" />}
            onClick={() => onToggle(article, "is_featured")}
            disabled={updating}
          />

          <FlagButton
            active={article.is_trending}
            label="Trending"
            icon={<Flame className="h-3 w-3" />}
            onClick={() => onToggle(article, "is_trending")}
            disabled={updating}
          />

          <FlagButton
            active={article.is_daily}
            label="Daily Angle"
            icon={<CircleDot className="h-3 w-3" />}
            onClick={() => onToggle(article, "is_daily")}
            disabled={updating}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#0A0A0A]/10 pt-4">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#999999]">
              Category
            </p>

            <p className="mt-1 truncate text-xs font-semibold text-[#555555]">
              {categoryName}
            </p>

            {subcategoryNames.length > 0 && (
              <p className="mt-1 truncate text-[10px] text-[#999999]">
                {subcategoryNames.join(", ")}
              </p>
            )}
          </div>

          <div className="min-w-0 text-right">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#999999]">
              Views
            </p>

            <div className="mt-1 flex items-center justify-end gap-1 text-xs font-semibold text-[#555555]">
              <Eye className="h-3.5 w-3.5" />
              {formatViews(article.views)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-[#0A0A0A]/10 bg-[#FAF9F6] p-3 sm:flex sm:flex-wrap">
        <Link
          href={`/admin/articles/${article.id}/edit`}
          className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] sm:flex-1"
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" />
          Edit
        </Link>

        {article.status === "published" && (
          <Link
            href={`/story/${article.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] sm:flex-1"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            View
          </Link>
        )}

        {article.status === "scheduled" && (
          <>
            <ActionTextButton
              disabled={updating}
              onClick={() => onStatusChange(article, "published")}
            >
              {updating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Publish
            </ActionTextButton>

            <ActionTextButton
              disabled={updating}
              onClick={() => onStatusChange(article, "draft")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Draft
            </ActionTextButton>
          </>
        )}

        {article.status === "published" && (
          <ActionTextButton
            disabled={updating}
            onClick={() => onArchive(article)}
          >
            {updating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Archive className="h-3.5 w-3.5" />
            )}
            Archive
          </ActionTextButton>
        )}

        {article.status === "archived" && (
          <ActionTextButton
            disabled={deleting}
            onClick={() => onDelete(article)}
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            Delete
          </ActionTextButton>
        )}
      </div>
    </article>
  );
}

/* ==================================================
   SHARED UI COMPONENTS
================================================== */

function ArticleThumbnail({
  src,
  title,
  mobile = false,
}: {
  src: string | null;
  title: string;
  mobile?: boolean;
}) {
  const size = mobile
    ? "h-16 w-20 sm:h-20 sm:w-24"
    : "h-12 w-16";

  if (src) {
    return (
      <img
        src={src}
        alt={`${title} cover`}
        loading="lazy"
        className={`${size} shrink-0 bg-[#F7F5F0] object-cover`}
      />
    );
  }

  return (
    <div
      className={`flex ${size} shrink-0 items-center justify-center bg-[#F7F5F0]`}
    >
      <FileText className="h-5 w-5 text-[#888888]" />
    </div>
  );
}

function PublicationInfo({
  label,
  date,
  scheduled = false,
}: {
  label: string;
  date: string;
  scheduled?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      {scheduled && (
        <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F22B2B]" />
      )}

      <div className="min-w-0">
        <p className="text-xs font-bold text-[#0A0A0A]">
          {label}
        </p>

        <p className="mt-1 break-words text-[11px] text-[#777777]">
          {formatDate(date)}
        </p>
      </div>
    </div>
  );
}

function ActionIconButton({
  children,
  title,
  disabled,
  onClick,
}: {
  children: ReactNode;
  title: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function ActionTextButton({
  children,
  disabled,
  onClick,
}: {
  children: ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function formatViews(value: number | null): string {
  const safeValue = Number.isFinite(value) ? Number(value) : 0;

  return safeValue.toLocaleString("en-IN");
}

/* ==================================================
   FLAG BUTTON
================================================== */

function FlagButton({
  active,
  label,
  icon,
  onClick,
  disabled,
}: {
  active: boolean;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={`${active ? "Remove" : "Set"} ${label}`}
      aria-pressed={active}
      className={`inline-flex min-w-0 items-center gap-1 border px-2 py-1 text-[8px] font-bold uppercase tracking-[0.05em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:px-2.5 sm:text-[9px] sm:tracking-[0.08em] ${
        active
          ? "border-[#F22B2B]/30 bg-[#F22B2B]/5 text-[#C21F1F]"
          : "border-[#0A0A0A]/10 bg-white text-[#999999] hover:border-[#0A0A0A]/25 hover:text-[#555555]"
      }`}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

/* ==================================================
   STATUS BADGE
================================================== */

function StatusBadge({
  status,
}: {
  status: ArticleStatus;
}) {
  const styles: Record<ArticleStatus, string> = {
    published:
      "border-[#F22B2B]/30 bg-[#F22B2B]/5 text-[#C21F1F]",

    scheduled:
      "border-[#0A0A0A]/20 bg-[#0A0A0A]/5 text-[#0A0A0A]",

    draft:
      "border-[#0A0A0A]/15 bg-[#F7F5F0] text-[#555555]",

    archived:
      "border-[#888888]/20 bg-[#888888]/5 text-[#777777]",
  };

  return (
    <span
      className={`inline-flex max-w-full border px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] sm:px-2.5 sm:text-[10px] sm:tracking-[0.1em] ${styles[status]}`}
    >
      {status}
    </span>
  );
}

/* ==================================================
   EMPTY STATE
================================================== */

function EmptyState({
  hasFilters,
}: {
  hasFilters: boolean;
}) {
  return (
    <div className="flex min-h-[240px] w-full min-w-0 flex-col items-center justify-center border border-[#0A0A0A]/10 bg-white px-5 py-10 text-center md:min-h-[260px]">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-[#0A0A0A]/10 bg-[#F7F5F0] sm:h-14 sm:w-14">
        <FileText className="h-5 w-5 text-[#F22B2B]" />
      </div>

      <h3 className="mt-4 text-base font-bold text-[#0A0A0A] sm:mt-5 sm:text-lg">
        No articles found
      </h3>

      <p className="mt-2 max-w-[280px] text-xs leading-5 text-[#666666] sm:max-w-sm sm:text-sm">
        {hasFilters
          ? "Try a different search term or clear the filters."
          : "Create your first article to start building the publication."}
      </p>

      {!hasFilters && (
        <Link
          href="/admin/articles/new"
          className="mt-5 flex h-10 items-center gap-2 bg-[#0A0A0A] px-4 text-xs font-bold text-white transition-colors hover:bg-[#F22B2B] sm:h-11 sm:px-5 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Create Article
        </Link>
      )}
    </div>
  );
}
