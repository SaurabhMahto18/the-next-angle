
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

/* ==================================================
   TYPES
================================================== */

type Relation = {
  name: string;
  slug: string;
};

type Article = {
  id: string;
  title: string;
  slug: string;

  status:
    | "draft"
    | "scheduled"
    | "published"
    | "archived";

  published_at: string | null;
  scheduled_at: string | null;

  created_at: string;
  updated_at?: string | null;

  views: number;
  reading_time: number | null;

  is_featured: boolean;
  is_trending: boolean;
  is_daily: boolean;

  cover_image_url: string | null;

  categories: Relation | Relation[] | null;
  authors: Relation | Relation[] | null;
};

type ArticleStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

type StatusFilter =
  | "all"
  | ArticleStatus;

type FlagField =
  | "is_featured"
  | "is_trending"
  | "is_daily";

type ArticleTableProps = {
  articles: Article[];
};

const ARTICLES_PER_PAGE = 10;

/* ==================================================
   MAIN COMPONENT
================================================== */

export default function ArticleTable({
  articles,
}: ArticleTableProps) {
  const supabase = createClient();

  const [articleList, setArticleList] =
    useState<Article[]>(articles);

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState<StatusFilter>("all");

  const [category, setCategory] =
    useState("all");

  const [author, setAuthor] =
    useState("all");

  const [currentPage, setCurrentPage] =
    useState(1);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  /* ==================================================
     CATEGORY OPTIONS
  ================================================== */

  const categoryOptions = useMemo(() => {
    const categories = articleList
      .map((article) =>
        getRelationName(article.categories)
      )
      .filter(
        (name): name is string =>
          Boolean(name)
      );

    return Array.from(new Set(categories)).sort(
      (a, b) => a.localeCompare(b)
    );
  }, [articleList]);

  /* ==================================================
     AUTHOR OPTIONS
  ================================================== */

  const authorOptions = useMemo(() => {
    const authors = articleList
      .map((article) =>
        getRelationName(article.authors)
      )
      .filter(
        (name): name is string =>
          Boolean(name)
      );

    return Array.from(new Set(authors)).sort(
      (a, b) => a.localeCompare(b)
    );
  }, [articleList]);

  /* ==================================================
     FILTER ARTICLES
  ================================================== */

  const filteredArticles = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return articleList.filter((article) => {
      const categoryName =
        getRelationName(article.categories) || "";

      const authorName =
        getRelationName(article.authors) || "";

      const matchesSearch =
        !searchValue ||
        article.title.toLowerCase().includes(searchValue) ||
        article.slug.toLowerCase().includes(searchValue) ||
        categoryName.toLowerCase().includes(searchValue) ||
        authorName.toLowerCase().includes(searchValue);

      const matchesStatus =
        status === "all" || article.status === status;

      const matchesCategory =
        category === "all" || categoryName === category;

      const matchesAuthor =
        author === "all" || authorName === author;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesAuthor
      );
    });
  }, [
    articleList,
    search,
    status,
    category,
    author,
  ]);

  /* ==================================================
     PAGINATION
  ================================================== */

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredArticles.length / ARTICLES_PER_PAGE
    )
  );

  // Keep current page valid after deletion or filtering.
  const safeCurrentPage = Math.min(
    currentPage,
    totalPages
  );

  const startIndex =
    (safeCurrentPage - 1) * ARTICLES_PER_PAGE;

  const endIndex = Math.min(
    startIndex + ARTICLES_PER_PAGE,
    filteredArticles.length
  );

  const paginatedArticles =
    filteredArticles.slice(startIndex, endIndex);

  function changePage(page: number) {
    setCurrentPage(
      Math.max(1, Math.min(page, totalPages))
    );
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
     UPDATE ARTICLE STATUS
  ================================================== */

  async function updateArticleStatus(
    article: Article,
    nextStatus:
      | "draft"
      | "published"
      | "archived"
  ) {
    if (updatingId) return;

    setUpdatingId(article.id);

    const now = new Date().toISOString();

    const updateData = {
      status: nextStatus,

      published_at:
        nextStatus === "published"
          ? article.published_at || now
          : null,

      scheduled_at: null,
    };

    try {
      const { error } = await supabase
        .from("articles")
        .update(updateData)
        .eq("id", article.id);

      if (error) {
        console.error(
          "FAILED TO UPDATE ARTICLE STATUS:",
          error
        );

        alert(
          `Failed to update article status.\n\n${error.message}`
        );

        return;
      }

      setArticleList((current) =>
        current.map((item) =>
          item.id === article.id
            ? {
                ...item,
                ...updateData,
              }
            : item
        )
      );
    } catch (error) {
      console.error(error);
      alert("Something went wrong while updating the article.");
    } finally {
      setUpdatingId(null);
    }
  }

  /* ==================================================
     ARCHIVE ARTICLE
  ================================================== */

  async function archiveArticle(article: Article) {
    const confirmed = window.confirm(
      `Archive "${article.title}"?\n\nThe article will remain in the Admin archive.`
    );

    if (!confirmed) return;

    await updateArticleStatus(article, "archived");
  }

  /* ==================================================
     PERMANENT DELETE
  ================================================== */

  async function permanentlyDeleteArticle(
    article: Article
  ) {
    const confirmed = window.confirm(
      `Permanently delete "${article.title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed || deletingId) return;

    setDeletingId(article.id);

    try {
      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", article.id);

      if (error) {
        console.error(
          "FAILED TO DELETE ARTICLE:",
          error
        );

        alert(
          `Failed to delete article.\n\n${error.message}`
        );

        return;
      }

      setArticleList((current) =>
        current.filter(
          (item) => item.id !== article.id
        )
      );
    } catch (error) {
      console.error(error);
      alert("Something went wrong while deleting the article.");
    } finally {
      setDeletingId(null);
    }
  }

  /* ==================================================
     TOGGLE ARTICLE FLAGS
  ================================================== */

  async function toggleArticleFlag(
    article: Article,
    field: FlagField
  ) {
    if (updatingId) return;

    setUpdatingId(article.id);

    const newValue = !article[field];

    try {
      const { error } = await supabase
        .from("articles")
        .update({
          [field]: newValue,
        })
        .eq("id", article.id);

      if (error) {
        console.error(
          `FAILED TO UPDATE ${field}:`,
          error
        );

        alert(
          `Could not update article.\n\n${error.message}`
        );

        return;
      }

      setArticleList((current) =>
        current.map((item) =>
          item.id === article.id
            ? {
                ...item,
                [field]: newValue,
              }
            : item
        )
      );
    } catch (error) {
      console.error(error);
      alert("Something went wrong while updating the article.");
    } finally {
      setUpdatingId(null);
    }
  }

  /* ==================================================
     UI
  ================================================== */

  return (
    <div className="w-full min-w-0 space-y-5 overflow-hidden px-3 py-4 sm:px-4 sm:py-6">

      {/* TOOLBAR */}

      <div className="flex w-full min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

        {/* SEARCH */}

        <div className="relative w-full min-w-0 lg:max-w-md">

          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              handleSearch(event.target.value)
            }
            placeholder="Search articles..."
            className="h-11 w-full min-w-0 border border-[#0A0A0A]/15 bg-white pl-10 pr-3 text-sm font-medium text-[#0A0A0A] outline-none transition focus:border-[#F22B2B] focus:ring-1 focus:ring-[#F22B2B] sm:h-12 sm:pl-11 sm:pr-4"
          />

        </div>

        {/* FILTERS */}

        <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-row sm:flex-wrap lg:w-auto">

          {/* STATUS */}

          <select
            value={status}
            onChange={(event) =>
              handleStatus(event.target.value as StatusFilter)
            }
            className="h-11 min-w-0 w-full border border-[#0A0A0A]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0A0A0A] outline-none focus:border-[#F22B2B] sm:h-12 sm:px-4 sm:text-sm lg:w-auto"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
            <option value="draft">Drafts</option>
            <option value="archived">Archived</option>
          </select>

          {/* CATEGORY */}

          <select
            value={category}
            onChange={(event) =>
              handleCategory(event.target.value)
            }
            className="h-11 min-w-0 w-full border border-[#0A0A0A]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0A0A0A] outline-none focus:border-[#F22B2B] sm:h-12 sm:px-4 sm:text-sm lg:w-auto lg:min-w-[170px]"
          >
            <option value="all">All Categories</option>

            {categoryOptions.map((categoryName) => (
              <option
                key={categoryName}
                value={categoryName}
              >
                {categoryName}
              </option>
            ))}
          </select>

          {/* AUTHOR */}

          <select
            value={author}
            onChange={(event) =>
              handleAuthor(event.target.value)
            }
            className="h-11 min-w-0 w-full border border-[#0A0A0A]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0A0A0A] outline-none focus:border-[#F22B2B] sm:h-12 sm:px-4 sm:text-sm lg:w-auto lg:min-w-[150px]"
          >
            <option value="all">All Authors</option>

            {authorOptions.map((authorName) => (
              <option
                key={authorName}
                value={authorName}
              >
                {authorName}
              </option>
            ))}
          </select>

          {/* NEW ARTICLE */}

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
          Showing{" "}
          {filteredArticles.length === 0 ? 0 : startIndex + 1}
          {"–"}
          {endIndex}
          {" of "}
          {filteredArticles.length} Articles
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

          <span className="text-right">
            Actions
          </span>

        </div>

        {paginatedArticles.length > 0 ? (
          paginatedArticles.map((article) => (
            <ArticleRow
              key={article.id}
              article={article}
              deleting={deletingId === article.id}
              updating={updatingId === article.id}
              onArchive={archiveArticle}
              onPermanentDelete={permanentlyDeleteArticle}
              onStatusChange={updateArticleStatus}
              onToggle={toggleArticleFlag}
            />
          ))
        ) : (
          <EmptyState hasSearch={hasActiveFilters} />
        )}

      </div>

      {/* MOBILE / TABLET CARDS */}

      <div className="grid w-full min-w-0 grid-cols-1 gap-3 md:hidden">

        {paginatedArticles.length > 0 ? (
          paginatedArticles.map((article) => (
            <MobileArticleCard
              key={article.id}
              article={article}
              deleting={deletingId === article.id}
              updating={updatingId === article.id}
              onArchive={archiveArticle}
              onPermanentDelete={permanentlyDeleteArticle}
              onStatusChange={updateArticleStatus}
              onToggle={toggleArticleFlag}
            />
          ))
        ) : (
          <EmptyState hasSearch={hasActiveFilters} />
        )}

      </div>

      {/* PAGINATION */}

      {filteredArticles.length > ARTICLES_PER_PAGE && (
        <div className="flex flex-col gap-4 border-t border-[#0A0A0A]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs font-medium text-[#777777]">
            Page {safeCurrentPage} of {totalPages}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">

            {/* PREVIOUS */}

            <button
              type="button"
              onClick={() =>
                changePage(safeCurrentPage - 1)
              }
              disabled={safeCurrentPage === 1}
              className="flex h-9 items-center gap-1 border border-[#0A0A0A]/15 px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-30"
            >
              ← Previous
            </button>

            {/* PAGE NUMBERS */}

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            )
              .filter(
                (page) =>
                  page === 1 ||
                  page === totalPages ||
                  Math.abs(page - safeCurrentPage) <= 1
              )
              .map((page, index, visiblePages) => {
                const previousPage =
                  visiblePages[index - 1];

                return (
                  <span
                    key={page}
                    className="contents"
                  >
                    {previousPage !== undefined &&
                      page - previousPage > 1 && (
                        <span className="flex h-9 w-7 items-center justify-center text-xs text-[#999999]">
                          ...
                        </span>
                      )}

                    <button
                      type="button"
                      onClick={() => changePage(page)}
                      aria-current={
                        safeCurrentPage === page
                          ? "page"
                          : undefined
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
              })}

            {/* NEXT */}

            <button
              type="button"
              onClick={() =>
                changePage(safeCurrentPage + 1)
              }
              disabled={safeCurrentPage === totalPages}
              className="flex h-9 items-center gap-1 border border-[#0A0A0A]/15 px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next →
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

/* ==================================================
   RELATION HELPER
================================================== */

function getRelationName(
  relation: Relation | Relation[] | null
): string | null {
  if (!relation) return null;

  if (Array.isArray(relation)) {
    return relation[0]?.name ?? null;
  }

  return relation.name;
}

/* ==================================================
   DESKTOP ROW
================================================== */

function ArticleRow({
  article,
  deleting,
  updating,
  onArchive,
  onPermanentDelete,
  onStatusChange,
  onToggle,
}: {
  article: Article;
  deleting: boolean;
  updating: boolean;

  onArchive: (article: Article) => void;

  onPermanentDelete: (article: Article) => void;

  onStatusChange: (
    article: Article,
    nextStatus: "draft" | "published" | "archived"
  ) => void;

  onToggle: (
    article: Article,
    field: FlagField
  ) => void;
}) {
  const categoryName =
    getRelationName(article.categories) ||
    "Uncategorized";

  const authorName =
    getRelationName(article.authors) ||
    "Unknown author";

  return (
    <div className="grid min-w-[1000px] grid-cols-[minmax(280px,2fr)_115px_135px_165px_80px_190px] items-center border-b border-[#0A0A0A]/10 px-5 py-5 transition-colors last:border-0 hover:bg-[#FAF9F6]">

      {/* ARTICLE */}

      <div className="min-w-0 pr-5">

        <div className="flex min-w-0 items-center gap-3">

          {article.cover_image_url ? (
            <img
              src={article.cover_image_url}
              alt=""
              className="h-12 w-16 shrink-0 object-cover"
            />
          ) : (
            <div className="flex h-12 w-16 shrink-0 items-center justify-center bg-[#F7F5F0]">
              <FileText className="h-4 w-4 text-[#888888]" />
            </div>
          )}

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
                onClick={() =>
                  onToggle(article, "is_featured")
                }
                disabled={updating}
              />

              <FlagButton
                active={article.is_trending}
                label="Trending"
                icon={<Flame className="h-3 w-3" />}
                onClick={() =>
                  onToggle(article, "is_trending")
                }
                disabled={updating}
              />

              <FlagButton
                active={article.is_daily}
                label="Daily Angle"
                icon={<CircleDot className="h-3 w-3" />}
                onClick={() =>
                  onToggle(article, "is_daily")
                }
                disabled={updating}
              />

            </div>
          </div>
        </div>
      </div>

      {/* STATUS */}

      <div>
        <StatusBadge status={article.status} />
      </div>

      {/* CATEGORY */}

      <div className="truncate pr-2 text-sm font-medium text-[#555555]">
        {categoryName}
      </div>

      {/* PUBLICATION */}

      <div className="min-w-0 pr-3">

        {article.status === "scheduled" &&
        article.scheduled_at ? (
          <div className="flex items-start gap-2">

            <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F22B2B]" />

            <div className="min-w-0">

              <p className="text-xs font-bold text-[#0A0A0A]">
                Scheduled
              </p>

              <p className="mt-1 text-[11px] text-[#777777]">
                {formatDate(article.scheduled_at)}
              </p>

            </div>
          </div>
        ) : article.status === "published" &&
          article.published_at ? (
          <div>

            <p className="text-xs font-bold text-[#0A0A0A]">
              Published
            </p>

            <p className="mt-1 text-[11px] text-[#777777]">
              {formatDate(article.published_at)}
            </p>

          </div>
        ) : (
          <span className="text-xs text-[#999999]">
            —
          </span>
        )}

      </div>

      {/* VIEWS */}

      <div className="flex items-center gap-1 text-sm font-semibold text-[#555555]">
        <Eye className="h-3.5 w-3.5" />
        {article.views.toLocaleString()}
      </div>

      {/* ACTIONS */}

      <div className="flex justify-end gap-2">

        <Link
          href={`/admin/articles/${article.id}/edit`}
          className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
          title="Edit article"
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
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        )}

        {article.status === "scheduled" && (
          <>
            <button
              type="button"
              onClick={() =>
                onStatusChange(article, "published")
              }
              disabled={updating}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-50"
              title="Publish now"
            >
              {updating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onStatusChange(article, "draft")
              }
              disabled={updating}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-50"
              title="Move to draft"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </>
        )}

        {article.status === "published" && (
          <button
            type="button"
            onClick={() => onArchive(article)}
            disabled={updating}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#777777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-50"
            title="Archive article"
          >
            {updating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Archive className="h-4 w-4" />
            )}
          </button>
        )}

        {article.status === "archived" && (
          <button
            type="button"
            onClick={() =>
              onPermanentDelete(article)
            }
            disabled={deleting}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 text-[#777777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-50"
            title="Permanently delete"
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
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
  onPermanentDelete,
  onStatusChange,
  onToggle,
}: {
  article: Article;
  deleting: boolean;
  updating: boolean;

  onArchive: (article: Article) => void;

  onPermanentDelete: (article: Article) => void;

  onStatusChange: (
    article: Article,
    nextStatus: "draft" | "published" | "archived"
  ) => void;

  onToggle: (
    article: Article,
    field: FlagField
  ) => void;
}) {
  const categoryName =
    getRelationName(article.categories) ||
    "Uncategorized";

  const authorName =
    getRelationName(article.authors) ||
    "Unknown author";

  return (
    <article className="w-full min-w-0 overflow-hidden border border-[#0A0A0A]/10 bg-white">

      {/* TOP */}

      <div className="p-4 sm:p-5">

        <div className="flex min-w-0 gap-3 sm:gap-4">

          {article.cover_image_url ? (
            <img
              src={article.cover_image_url}
              alt=""
              className="h-16 w-20 shrink-0 object-cover sm:h-20 sm:w-24"
            />
          ) : (
            <div className="flex h-16 w-20 shrink-0 items-center justify-center bg-[#F7F5F0] sm:h-20 sm:w-24">
              <FileText className="h-5 w-5 text-[#888888]" />
            </div>
          )}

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

        {/* PUBLICATION INFO */}

        {(article.status === "scheduled" ||
          article.status === "published") && (
          <div className="mt-4 border-t border-[#0A0A0A]/10 pt-4">

            {article.status === "scheduled" &&
            article.scheduled_at ? (
              <div className="flex min-w-0 items-start gap-2">

                <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F22B2B]" />

                <div className="min-w-0">

                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#999999]">
                    Scheduled For
                  </p>

                  <p className="mt-1 break-words text-xs font-bold text-[#0A0A0A]">
                    {formatDate(article.scheduled_at)}
                  </p>

                </div>
              </div>
            ) : article.status === "published" &&
              article.published_at ? (
              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#999999]">
                  Published
                </p>

                <p className="mt-1 text-xs font-bold text-[#0A0A0A]">
                  {formatDate(article.published_at)}
                </p>

              </div>
            ) : null}

          </div>
        )}

        {/* FLAGS */}

        <div className="mt-4 flex min-w-0 flex-wrap gap-1.5 border-t border-[#0A0A0A]/10 pt-4">

          <FlagButton
            active={article.is_featured}
            label="Featured"
            icon={<Star className="h-3 w-3 shrink-0" />}
            onClick={() =>
              onToggle(article, "is_featured")
            }
            disabled={updating}
          />

          <FlagButton
            active={article.is_trending}
            label="Trending"
            icon={<Flame className="h-3 w-3 shrink-0" />}
            onClick={() =>
              onToggle(article, "is_trending")
            }
            disabled={updating}
          />

          <FlagButton
            active={article.is_daily}
            label="Daily Angle"
            icon={<CircleDot className="h-3 w-3 shrink-0" />}
            onClick={() =>
              onToggle(article, "is_daily")
            }
            disabled={updating}
          />

        </div>

        {/* META */}

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#0A0A0A]/10 pt-4">

          <div className="min-w-0">

            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#999999]">
              Category
            </p>

            <p className="mt-1 truncate text-xs font-semibold text-[#555555]">
              {categoryName}
            </p>

          </div>

          <div className="min-w-0 text-right">

            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#999999]">
              Views
            </p>

            <div className="mt-1 flex items-center justify-end gap-1 text-xs font-semibold text-[#555555]">
              <Eye className="h-3.5 w-3.5" />
              {article.views.toLocaleString()}
            </div>

          </div>
        </div>

      </div>

      {/* ACTIONS */}

      <div className="grid grid-cols-2 gap-2 border-t border-[#0A0A0A]/10 bg-[#FAF9F6] p-3 sm:flex sm:flex-wrap">

        {/* EDIT */}

        <Link
          href={`/admin/articles/${article.id}/edit`}
          className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#0A0A0A] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] sm:flex-1"
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" />
          Edit
        </Link>

        {/* VIEW */}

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

        {/* SCHEDULED → PUBLISH */}

        {article.status === "scheduled" && (
          <button
            type="button"
            onClick={() =>
              onStatusChange(article, "published")
            }
            disabled={updating}
            className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Publish
          </button>
        )}

        {/* SCHEDULED → DRAFT */}

        {article.status === "scheduled" && (
          <button
            type="button"
            onClick={() =>
              onStatusChange(article, "draft")
            }
            disabled={updating}
            className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            Draft
          </button>
        )}

        {/* PUBLISHED → ARCHIVE */}

        {article.status === "published" && (
          <button
            type="button"
            onClick={() => onArchive(article)}
            disabled={updating}
            className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#555555] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Archive className="h-3.5 w-3.5" />
            )}
            Archive
          </button>
        )}

        {/* ARCHIVED → DELETE */}

        {article.status === "archived" && (
          <button
            type="button"
            onClick={() =>
              onPermanentDelete(article)
            }
            disabled={deleting}
            className="flex h-10 min-w-0 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-xs font-bold text-[#777777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            Delete
          </button>
        )}

      </div>
    </article>
  );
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
      className={`inline-flex min-w-0 items-center gap-1 border px-2 py-1 text-[8px] font-bold uppercase tracking-[0.05em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:px-2.5 sm:text-[9px] sm:tracking-[0.08em] ${
        active
          ? "border-[#F22B2B]/30 bg-[#F22B2B]/5 text-[#C21F1F]"
          : "border-[#0A0A0A]/10 bg-white text-[#999999] hover:border-[#0A0A0A]/25 hover:text-[#555555]"
      }`}
    >
      {icon}

      <span className="truncate">
        {label}
      </span>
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
   DATE FORMAT
================================================== */

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

/* ==================================================
   EMPTY STATE
================================================== */

function EmptyState({
  hasSearch,
}: {
  hasSearch: boolean;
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
        {hasSearch
          ? "Try a different search term or clear the filters."
          : "Create your first article to start building the publication."}
      </p>

      {!hasSearch && (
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
