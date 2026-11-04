"use client";

import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  CalendarDays,
  Check,
  Eye,
  FileEdit,
  Filter,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { useMemo, useState } from "react";
import VisualStoryCoverCarousel from "./VisualStoryCoverCarousel";

type StoryStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

type VisualStoryItem = {
  id: string;
  image_url: string;
  sort_order?: number | null;
};

export type DirectoryStory = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;

  coverImageUrl: string | null;

  status: StoryStatus;

  publishedAt: string | null;
  scheduledAt: string | null;
  updatedAt: string | null;

  category: string;
  author: string;

  slideCount: number;

  slides: VisualStoryItem[];
};

type Props = {
  stories: DirectoryStory[];
  categories: string[];

  archiveAction: (
    formData: FormData
  ) => Promise<void>;

  restoreAction: (
    formData: FormData
  ) => Promise<void>;

  deleteAction: (
    formData: FormData
  ) => Promise<void>;
};

function formatDate(date: string | null) {
  if (!date) return "—";

  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return "—";
  }
}

export default function VisualStoriesDirectory({
  stories,
  categories,
  archiveAction,
  restoreAction,
  deleteAction,
}: Props) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<
    "all" | StoryStatus
  >("all");
  const [category, setCategory] =
    useState("all");

  const filteredStories = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return stories.filter((story) => {
      const matchesSearch =
        !query ||
        story.title
          .toLowerCase()
          .includes(query) ||
        (story.subtitle ?? "")
          .toLowerCase()
          .includes(query) ||
        story.category
          .toLowerCase()
          .includes(query) ||
        story.author
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        status === "all" ||
        story.status === status;

      const matchesCategory =
        category === "all" ||
        story.category === category;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });
  }, [
    stories,
    search,
    status,
    category,
  ]);

  const hasFilters =
    search.trim() !== "" ||
    status !== "all" ||
    category !== "all";

  function clearFilters() {
    setSearch("");
    setStatus("all");
    setCategory("all");
  }

  return (
    <div>
      {/* FILTER BAR */}

      <div className="mb-6 border border-black/10 bg-white p-3">
        <div className="grid gap-3 lg:grid-cols-[1fr_180px_220px_auto]">

          {/* SEARCH */}

          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#888]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search visual stories..."
              className="h-10 w-full border border-black/10 bg-[#F7F5F0] pl-9 pr-3 text-xs font-medium outline-none transition placeholder:text-[#999] focus:border-[#0A0A0A]"
            />
          </div>

          {/* STATUS */}

          <div className="relative">
            <Filter
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#777]"
            />

            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value as
                    | "all"
                    | StoryStatus
                )
              }
              className="h-10 w-full appearance-none border border-black/10 bg-[#F7F5F0] px-9 text-xs font-bold uppercase tracking-[0.06em] outline-none focus:border-[#0A0A0A]"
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
            </select>
          </div>

          {/* CATEGORY */}

          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
            className="h-10 border border-black/10 bg-[#F7F5F0] px-3 text-xs font-bold uppercase tracking-[0.06em] outline-none focus:border-[#0A0A0A]"
          >
            <option value="all">
              All Categories
            </option>

            {categories.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>

          {/* CLEAR */}

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="inline-flex h-10 items-center justify-center gap-2 border border-black/10 bg-white px-4 text-[9px] font-black uppercase tracking-[0.12em] transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <X size={13} />

            Clear
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#888]">
            Showing{" "}
            <span className="text-[#0A0A0A]">
              {filteredStories.length}
            </span>{" "}
            of{" "}
            <span className="text-[#0A0A0A]">
              {stories.length}
            </span>{" "}
            stories
          </p>

          {hasFilters ? (
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#F22B2B]">
              Filters active
            </p>
          ) : null}
        </div>
      </div>

      {/* EMPTY */}

      {filteredStories.length === 0 ? (
        <div className="border border-black/10 bg-white py-20 text-center">
          <Search
            size={28}
            className="mx-auto text-[#999]"
          />

          <h3 className="mt-4 text-lg font-black">
            No visual stories found
          </h3>

          <p className="mt-2 text-sm text-[#777]">
            Try changing your search or filters.
          </p>

          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 bg-[#0A0A0A] px-5 py-3 text-[9px] font-black uppercase tracking-[0.12em] text-white hover:bg-[#F22B2B]"
            >
              Clear Filters
            </button>
          ) : null}
        </div>
      ) : (
        /* STORY GRID */

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {filteredStories.map((story) => (
            <article
              key={story.id}
              className="group min-w-0"
            >

              {/* CARD */}

              <div className="border border-black/10 bg-white transition hover:border-black/25">

                {/* IMAGE */}

                <Link
                  href={`/admin/visual-stories/${story.id}/edit`}
                  className="block"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#151515]">

                    <VisualStoryCoverCarousel
                      slides={story.slides}
                      title={story.title}
                    />

                    {/* STATUS */}

                    <div className="absolute left-3 top-3 z-10">
                      <span
                        className={`inline-flex border px-2 py-1 text-[8px] font-black uppercase tracking-[0.12em] ${
                          story.status ===
                          "published"
                            ? "border-green-200 bg-green-50 text-green-700"
                            : story.status ===
                              "scheduled"
                            ? "border-orange-200 bg-orange-50 text-orange-700"
                            : story.status ===
                              "archived"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-white/20 bg-black/70 text-white"
                        }`}
                      >
                        {story.status}
                      </span>
                    </div>
                  </div>
                </Link>

                {/* CONTENT */}

                <div className="p-3">

                  <div className="mb-2 flex items-center justify-between gap-2">

                    <span className="truncate text-[8px] font-black uppercase tracking-[0.12em] text-[#F22B2B]">
                      {story.category}
                    </span>

                    <span className="shrink-0 text-[8px] font-bold uppercase tracking-[0.08em] text-[#999]">
                      {story.slideCount}{" "}
                      {story.slideCount === 1
                        ? "slide"
                        : "slides"}
                    </span>
                  </div>

                  <Link
                    href={`/admin/visual-stories/${story.id}/edit`}
                  >
                    <h3 className="line-clamp-2 text-[15px] font-black leading-[1.25] tracking-[-0.02em] transition group-hover:text-[#F22B2B]">
                      {story.title}
                    </h3>
                  </Link>

                  {story.subtitle ? (
                    <p className="mt-1.5 line-clamp-2 text-[10px] leading-4 text-[#777]">
                      {story.subtitle}
                    </p>
                  ) : null}

                  <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-2.5">
                    <span className="truncate text-[8px] font-bold uppercase tracking-[0.08em] text-[#888]">
                      {story.author}
                    </span>

                    <span className="shrink-0 text-[8px] font-bold text-[#999]">
                      {formatDate(
                        story.updatedAt
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* ACTIONS BELOW CARD */}

              <div className="mt-2 grid grid-cols-3 gap-1">

                {/* EDIT */}

                <Link
                  href={`/admin/visual-stories/${story.id}/edit`}
                  className="inline-flex h-8 items-center justify-center gap-1 border border-black/10 bg-white text-[8px] font-black uppercase tracking-[0.08em] transition hover:bg-black hover:text-white"
                >
                  <FileEdit size={11} />
                  Edit
                </Link>

                {/* PREVIEW */}

                <Link
                  href={`/story/${story.slug}`}
                  target="_blank"
                  className="inline-flex h-8 items-center justify-center gap-1 border border-black/10 bg-white text-[8px] font-black uppercase tracking-[0.08em] transition hover:bg-black hover:text-white"
                >
                  <Eye size={11} />
                  Preview
                </Link>

                {/* VIEW */}

                {story.status ===
                "published" ? (
                  <Link
                    href={`/story/${story.slug}`}
                    target="_blank"
                    className="inline-flex h-8 items-center justify-center gap-1 border border-black/10 bg-white text-[8px] font-black uppercase tracking-[0.08em] transition hover:bg-[#F22B2B] hover:text-white"
                  >
                    <ArrowUpRight
                      size={11}
                    />
                    View
                  </Link>
                ) : (
                  <div className="inline-flex h-8 items-center justify-center gap-1 border border-black/5 bg-black/[0.025] text-[8px] font-black uppercase tracking-[0.08em] text-[#aaa]">
                    <Eye size={11} />
                    Not Live
                  </div>
                )}
              </div>

              {/* ARCHIVE */}

              {story.status !==
                "archived" && (
                <form
                  action={archiveAction}
                  className="mt-1"
                >
                  <input
                    type="hidden"
                    name="articleId"
                    value={story.id}
                  />

                  <button
                    type="submit"
                    className="inline-flex h-8 w-full items-center justify-center gap-1 border border-black/10 bg-white text-[8px] font-black uppercase tracking-[0.08em] text-[#666] transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Archive size={11} />

                    Archive Story
                  </button>
                </form>
              )}

              {/* ARCHIVED ACTIONS */}

              {story.status ===
                "archived" && (
                <div className="mt-1 grid grid-cols-2 gap-1">

                  {/* RESTORE */}

                  <form
                    action={restoreAction}
                  >
                    <input
                      type="hidden"
                      name="articleId"
                      value={story.id}
                    />

                    <button
                      type="submit"
                      className="inline-flex h-8 w-full items-center justify-center gap-1 border border-black/10 bg-white text-[8px] font-black uppercase tracking-[0.06em] transition hover:bg-black hover:text-white"
                    >
                      <RotateCcw
                        size={11}
                      />

                      Restore
                    </button>
                  </form>

                  {/* DELETE */}

                  <form
                    action={deleteAction}
                    onSubmit={(event) => {
                      const confirmed =
                        window.confirm(
                          "Delete this visual story permanently? This action cannot be undone."
                        );

                      if (!confirmed) {
                        event.preventDefault();
                      }
                    }}
                  >
                    <input
                      type="hidden"
                      name="articleId"
                      value={story.id}
                    />

                    <button
                      type="submit"
                      className="inline-flex h-8 w-full items-center justify-center gap-1 border border-red-200 bg-red-50 text-[8px] font-black uppercase tracking-[0.06em] text-red-700 transition hover:bg-red-700 hover:text-white"
                    >
                      <Trash2
                        size={11}
                      />

                      Delete
                    </button>
                  </form>
                </div>
              )}

            </article>
          ))}
        </div>
      )}
    </div>
  );
}