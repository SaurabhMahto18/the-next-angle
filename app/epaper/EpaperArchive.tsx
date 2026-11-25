
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Filter,
  Newspaper,
  Search,
  X,
} from "lucide-react";

import type { Edition } from "./page";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function getYear(date: string) {
  return date.slice(0, 4);
}

export default function EpaperArchive({
  editions,
}: {
  editions: Edition[];
}) {
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const years = useMemo(() => {
    return Array.from(
      new Set(editions.map((edition) => getYear(edition.edition_date)))
    ).sort((a, b) => Number(b) - Number(a));
  }, [editions]);

  const filteredEditions = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = editions.filter((edition) => {
      const matchesSearch =
        !query ||
        edition.title.toLowerCase().includes(query) ||
        (edition.description ?? "").toLowerCase().includes(query);

      const matchesYear =
        selectedYear === "all" ||
        getYear(edition.edition_date) === selectedYear;

      return matchesSearch && matchesYear;
    });

    return [...result].sort((a, b) => {
      const comparison =
        new Date(a.edition_date).getTime() -
        new Date(b.edition_date).getTime();

      return sortOrder === "newest" ? -comparison : comparison;
    });
  }, [editions, search, selectedYear, sortOrder]);

  const latest = filteredEditions[0];
  const olderEditions = filteredEditions.slice(1);

  const hasActiveFilters =
    search.trim() !== "" || selectedYear !== "all";

  function clearFilters() {
    setSearch("");
    setSelectedYear("all");
    setSortOrder("newest");
  }

  return (
    <main className="min-h-screen bg-[#F5F4F0] text-[#171717]">

      {/* COMPACT APP HEADER */}

      <header className="border-b border-white/10 bg-[#151515] text-white">
        <div className="mx-auto max-w-[1380px] px-4 py-4 sm:px-7 sm:py-9 lg:px-10">

          <div className="flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4">
            <Link
              href="/"
              className="text-[10px] font-black uppercase tracking-[0.2em]"
            >
              THE NEXT ANGLE
            </Link>

            <span className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.15em] text-white/50 sm:text-[9px]">
              <span className="h-1.5 w-1.5 bg-[#E33B3B]" />
              Weekly Newspaper
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 sm:grid sm:grid-cols-[1fr_auto] sm:items-end sm:pt-6">

            <div className="min-w-0">
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#EF4545] sm:text-[9px]">
                Digital Edition · Every Friday
              </p>

              <h1 className="mt-2 text-[32px] font-black leading-none tracking-[-0.06em] sm:text-6xl lg:text-7xl">
                The Friday Edition<span className="text-[#E33B3B]">.</span>
              </h1>

              <p className="mt-2 hidden max-w-xl text-sm leading-6 text-white/55 sm:block">
                Your weekly perspective on the stories, ideas and
                developments shaping the world.
              </p>
            </div>

            <div className="shrink-0 border-l-2 border-[#E33B3B] pl-3 sm:min-w-[160px] sm:pl-5">
              <p className="text-[8px] font-bold uppercase tracking-wider text-white/40 sm:text-[9px]">
                Published
              </p>

              <p className="mt-1 text-sm font-black sm:text-xl">
                Every Friday
              </p>

              <p className="mt-1 text-[8px] uppercase tracking-widest text-white/40">
                {editions.length} Issues
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ARCHIVE CONTENT */}

      <div className="mx-auto max-w-[1380px] px-3 py-5 sm:px-7 sm:py-12 lg:px-10">

        {/* SECTION HEADING */}

        <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#D52B2B] sm:text-[9px]">
              Newspaper Archive
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight sm:text-3xl">
              Explore Editions
            </h2>
          </div>

          <span className="pb-1 text-[9px] font-bold uppercase tracking-wider text-[#777]">
            {filteredEditions.length} Issues
          </span>
        </div>

        {/* APP STYLE SEARCH AND FILTERS */}

        <section className="sticky top-0 z-30 -mx-3 border-y border-black/10 bg-[#F5F4F0]/95 px-3 py-3 backdrop-blur-md sm:static sm:mx-0 sm:mb-8 sm:border sm:bg-white sm:p-4">

          <div className="flex items-center gap-2">

            <div className="flex h-10 min-w-0 flex-1 items-center border border-black/15 bg-white px-3 sm:h-11">
              <Search size={15} className="shrink-0 text-black/40" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search editions..."
                aria-label="Search editions"
                className="h-full min-w-0 flex-1 bg-transparent px-2 text-[11px] outline-none placeholder:text-black/35 sm:text-xs"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="text-black/40"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              className={`flex h-10 shrink-0 items-center gap-2 border px-3 text-[9px] font-black uppercase tracking-wider sm:h-11 sm:px-4 ${
                filtersOpen || selectedYear !== "all"
                  ? "border-black bg-black text-white"
                  : "border-black/15 bg-white text-black"
              }`}
            >
              <Filter size={13} />
              <span className="hidden xs:inline">Filter</span>
              <ChevronDown
                size={13}
                className={`transition-transform ${
                  filtersOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {/* QUICK YEAR FILTERS */}

          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

            <button
              type="button"
              onClick={() => setSelectedYear("all")}
              className={`shrink-0 border px-3 py-2 text-[9px] font-black uppercase tracking-wider ${
                selectedYear === "all"
                  ? "border-[#D52B2B] bg-[#D52B2B] text-white"
                  : "border-black/10 bg-white text-black/60"
              }`}
            >
              All Issues
            </button>

            {years.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={`shrink-0 border px-3 py-2 text-[9px] font-black uppercase tracking-wider ${
                  selectedYear === year
                    ? "border-[#D52B2B] bg-[#D52B2B] text-white"
                    : "border-black/10 bg-white text-black/60"
                }`}
              >
                {year}
              </button>
            ))}
          </div>

          {/* EXPANDED FILTER PANEL */}

          {filtersOpen && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-black/10 pt-3">

              <div>
                <label className="mb-1.5 block text-[8px] font-black uppercase tracking-wider text-black/45">
                  Publication Year
                </label>

                <select
                  value={selectedYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  className="h-10 w-full border border-black/15 bg-white px-2 text-[10px] font-bold outline-none"
                >
                  <option value="all">All Years</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[8px] font-black uppercase tracking-wider text-black/45">
                  Sort Editions
                </label>

                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  className="h-10 w-full border border-black/15 bg-white px-2 text-[10px] font-bold outline-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

              <button
                type="button"
                onClick={clearFilters}
                className="col-span-2 flex h-9 items-center justify-center gap-2 border border-black/10 text-[9px] font-black uppercase tracking-wider text-[#D52B2B]"
              >
                <X size={12} />
                Reset Filters
              </button>
            </div>
          )}

          {/* DESKTOP SORT */}

          <div className="hidden items-center justify-between border-t border-black/10 pt-3 sm:flex">
            <p className="text-[9px] font-bold uppercase tracking-wider text-black/40">
              Browse weekly newspaper issues
            </p>

            <div className="flex items-center gap-2">
              <Clock3 size={13} className="text-black/40" />

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                aria-label="Sort editions"
                className="bg-transparent text-[9px] font-black uppercase tracking-wider outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </section>

        {/* LATEST ISSUE */}

        {latest ? (
          <section>
            <div className="mb-3 flex items-center justify-between sm:mb-5">
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#D52B2B] sm:text-[9px]">
                  Latest Publication
                </p>

                <h2 className="mt-1 text-base font-black sm:text-2xl">
                  {hasActiveFilters ? "Matching Issues" : "Latest Weekly Issue"}
                </h2>
              </div>

              <span className="border border-black/10 bg-white px-2 py-1.5 text-[8px] font-black uppercase tracking-wider text-black/50">
                {hasActiveFilters ? "Results" : "New Issue"}
              </span>
            </div>

            <Link
              href={`/epaper/${latest.slug}`}
              className="group grid overflow-hidden border border-black/15 bg-white sm:grid-cols-[minmax(0,1fr)_280px]"
            >
              <div className="flex min-h-[190px] flex-col justify-between p-4 sm:min-h-[260px] sm:p-9">

                <div>
                  <span className="inline-flex items-center gap-1.5 bg-[#D52B2B] px-2 py-1 text-[8px] font-black uppercase tracking-wider text-white sm:px-3 sm:py-1.5 sm:text-[9px]">
                    <Newspaper size={12} />
                    Friday Weekly Edition
                  </span>

                  <h3 className="mt-4 text-2xl font-black leading-[1.08] tracking-[-0.04em] sm:mt-7 sm:max-w-3xl sm:text-5xl">
                    {latest.title}
                  </h3>

                  {latest.description && (
                    <p className="mt-2 line-clamp-2 max-w-xl text-[11px] leading-5 text-[#777] sm:mt-4 sm:text-sm sm:leading-6">
                      {latest.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-black/10 pt-3 text-[8px] font-bold uppercase tracking-wider text-[#777] sm:mt-8 sm:gap-x-6 sm:pt-4 sm:text-[9px]">

                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={12} />
                    {formatDate(latest.edition_date)}
                  </span>

                  <span>{latest.page_count} Pages</span>

                  <span>Weekly Issue</span>
                </div>
              </div>

              {/* READ ACTION */}

              <div className="hidden flex-col justify-between bg-[#EAE7DF] p-8 transition-colors group-hover:bg-[#E1DDD3] sm:flex">
                <div className="flex justify-end">
                  <ArrowUpRight size={26} />
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-black/45">
                    The Next Angle
                  </p>

                  <p className="mt-2 text-4xl font-black leading-[0.95] tracking-[-0.05em]">
                    READ
                    <br />
                    THIS WEEK.
                  </p>

                  <div className="mt-5 h-1 w-14 bg-[#D52B2B]" />
                </div>
              </div>

              {/* MOBILE READ BAR */}

              <div className="flex min-h-10 items-center justify-between border-t border-black/10 bg-[#EAE7DF] px-4 sm:hidden">
                <span className="text-[9px] font-black uppercase tracking-wider">
                  Read This Edition
                </span>

                <ArrowRight size={15} />
              </div>
            </Link>
          </section>
        ) : (
          <div className="border border-dashed border-black/20 bg-white px-5 py-12 text-center sm:py-20">
            <Newspaper className="mx-auto h-8 w-8 text-black/30" />

            <h2 className="mt-4 text-xl font-black">
              No editions found
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-[11px] leading-5 text-[#777]">
              {editions.length === 0
                ? "The first Friday Weekly Edition will appear here once published."
                : "No weekly issues match your search or filters."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 bg-black px-4 py-2.5 text-[9px] font-black uppercase tracking-wider text-white"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* PREVIOUS EDITIONS */}

        {olderEditions.length > 0 && (
          <section className="mt-9 sm:mt-16">

            <div className="mb-3 flex items-end justify-between border-b border-black/15 pb-3 sm:mb-5 sm:pb-4">
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#D52B2B] sm:text-[9px]">
                  Weekly Collection
                </p>

                <h2 className="mt-1 text-xl font-black tracking-tight sm:text-3xl">
                  Previous Editions
                </h2>
              </div>

              <span className="text-[8px] font-bold uppercase tracking-wider text-[#777] sm:text-[9px]">
                {olderEditions.length} Older Issues
              </span>
            </div>

            {/* MOBILE COMPACT LIST */}

            <div className="divide-y divide-black/10 border-y border-black/10 bg-white sm:hidden">
              {olderEditions.map((edition) => (
                <Link
                  key={edition.id}
                  href={`/epaper/${edition.slug}`}
                  className="flex min-h-[82px] items-center gap-3 px-3 py-3 active:bg-[#F0EEE8]"
                >
                  <div className="flex h-12 w-10 shrink-0 flex-col items-center justify-center bg-[#EAE7DF]">
                    <Newspaper size={16} className="text-[#D52B2B]" />
                    <span className="mt-1 text-[7px] font-black uppercase text-black/50">
                      PDF
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[12px] font-black leading-5">
                      {edition.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[8px] font-bold uppercase tracking-wider text-[#888]">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={10} />
                        {formatDate(edition.edition_date)}
                      </span>

                      <span>{edition.page_count} Pages</span>
                    </div>
                  </div>

                  <ArrowUpRight size={16} className="shrink-0 text-black/40" />
                </Link>
              ))}
            </div>

            {/* DESKTOP GRID */}

            <div className="hidden gap-px border border-black/10 bg-black/10 sm:grid sm:grid-cols-2 lg:grid-cols-3">
              {olderEditions.map((edition, index) => (
                <Link
                  key={edition.id}
                  href={`/epaper/${edition.slug}`}
                  className="group flex min-h-[190px] flex-col justify-between bg-white p-6 transition-colors hover:bg-[#F0EEE8]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[9px] font-black uppercase tracking-[0.16em] text-[#D52B2B]">
                      Friday Weekly Edition
                    </span>

                    <span className="text-[10px] font-bold tabular-nums text-black/30">
                      {String(index + 2).padStart(2, "0")}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black leading-tight tracking-tight">
                      {edition.title}
                    </h3>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-3 text-[9px] font-bold uppercase tracking-wider text-[#777]">
                      <span>{formatDate(edition.edition_date)}</span>
                      <span>{edition.page_count} Pages</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3">
                    <span className="text-[9px] font-black uppercase tracking-wider text-black/50 group-hover:text-[#D52B2B]">
                      Read Edition
                    </span>

                    <ArrowUpRight
                      size={15}
                      className="text-black/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FOOTER */}

        <footer className="mt-8 border-t border-black/15 py-4 sm:mt-12 sm:pt-5">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[8px] font-bold uppercase tracking-wider text-black/40">
              The Next Angle · Friday Weekly Edition
            </p>

            <p className="text-[8px] font-bold uppercase tracking-wider text-black/40">
              New Edition Every Friday
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
