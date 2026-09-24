"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  Archive,
  ExternalLink,
  FileImage,
  Pencil,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

/* =========================================================
   TYPES
========================================================= */

type Category = {
  id: string;
  name: string;
};

type Author = {
  id: string;
  name: string;
};

type PhotoStory = {
  id: string;

  title: string;
  slug: string;

  subtitle?: string | null;
  excerpt?: string | null;

  category_id?: string | null;
  author_id?: string | null;

  reading_time?: number | null;

  cover_image_url?: string | null;

  status:
    | "draft"
    | "scheduled"
    | "published"
    | "archived";

  published_at?: string | null;
  scheduled_at?: string | null;

  updated_at?: string | null;

  is_featured?: boolean | null;
  is_trending?: boolean | null;
  is_daily?: boolean | null;

  photo_count?: number | null;

  categories?:
    | Category
    | Category[]
    | null;

  authors?:
    | Author
    | Author[]
    | null;
};

type Props = {
  stories: PhotoStory[];
  categories: Category[];
  authors: Author[];
};

type StatusFilter =
  | "all"
  | "published"
  | "scheduled"
  | "draft"
  | "archived";

/* =========================================================
   MAIN
========================================================= */

export default function PhotoStoryList({
  stories,
  categories,
  authors,
}: Props) {
  const supabase = createClient();

  const [storyList, setStoryList] =
    useState<PhotoStory[]>(stories);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [categoryFilter, setCategoryFilter] =
    useState("all");

  const [authorFilter, setAuthorFilter] =
    useState("all");

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  /* =======================================================
     FILTER
  ======================================================= */

  const filteredStories = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    return storyList.filter((story) => {
      const categoryName =
        getRelationName(
          story.categories
        );

      const authorName =
        getRelationName(
          story.authors
        );

      const matchesSearch =
        !query ||
        story.title
          .toLowerCase()
          .includes(query) ||
        story.slug
          .toLowerCase()
          .includes(query) ||
        categoryName
          .toLowerCase()
          .includes(query) ||
        authorName
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        story.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        story.category_id ===
          categoryFilter;

      const matchesAuthor =
        authorFilter === "all" ||
        story.author_id === authorFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesAuthor
      );
    });
  }, [
    storyList,
    search,
    statusFilter,
    categoryFilter,
    authorFilter,
  ]);

  /* =======================================================
     COUNTS
  ======================================================= */

  const publishedCount =
    storyList.filter(
      (story) =>
        story.status === "published"
    ).length;

  const scheduledCount =
    storyList.filter(
      (story) =>
        story.status === "scheduled"
    ).length;

  const draftCount =
    storyList.filter(
      (story) =>
        story.status === "draft"
    ).length;

  const archivedCount =
    storyList.filter(
      (story) =>
        story.status === "archived"
    ).length;

  /* =======================================================
     ARCHIVE
  ======================================================= */

  async function archiveStory(
    story: PhotoStory
  ) {
    const confirmed =
      window.confirm(
        `Archive "${story.title}"?\n\nThis story will remain in the Photo Stories archive and will no longer be treated as published.`
      );

    if (!confirmed) {
      return;
    }

    setUpdatingId(story.id);

    const { error } =
      await supabase
        .from("articles")
        .update({
          status: "archived",
          published_at: null,
          scheduled_at: null,
        })
        .eq("id", story.id);

    if (error) {
      console.error(
        "Photo story archive error:",
        error
      );

      window.alert(
        "Could not archive this photo story. Please try again."
      );

      setUpdatingId(null);
      return;
    }

    setStoryList((current) =>
      current.map((item) =>
        item.id === story.id
          ? {
              ...item,
              status: "archived",
              published_at: null,
              scheduled_at: null,
            }
          : item
      )
    );

    setUpdatingId(null);
  }

  /* =======================================================
     RESTORE
  ======================================================= */

  async function restoreStory(
    story: PhotoStory
  ) {
    const confirmed =
      window.confirm(
        `Restore "${story.title}"?\n\nThe story will be moved back to Draft status.`
      );

    if (!confirmed) {
      return;
    }

    setUpdatingId(story.id);

    const { error } =
      await supabase
        .from("articles")
        .update({
          status: "draft",
          published_at: null,
          scheduled_at: null,
        })
        .eq("id", story.id);

    if (error) {
      console.error(
        "Photo story restore error:",
        error
      );

      window.alert(
        "Could not restore this photo story. Please try again."
      );

      setUpdatingId(null);
      return;
    }

    setStoryList((current) =>
      current.map((item) =>
        item.id === story.id
          ? {
              ...item,
              status: "draft",
              published_at: null,
              scheduled_at: null,
            }
          : item
      )
    );

    setUpdatingId(null);
  }

  /* =======================================================
     CLEAR FILTERS
  ======================================================= */

  const hasFilters =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    authorFilter !== "all";

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setAuthorFilter("all");
  }

  return (
    <div className="min-w-0 overflow-x-hidden">

      {/* =================================================
          QUICK STATS
      ================================================= */}

      <div className="grid grid-cols-2 border border-[#0A0A0A]/10 bg-white sm:grid-cols-5">

        <MiniStat
          label="Total"
          value={storyList.length}
          borderRight
          borderBottom
        />

        <MiniStat
          label="Published"
          value={publishedCount}
          borderRight
          borderBottom
        />

        <MiniStat
          label="Scheduled"
          value={scheduledCount}
          borderRight
          borderBottom
        />

        <MiniStat
          label="Drafts"
          value={draftCount}
          borderRight
        />

        <MiniStat
          label="Archived"
          value={archivedCount}
        />
      </div>

      {/* =================================================
          TOOLBAR
      ================================================= */}

      <section className="mt-4 border border-[#0A0A0A]/10 bg-white">

        <div className="p-3 sm:p-4">

          <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            {/* SEARCH */}

            <div className="relative min-w-0 flex-1 lg:max-w-[460px]">

              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search photo stories..."
                className="h-10 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] pl-9 pr-9 text-xs font-medium outline-none placeholder:text-[#999] focus:border-[#0A0A0A]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() =>
                    setSearch("")
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#888] hover:text-[#F22B2B]"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* FILTERS */}

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex">

              <FilterSelect
                value={statusFilter}
                onChange={(value) =>
                  setStatusFilter(
                    value as StatusFilter
                  )
                }
                label="Status"
              >
                <option value="all">
                  All Status
                </option>

                <option value="published">
                  Published
                </option>

                <option value="scheduled">
                  Scheduled
                </option>

                <option value="draft">
                  Draft
                </option>

                <option value="archived">
                  Archived
                </option>
              </FilterSelect>

              <FilterSelect
                value={categoryFilter}
                onChange={setCategoryFilter}
                label="Category"
              >
                <option value="all">
                  All Categories
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  )
                )}
              </FilterSelect>

              <FilterSelect
                value={authorFilter}
                onChange={setAuthorFilter}
                label="Author"
              >
                <option value="all">
                  All Authors
                </option>

                {authors.map((author) => (
                  <option
                    key={author.id}
                    value={author.id}
                  >
                    {author.name}
                  </option>
                ))}
              </FilterSelect>
            </div>
          </div>

          {/* SUMMARY */}

          <div className="mt-3 flex items-center justify-between gap-3">

            <div className="flex min-w-0 items-center gap-2">

              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#F22B2B]" />

              <p className="truncate text-[9px] font-black uppercase tracking-[0.14em] text-[#888]">
                Showing{" "}
                <span className="text-[#0A0A0A]">
                  {filteredStories.length}
                </span>{" "}
                of{" "}
                <span className="text-[#0A0A0A]">
                  {storyList.length}
                </span>
              </p>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 text-[9px] font-black uppercase tracking-[0.14em] text-[#F22B2B] hover:text-[#0A0A0A]"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* =================================================
          DESKTOP
      ================================================= */}

      <section className="mt-4 hidden overflow-hidden border border-[#0A0A0A]/10 bg-white md:block">

        {/* HEADER */}

        <div className="grid grid-cols-[minmax(0,2.2fr)_105px_135px_150px_145px] items-center gap-3 border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-3 py-2.5">

          <HeaderCell>
            Photo Story
          </HeaderCell>

          <HeaderCell>
            Status
          </HeaderCell>

          <HeaderCell>
            Category
          </HeaderCell>

          <HeaderCell>
            Publication
          </HeaderCell>

          <HeaderCell align="right">
            Actions
          </HeaderCell>
        </div>

        {filteredStories.length > 0 ? (
          filteredStories.map(
            (story) => (
              <DesktopStoryRow
                key={story.id}
                story={story}
                updating={
                  updatingId === story.id
                }
                onArchive={archiveStory}
                onRestore={restoreStory}
              />
            )
          )
        ) : (
          <EmptyState
            hasFilters={hasFilters}
            onClear={clearFilters}
          />
        )}
      </section>

      {/* =================================================
          MOBILE
      ================================================= */}

      <section className="mt-4 space-y-2 md:hidden">

        {filteredStories.length > 0 ? (
          filteredStories.map(
            (story) => (
              <MobileStoryCard
                key={story.id}
                story={story}
                updating={
                  updatingId === story.id
                }
                onArchive={archiveStory}
                onRestore={restoreStory}
              />
            )
          )
        ) : (
          <div className="border border-[#0A0A0A]/10 bg-white">
            <EmptyState
              hasFilters={hasFilters}
              onClear={clearFilters}
            />
          </div>
        )}
      </section>
    </div>
  );
}

/* =========================================================
   DESKTOP ROW
========================================================= */

function DesktopStoryRow({
  story,
  updating,
  onArchive,
  onRestore,
}: {
  story: PhotoStory;
  updating: boolean;
  onArchive: (
    story: PhotoStory
  ) => void;
  onRestore: (
    story: PhotoStory
  ) => void;
}) {
  const categoryName =
    getRelationName(
      story.categories
    ) || "Uncategorized";

  const authorName =
    getRelationName(
      story.authors
    ) || "Editorial Desk";

  const publicationDate =
    story.status === "scheduled"
      ? story.scheduled_at
      : story.status === "published"
        ? story.published_at
        : null;

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,2.2fr)_105px_135px_150px_145px] items-center gap-3 border-b border-[#0A0A0A]/10 px-3 py-3 transition-colors last:border-b-0 hover:bg-[#FAF9F6]">

      {/* STORY */}

      <div className="min-w-0">

        <div className="flex min-w-0 items-center gap-3">

          <StoryImage
            src={
              story.cover_image_url
            }
            alt={story.title}
            className="h-12 w-[72px]"
          />

          <div className="min-w-0 flex-1">

            <Link
              href={`/admin/photo-stories/${story.id}/edit`}
              className="block truncate text-sm font-black tracking-[-0.02em] hover:text-[#F22B2B]"
            >
              {story.title}
            </Link>

            <div className="mt-1 flex min-w-0 items-center gap-2">

              <span className="max-w-[130px] truncate text-[10px] text-[#888]">
                {authorName}
              </span>

              <span className="text-[#CCC]">
                •
              </span>

              <span className="shrink-0 text-[10px] text-[#888]">
                {story.photo_count ?? 0}{" "}
                {story.photo_count === 1
                  ? "photo"
                  : "photos"}
              </span>

              <span className="hidden text-[#CCC] xl:inline">
                •
              </span>

              <span className="hidden text-[10px] text-[#888] xl:inline">
                {story.reading_time ||
                  1}{" "}
                min
              </span>
            </div>

            {/* FLAGS */}

            <div className="mt-1.5 flex flex-wrap gap-1.5">

              {story.is_featured && (
                <Flag label="Featured" />
              )}

              {story.is_trending && (
                <Flag label="Trending" />
              )}

              {story.is_daily && (
                <Flag label="Daily" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* STATUS */}

      <div>
        <StatusBadge
          status={story.status}
        />
      </div>

      {/* CATEGORY */}

      <div className="min-w-0">

        <p className="truncate text-xs font-semibold text-[#444]">
          {categoryName}
        </p>

        <p className="mt-1 truncate text-[9px] uppercase tracking-[0.1em] text-[#999]">
          {story.photo_count ?? 0}{" "}
          photos
        </p>
      </div>

      {/* PUBLICATION */}

      <div className="min-w-0">

        {publicationDate ? (
          <>
            <p className="truncate text-[11px] font-semibold text-[#333]">
              {formatDate(
                publicationDate
              )}
            </p>

            <p className="mt-1 text-[8px] font-black uppercase tracking-[0.12em] text-[#999]">
              {story.status ===
              "scheduled"
                ? "Scheduled"
                : "Published"}
            </p>
          </>
        ) : (
          <span className="text-[10px] text-[#AAA]">
            —
          </span>
        )}
      </div>

      {/* ACTIONS */}

      <div className="flex items-center justify-end gap-1">

        <ActionButton
          href={`/admin/photo-stories/${story.id}/edit`}
          label="Edit"
          icon={
            <Pencil className="h-3.5 w-3.5" />
          }
        />

        {story.status ===
          "published" && (
          <ActionButton
            href={`/story/${story.slug}`}
            label="View"
            icon={
              <ExternalLink className="h-3.5 w-3.5" />
            }
            target="_blank"
          />
        )}

        {story.status !==
          "archived" ? (
          <button
            type="button"
            onClick={() =>
              onArchive(story)
            }
            disabled={updating}
            title="Archive"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0A0A0A]/15 text-[#777] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Archive className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onRestore(story)
            }
            disabled={updating}
            title="Restore to Draft"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0A0A0A]/15 text-[#777] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   MOBILE CARD
========================================================= */

function MobileStoryCard({
  story,
  updating,
  onArchive,
  onRestore,
}: {
  story: PhotoStory;
  updating: boolean;
  onArchive: (
    story: PhotoStory
  ) => void;
  onRestore: (
    story: PhotoStory
  ) => void;
}) {
  const categoryName =
    getRelationName(
      story.categories
    ) || "Uncategorized";

  const authorName =
    getRelationName(
      story.authors
    ) || "Editorial Desk";

  const publicationDate =
    story.status === "scheduled"
      ? story.scheduled_at
      : story.status === "published"
        ? story.published_at
        : null;

  return (
    <article className="min-w-0 border border-[#0A0A0A]/10 bg-white p-2.5">

      {/* TOP */}

      <div className="flex min-w-0 gap-2.5">

        <StoryImage
          src={
            story.cover_image_url
          }
          alt={story.title}
          className="h-12 w-[64px]"
        />

        <div className="min-w-0 flex-1">

          <div className="flex min-w-0 items-start justify-between gap-2">

            <Link
              href={`/admin/photo-stories/${story.id}/edit`}
              className="line-clamp-2 min-w-0 text-[12px] font-black leading-[1.35] hover:text-[#F22B2B]"
            >
              {story.title}
            </Link>

            <StatusBadge
              status={story.status}
              compact
            />
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5">

            <span className="max-w-[110px] truncate text-[9px] text-[#888]">
              {authorName}
            </span>

            <span className="text-[#CCC]">
              •
            </span>

            <span className="text-[9px] text-[#888]">
              {story.photo_count ?? 0}{" "}
              photos
            </span>

            <span className="text-[#CCC]">
              •
            </span>

            <span className="text-[9px] text-[#888]">
              {story.reading_time ||
                1}{" "}
              min
            </span>
          </div>
        </div>
      </div>

      {/* META */}

      <div className="mt-2.5 flex min-w-0 items-center justify-between gap-2 border-t border-[#0A0A0A]/10 pt-2.5">

        <div className="min-w-0">

          <p className="truncate text-[9px] font-black uppercase tracking-[0.1em] text-[#777]">
            {categoryName}
          </p>

          {publicationDate && (
            <p className="mt-0.5 truncate text-[9px] text-[#999]">
              {story.status ===
              "scheduled"
                ? "Scheduled · "
                : "Published · "}
              {formatDate(
                publicationDate
              )}
            </p>
          )}
        </div>

        {/* ACTIONS */}

        <div className="flex shrink-0 items-center gap-1">

          <ActionButton
            href={`/admin/photo-stories/${story.id}/edit`}
            label="Edit"
            icon={
              <Pencil className="h-3 w-3" />
            }
            compact
          />

          {story.status ===
            "published" && (
            <ActionButton
              href={`/story/${story.slug}`}
              label="View"
              icon={
                <ExternalLink className="h-3 w-3" />
              }
              target="_blank"
              compact
            />
          )}

          {story.status !==
            "archived" ? (
            <button
              type="button"
              onClick={() =>
                onArchive(story)
              }
              disabled={updating}
              title="Archive"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[#0A0A0A]/15 text-[#777] hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white disabled:opacity-40"
            >
              <Archive className="h-3 w-3" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onRestore(story)
              }
              disabled={updating}
              title="Restore to Draft"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[#0A0A0A]/15 text-[#777] hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* FLAGS */}

      {(story.is_featured ||
        story.is_trending ||
        story.is_daily) && (
        <div className="mt-2 flex flex-wrap gap-1.5">

          {story.is_featured && (
            <Flag label="Featured" />
          )}

          {story.is_trending && (
            <Flag label="Trending" />
          )}

          {story.is_daily && (
            <Flag label="Daily" />
          )}
        </div>
      )}
    </article>
  );
}

/* =========================================================
   IMAGE
========================================================= */

function StoryImage({
  src,
  alt,
  className = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#F1EEE7] ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <FileImage className="h-4 w-4 text-[#999]" />
        </div>
      )}
    </div>
  );
}

/* =========================================================
   STATUS
========================================================= */

function StatusBadge({
  status,
  compact = false,
}: {
  status: PhotoStory["status"];
  compact?: boolean;
}) {
  const styles = {
    published:
      "border-[#F22B2B]/30 bg-[#F22B2B]/5 text-[#C21F1F]",

    scheduled:
      "border-[#0A0A0A]/15 bg-[#F7F5F0] text-[#444]",

    draft:
      "border-[#0A0A0A]/10 bg-[#F7F5F0] text-[#666]",

    archived:
      "border-[#888]/20 bg-[#888]/5 text-[#777]",
  };

  return (
    <span
      className={[
        "inline-flex shrink-0 items-center border font-black uppercase tracking-[0.1em]",
        compact
          ? "px-1.5 py-1 text-[7px]"
          : "px-2 py-1 text-[8px]",
        styles[status],
      ].join(" ")}
    >
      <span
        className={[
          "mr-1 h-1 w-1 shrink-0",
          status === "published"
            ? "bg-[#F22B2B]"
            : "bg-[#888]",
        ].join(" ")}
      />

      {status}
    </span>
  );
}

/* =========================================================
   FILTER
========================================================= */

function FilterSelect({
  value,
  onChange,
  label,
  children,
}: {
  value: string;
  onChange: (
    value: string
  ) => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-w-0">

      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        aria-label={label}
        className="h-10 w-full appearance-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 pr-7 text-[10px] font-black uppercase tracking-[0.08em] text-[#333] outline-none focus:border-[#0A0A0A] lg:w-[132px]"
      >
        {children}
      </select>

      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[8px] text-[#888]">
        ▼
      </span>
    </div>
  );
}

/* =========================================================
   ACTION
========================================================= */

function ActionButton({
  href,
  label,
  icon,
  target,
  compact = false,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  target?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      target={target}
      title={label}
      aria-label={label}
      className={[
        "inline-flex shrink-0 items-center justify-center border border-[#0A0A0A]/15 text-[#666] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white",
        compact
          ? "h-7 w-7"
          : "h-8 w-8",
      ].join(" ")}
    >
      {icon}
    </Link>
  );
}

/* =========================================================
   FLAG
========================================================= */

function Flag({
  label,
}: {
  label: string;
}) {
  return (
    <span className="inline-flex items-center border border-[#0A0A0A]/10 bg-[#F7F5F0] px-1.5 py-0.5 text-[7px] font-black uppercase tracking-[0.08em] text-[#666]">
      <span className="mr-1 h-1 w-1 bg-[#F22B2B]" />
      {label}
    </span>
  );
}

/* =========================================================
   HEADER
========================================================= */

function HeaderCell({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <span
      className={[
        "truncate text-[8px] font-black uppercase tracking-[0.16em] text-[#999]",
        align === "right"
          ? "text-right"
          : "text-left",
      ].join(" ")}
    >
      {children}
    </span>
  );
}

/* =========================================================
   MINI STAT
========================================================= */

function MiniStat({
  label,
  value,
  borderRight = false,
  borderBottom = false,
}: {
  label: string;
  value: number;
  borderRight?: boolean;
  borderBottom?: boolean;
}) {
  return (
    <div
      className={[
        "min-w-0 px-3 py-3 sm:px-4",
        borderRight
          ? "border-r border-[#0A0A0A]/10"
          : "",
        borderBottom
          ? "border-b border-[#0A0A0A]/10 sm:border-b-0"
          : "",
      ].join(" ")}
    >
      <p className="truncate text-[8px] font-black uppercase tracking-[0.14em] text-[#999]">
        {label}
      </p>

      <p className="mt-1 text-xl font-black tracking-[-0.04em] sm:text-2xl">
        {value.toLocaleString(
          "en-IN"
        )}
      </p>
    </div>
  );
}

/* =========================================================
   EMPTY
========================================================= */

function EmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="px-5 py-14 text-center">

      <FileImage className="mx-auto h-8 w-8 text-[#F22B2B]" />

      <h3 className="mt-4 text-sm font-black">
        {hasFilters
          ? "No matching photo stories"
          : "No Photo Stories yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#777]">
        {hasFilters
          ? "Try changing your search or filters."
          : "Create your first dedicated Photo Story."}
      </p>

      {hasFilters ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 border border-[#0A0A0A]/15 px-4 py-2.5 text-[9px] font-black uppercase tracking-[0.12em] hover:bg-[#0A0A0A] hover:text-white"
        >
          Clear Filters
        </button>
      ) : (
        <Link
          href="/admin/articles/new/photo-story"
          className="mt-5 inline-flex bg-[#0A0A0A] px-4 py-2.5 text-[9px] font-black uppercase tracking-[0.12em] text-white hover:bg-[#F22B2B]"
        >
          Create Photo Story
        </Link>
      )}
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function getRelationName(
  relation:
    | {
        name: string;
      }
    | {
        name: string;
      }[]
    | null
    | undefined
) {
  if (!relation) {
    return "";
  }

  if (Array.isArray(relation)) {
    return relation[0]?.name || "";
  }

  return relation.name || "";
}

function formatDate(
  value: string | null | undefined
) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  ).format(date);
}