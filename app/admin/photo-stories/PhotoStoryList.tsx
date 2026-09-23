"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Edit3,
  Image as ImageIcon,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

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
  subtitle: string | null;
  excerpt: string | null;
  category_id: string | null;
  author_id: string | null;
  reading_time: number | null;
  cover_image_url: string | null;
  status: string;
  published_at: string | null;
  scheduled_at: string | null;
  updated_at: string | null;
  is_featured: boolean;
  is_trending: boolean;
  is_daily: boolean;
  is_photo_story: boolean;
  category_name: string;
  author_name: string;
};

type Props = {
  stories: PhotoStory[];
  categories: Category[];
  authors: Author[];
};

export default function PhotoStoryList({
  stories,
  categories,
  authors,
}: Props) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [author, setAuthor] = useState("all");

  const filteredStories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return stories.filter((story) => {
      const matchesSearch =
        !query ||
        story.title.toLowerCase().includes(query) ||
        story.slug.toLowerCase().includes(query) ||
        story.category_name
          .toLowerCase()
          .includes(query) ||
        story.author_name
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        status === "all" || story.status === status;

      const matchesCategory =
        category === "all" ||
        story.category_id === category;

      const matchesAuthor =
        author === "all" ||
        story.author_id === author;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesAuthor
      );
    });
  }, [stories, search, status, category, author]);

  const hasFilters =
    search.trim() !== "" ||
    status !== "all" ||
    category !== "all" ||
    author !== "all";

  function clearFilters() {
    setSearch("");
    setStatus("all");
    setCategory("all");
    setAuthor("all");
  }

  return (
    <div>
      {/* =====================================================
          TOOLBAR
      ===================================================== */}

      <div className="border border-[#0A0A0A]/10 bg-white">
        <div className="flex flex-col gap-2.5 p-2.5 sm:p-3 lg:flex-row">
          {/* SEARCH */}

          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#999]" />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search photo stories..."
              className="h-9 w-full border border-[#0A0A0A]/10 bg-[#F7F5F0] pl-9 pr-9 text-xs text-[#0A0A0A] outline-none placeholder:text-[#999] focus:border-[#0A0A0A]/30"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center text-[#888] hover:text-[#F22B2B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* FILTERS */}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex">
            <FilterSelect
              value={status}
              onChange={setStatus}
              ariaLabel="Filter by status"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </FilterSelect>

            <FilterSelect
              value={category}
              onChange={setCategory}
              ariaLabel="Filter by category"
            >
              <option value="all">All Categories</option>

              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </FilterSelect>

            <FilterSelect
              value={author}
              onChange={setAuthor}
              ariaLabel="Filter by author"
            >
              <option value="all">All Authors</option>

              {authors.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </FilterSelect>
          </div>
        </div>

        {/* RESULT BAR */}

        <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 border-t border-[#0A0A0A]/10 px-3 py-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#999]" />

            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#777]">
              {filteredStories.length}{" "}
              {filteredStories.length === 1
                ? "Story"
                : "Stories"}
            </p>

            {hasFilters && (
              <span className="text-[9px] text-[#AAA]">
                filtered
              </span>
            )}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-[0.1em] text-[#777] hover:text-[#F22B2B]"
            >
              <X className="h-3 w-3" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* =====================================================
          DESKTOP LIST
      ===================================================== */}

      <div className="mt-3 hidden overflow-hidden border border-[#0A0A0A]/10 bg-white md:block">
        <div className="grid grid-cols-[minmax(0,1fr)_150px_130px_96px] border-b border-[#0A0A0A]/10 bg-[#F7F5F0] px-3 py-2">
          <HeaderCell>Photo Story</HeaderCell>
          <HeaderCell>Status</HeaderCell>
          <HeaderCell>Category</HeaderCell>
          <HeaderCell>Action</HeaderCell>
        </div>

        {filteredStories.length === 0 ? (
          <EmptyState />
        ) : (
          <div>
            {filteredStories.map((story) => (
              <DesktopStoryRow
                key={story.id}
                story={story}
              />
            ))}
          </div>
        )}
      </div>

      {/* =====================================================
          MOBILE LIST
      ===================================================== */}

      <div className="mt-3 space-y-2 md:hidden">
        {filteredStories.length === 0 ? (
          <EmptyState />
        ) : (
          filteredStories.map((story) => (
            <MobileStoryCard
              key={story.id}
              story={story}
            />
          ))
        )}
      </div>
    </div>
  );
}

/* =========================================================
   DESKTOP ROW
========================================================= */

function DesktopStoryRow({
  story,
}: {
  story: PhotoStory;
}) {
  return (
    <div className="grid min-h-[82px] grid-cols-[minmax(0,1fr)_150px_130px_96px] items-center border-b border-[#0A0A0A]/8 px-3 py-2.5 last:border-b-0">
      {/* STORY */}

      <div className="flex min-w-0 items-center gap-3">
        <StoryImage
          src={story.cover_image_url}
          title={story.title}
          size="desktop"
        />

        <div className="min-w-0">
          <Link
            href={`/admin/photo-stories/${story.id}/edit`}
            className="line-clamp-1 text-[13px] font-bold leading-5 hover:text-[#F22B2B]"
          >
            {story.title}
          </Link>

          {story.subtitle && (
            <p className="mt-0.5 line-clamp-1 text-[10px] leading-4 text-[#888]">
              {story.subtitle}
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] text-[#999]">
            <span>{story.author_name}</span>

            <span className="text-[#CCC]">•</span>

            <span>
              {story.reading_time || 1} min read
            </span>

            {story.is_featured && (
              <>
                <span className="text-[#CCC]">•</span>
                <span className="font-bold text-[#F22B2B]">
                  Featured
                </span>
              </>
            )}

            {story.is_trending && (
              <>
                <span className="text-[#CCC]">•</span>
                <span className="font-bold text-[#0A0A0A]">
                  Trending
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* STATUS */}

      <div>
        <StatusBadge status={story.status} />
      </div>

      {/* CATEGORY */}

      <div className="min-w-0">
        <p className="truncate text-[10px] font-bold uppercase tracking-[0.06em] text-[#555]">
          {story.category_name}
        </p>
      </div>

      {/* ACTION */}

      <div className="flex items-center gap-1.5">
        <ActionButton
          href={`/admin/photo-stories/${story.id}/edit`}
          label="Edit"
        >
          <Edit3 className="h-3.5 w-3.5" />
        </ActionButton>

        <ActionButton
          href={`/story/${story.slug}`}
          label="View"
          external
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </ActionButton>
      </div>
    </div>
  );
}

/* =========================================================
   MOBILE CARD
========================================================= */

function MobileStoryCard({
  story,
}: {
  story: PhotoStory;
}) {
  return (
    <article className="border border-[#0A0A0A]/10 bg-white p-2.5">
      <div className="flex min-w-0 gap-2.5">
        <StoryImage
          src={story.cover_image_url}
          title={story.title}
          size="mobile"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/admin/photo-stories/${story.id}/edit`}
              className="line-clamp-2 text-[12px] font-bold leading-[1.35] hover:text-[#F22B2B]"
            >
              {story.title}
            </Link>

            <StatusBadge status={story.status} compact />
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[8px] text-[#999]">
            <span>{story.category_name}</span>

            <span className="text-[#CCC]">•</span>

            <span>{story.author_name}</span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {story.is_featured && (
              <Flag label="Featured" red />
            )}

            {story.is_trending && (
              <Flag label="Trending" />
            )}

            {story.is_daily && (
              <Flag label="Daily Angle" />
            )}
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-[#0A0A0A]/8 pt-2">
        <div className="flex items-center gap-1.5 text-[8px] text-[#999]">
          <ImageIcon className="h-3 w-3" />
          <span>Photo Story</span>

          {story.reading_time && (
            <>
              <span className="text-[#CCC]">•</span>
              <span>{story.reading_time} min</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <ActionButton
            href={`/admin/photo-stories/${story.id}/edit`}
            label="Edit"
          >
            <Edit3 className="h-3 w-3" />
          </ActionButton>

          <ActionButton
            href={`/story/${story.slug}`}
            label="View"
            external
          >
            <ArrowRight className="h-3 w-3" />
          </ActionButton>
        </div>
      </div>
    </article>
  );
}

/* =========================================================
   IMAGE
========================================================= */

function StoryImage({
  src,
  title,
  size,
}: {
  src: string | null;
  title: string;
  size: "desktop" | "mobile";
}) {
  const className =
    size === "desktop"
      ? "h-12 w-[72px]"
      : "h-12 w-[64px]";

  if (!src) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0] ${className}`}
      >
        <ImageIcon className="h-4 w-4 text-[#AAA]" />
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#F7F5F0] ${className}`}
    >
      <img
        src={src}
        alt={title}
        className="h-full w-full object-cover"
      />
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
  status: string;
  compact?: boolean;
}) {
  const styles: Record<string, string> = {
    published:
      "bg-green-50 text-green-700 border-green-200",
    draft:
      "bg-[#F7F5F0] text-[#666] border-[#0A0A0A]/10",
    scheduled:
      "bg-blue-50 text-blue-700 border-blue-200",
    archived:
      "bg-gray-100 text-gray-500 border-gray-200",
  };

  const label =
    status.charAt(0).toUpperCase() +
    status.slice(1);

  return (
    <span
      className={[
        "inline-flex w-fit items-center border font-black uppercase tracking-[0.08em]",
        compact
          ? "px-1.5 py-1 text-[7px]"
          : "px-2 py-1 text-[8px]",
        styles[status] ??
          "border-[#0A0A0A]/10 bg-white text-[#666]",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

/* =========================================================
   FILTER SELECT
========================================================= */

function FilterSelect({
  value,
  onChange,
  children,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  ariaLabel: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) =>
        onChange(event.target.value)
      }
      aria-label={ariaLabel}
      className="h-9 min-w-0 border border-[#0A0A0A]/10 bg-[#F7F5F0] px-2 text-[9px] font-bold text-[#555] outline-none focus:border-[#0A0A0A]/30 sm:min-w-[125px]"
    >
      {children}
    </select>
  );
}

/* =========================================================
   ACTION BUTTON
========================================================= */

function ActionButton({
  href,
  label,
  children,
  external = false,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-label={label}
      title={label}
      className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#0A0A0A]/10 bg-white text-[#555] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
    >
      {children}
    </Link>
  );
}

/* =========================================================
   FLAG
========================================================= */

function Flag({
  label,
  red = false,
}: {
  label: string;
  red?: boolean;
}) {
  return (
    <span
      className={[
        "border px-1.5 py-0.5 text-[7px] font-black uppercase tracking-[0.06em]",
        red
          ? "border-[#F22B2B]/20 bg-[#F22B2B]/5 text-[#F22B2B]"
          : "border-[#0A0A0A]/10 bg-[#F7F5F0] text-[#777]",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

/* =========================================================
   HEADER CELL
========================================================= */

function HeaderCell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#999]">
      {children}
    </p>
  );
}

/* =========================================================
   EMPTY
========================================================= */

function EmptyState() {
  return (
    <div className="border border-dashed border-[#0A0A0A]/15 bg-white px-5 py-12 text-center">
      <ImageIcon className="mx-auto h-6 w-6 text-[#BBB]" />

      <p className="mt-3 text-xs font-black uppercase tracking-[0.1em]">
        No Photo Stories Found
      </p>

      <p className="mt-1 text-[10px] text-[#999]">
        Try changing your search or filters.
      </p>
    </div>
  );
}