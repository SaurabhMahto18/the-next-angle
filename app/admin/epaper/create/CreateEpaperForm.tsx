"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Search,
  Newspaper,
  Loader2,
  Check,
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ZoomIn,
  ZoomOut,
  Scissors,
  Plus,
  CalendarDays,
  Globe,
  X,
} from "lucide-react";
import { composeEpaper } from "@/lib/epaper/composer";
import type { EpaperArticle } from "@/lib/epaper/types";

function today() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const controlClass =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 border border-black/10 bg-white px-3 text-xs font-semibold text-[#171717] transition hover:border-[#c62828] hover:text-[#c62828] disabled:cursor-not-allowed disabled:opacity-40";

export default function CreateEpaperForm() {
  const router = useRouter();

  const [articles, setArticles] = useState<EpaperArticle[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [title, setTitle] = useState("The Next Angle - Daily Edition");
  const [slug, setSlug] = useState(`daily-edition-${today()}`);
  const [date, setDate] = useState(today());
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(75);
  const [activePage, setActivePage] = useState(0);
  const [showStoryPanel, setShowStoryPanel] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      try {
        const response = await fetch("/api/admin/epaper/articles", {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load articles.");
        }

        if (active) setArticles(result.articles ?? []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load articles.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadArticles();

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return articles;

    return articles.filter((article) =>
      `${article.title} ${article.category ?? ""} ${article.author ?? ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [articles, search]);

  const selectedArticles = useMemo(
    () =>
      selected
        .map((id) => articles.find((article) => article.id === id))
        .filter((article): article is EpaperArticle => Boolean(article)),
    [articles, selected]
  );

  const previewStories = useMemo(() => {
    return selectedArticles.map((article) => ({
      id: article.id,
      title: article.title,
      category: article.category,
      author: article.author,
      image: article.cover_image_url,
      excerpt: article.excerpt,
    }));
  }, [selectedArticles]);

  const pageCount = Math.max(1, Math.ceil(selectedArticles.length / 4));
  const safePage = Math.min(activePage, pageCount - 1);
  const pageStories = previewStories.slice(safePage * 4, safePage * 4 + 4);

  function toggleArticle(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function selectAllVisible() {
    const visibleIds = filtered.map((article) => article.id);
    setSelected((current) => Array.from(new Set([...current, ...visibleIds])));
  }

  async function createNewspaper() {
    setError("");

    if (!title.trim() || !slug.trim() || !date) {
      setError("Please complete the edition title, slug and date.");
      return;
    }

    if (selected.length === 0) {
      setError("Select at least one published article.");
      return;
    }

    setCreating(true);

    try {
      const chosenArticles = selected
        .map((id) => articles.find((article) => article.id === id))
        .filter((article): article is EpaperArticle => Boolean(article));

      const layout = composeEpaper(chosenArticles);

      const response = await fetch("/api/admin/epaper/editor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          slug: slugify(slug),
          description: description.trim(),
          edition_date: date,
          layout,
          source_article_ids: chosenArticles.map((article) => article.id),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to create newspaper.");
      }

      router.push(`/admin/epaper/editor/${result.edition.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setCreating(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#d9dadd] text-[#171717]">
      {/* Newspaper masthead */}
      <header className="sticky top-0 z-40 border-b-[3px] border-[#c62828] bg-white">
        <div className="flex min-h-[56px] items-center justify-between gap-2 px-3 sm:min-h-[62px] sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/admin/epaper"
              aria-label="Back to E-Paper"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-black/10 hover:border-[#c62828] hover:text-[#c62828]"
            >
              <ArrowLeft size={17} />
            </Link>
            <div className="relative h-8 w-[min(54vw,210px)] shrink-0 sm:h-10 sm:w-[230px]">
              <Image
                src="/logo/logo.png"
                alt="The Next Angle"
                fill
                priority
                sizes="(max-width: 640px) 190px, 230px"
                className="object-contain object-left"
              />
            </div>
            <span className="hidden border-l border-black/15 pl-3 text-[9px] font-black uppercase tracking-[0.18em] text-gray-500 md:inline">
              Newsroom edition builder
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[10px] font-bold uppercase tracking-wider text-gray-500 sm:inline">
              E-Paper
            </span>
            <span className="border border-black/10 px-3 py-2 text-xs font-bold">
              Create Edition⌄
            </span>
          </div>
        </div>
      </header>

      {/* Open Press-inspired editor toolbar */}
      <div className="sticky top-[56px] z-30 border-b border-black/10 bg-[#fafafa] sm:top-[65px]">
        <div className="flex min-h-[52px] items-center gap-2 overflow-x-auto overscroll-x-contain px-2 py-2 sm:min-h-[58px] sm:px-3">
          <button
            type="button"
            onClick={() => setShowStoryPanel((value) => !value)}
            className={`${controlClass} ${showStoryPanel ? "border-[#c62828] bg-red-50 text-[#c62828]" : ""}`}
          >
            <FileText size={15} /> Stories
          </button>

          <span className="hidden h-7 w-px bg-black/15 md:block" />

          <label className="flex items-center gap-2 text-xs text-gray-600">
            Edition
            <input
              aria-label="Edition title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setSlug(slugify(event.target.value));
              }}
              className="h-9 w-40 border border-black/10 bg-white px-2 text-xs font-semibold outline-none focus:border-[#c62828] sm:w-52"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-gray-600">
            Date
            <input
              aria-label="Edition date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-9 w-[145px] border border-black/10 bg-white px-2 text-xs font-semibold outline-none focus:border-[#c62828]"
            />
          </label>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            <button type="button" className={controlClass} onClick={() => setActivePage(0)} title="First page">
              <ChevronsLeft size={15} />
            </button>
            <button type="button" className={controlClass} disabled={safePage === 0} onClick={() => setActivePage((value) => Math.max(0, value - 1))} title="Previous page">
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 text-xs font-semibold">
              Page {safePage + 1} / {pageCount}
            </span>
            <button type="button" className={controlClass} disabled={safePage >= pageCount - 1} onClick={() => setActivePage((value) => Math.min(pageCount - 1, value + 1))} title="Next page">
              <ChevronRight size={16} />
            </button>
            <button type="button" className={controlClass} onClick={() => setActivePage(pageCount - 1)} title="Last page">
              <ChevronsRight size={15} />
            </button>
            <span className="mx-1 hidden h-7 w-px bg-black/15 sm:block" />
            <button type="button" className={controlClass} onClick={() => setZoom((value) => Math.max(45, value - 10))} title="Zoom out">
              <ZoomOut size={15} />
            </button>
            <span className="w-10 text-center text-xs text-gray-600">{zoom}%</span>
            <button type="button" className={controlClass} onClick={() => setZoom((value) => Math.min(110, value + 10))} title="Zoom in">
              <ZoomIn size={15} />
            </button>
            <button type="button" className={controlClass} onClick={() => setZoom(75)}>Fit</button>
            <button
              type="button"
              onClick={() => setError("Cut tool becomes available after opening the generated newspaper in the editor.")}
              className="inline-flex h-9 items-center gap-2 bg-[#087b36] px-3 text-xs font-bold text-white hover:bg-[#06652c]"
            >
              <Scissors size={15} /> Cut
            </button>
            <button type="button" onClick={() => setActivePage(pageCount - 1)} className={controlClass}>
              ↓ Page
            </button>
          </div>
        </div>
      </div>

      <div className="flex min-h-[calc(100dvh-108px)] min-w-0 flex-1">
        {/* Left page rail */}
        <aside className="hidden w-[205px] shrink-0 border-r border-black/10 bg-white lg:block">
          <div className="border-b border-black/10 px-4 py-3">
            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-gray-600">Pages</p>
          </div>
          <div className="space-y-3 overflow-y-auto p-3">
            {Array.from({ length: pageCount }, (_, index) => {
              const stories = previewStories.slice(index * 4, index * 4 + 4);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActivePage(index)}
                  className={`w-full border-2 p-1 text-left ${safePage === index ? "border-[#c62828]" : "border-transparent hover:border-black/20"}`}
                >
                  <div className="flex aspect-[210/297] flex-col bg-white p-2 shadow-sm">
                    <div className="relative mx-auto h-[13px] w-[78%] border-b-[3px] border-black pb-1">
                      <Image
                        src="/logo/logo.png"
                        alt="The Next Angle"
                        fill
                        sizes="100px"
                        className="object-contain"
                      />
                    </div>
                    <div className="mt-2 border-y-2 border-black bg-[#c62828] py-1 text-center text-[6px] font-black uppercase text-white">
                      India Edition
                    </div>
                    {stories[0] && (
                      <p className="mt-2 font-serif text-[9px] font-black leading-tight">{stories[0].title}</p>
                    )}
                    <div className="mt-2 grid grid-cols-2 gap-1">
                      {stories.slice(1).map((story) => (
                        <div key={story.id} className="min-h-9 border-t border-black/30 pt-1 text-[5px] font-bold leading-tight">
                          {story.title}
                        </div>
                      ))}
                    </div>
                    <div className="mt-auto border-t border-black pt-1 text-center text-[6px] font-bold">
                      PAGE {index + 1}
                    </div>
                  </div>
                  <p className="py-1 text-center text-[10px] font-bold">Page {index + 1}</p>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelected([])}
              className="flex h-9 w-full items-center justify-center gap-2 border border-dashed border-black/20 text-[10px] font-bold uppercase text-gray-500 hover:border-[#c62828] hover:text-[#c62828]"
            >
              <Plus size={13} /> Clear selection
            </button>
          </div>
        </aside>

        {/* Newspaper canvas */}
        <section className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-0 py-3 sm:px-4 sm:py-6 lg:px-8">
          <div className="mx-auto mb-2 flex w-full max-w-[900px] items-center justify-between gap-2 px-3 text-[8px] font-bold uppercase tracking-[0.08em] text-gray-500 sm:mb-4 sm:px-0 sm:text-[10px] sm:tracking-[0.12em]">
            <span>Live newspaper preview</span>
            <span>{selected.length} stories selected · A4 portrait</span>
          </div>

          <article
            className="mx-auto min-h-[1123px] w-full max-w-[794px] origin-top bg-white p-3 shadow-[0_2px_12px_rgba(0,0,0,0.14)] sm:p-6 lg:p-8 sm:shadow-[0_4px_24px_rgba(0,0,0,0.18)]"
            style={{ transform: `scale(${zoom / 75})`, marginBottom: `${(zoom / 75 - 1) * 1123}px` }}
          >
            <div className="border-b-[5px] border-black pb-3">
              <div className="flex justify-between border-b border-black pb-2 text-[8px] font-black uppercase tracking-wider sm:text-[9px]">
                <span>{date}</span>
                <span>THE NEXT ANGLE</span>
                <span>INDIA EDITION</span>
              </div>
              <div className="relative mt-0 h-[clamp(96px,18vw,170px)] w-full overflow-hidden sm:mt-0">
                <Image
                  src="/logo/logo.png"
                  alt="The Next Angle"
                  fill
                  priority
                  sizes="90vw"
                  className="object-fill"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-[1fr_auto] items-center border-y-2 border-black bg-[#c62828] text-white">
              <div className="px-3 py-2 text-center text-xs font-black uppercase tracking-wider sm:text-sm">
                The Daily Newspaper
              </div>
              <div className="bg-black px-3 py-2 text-[9px] font-black uppercase">
                Edition 01
              </div>
            </div>

            <div className="mb-4 mt-4 flex items-end justify-between border-b-2 border-black pb-2">
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#c62828]">Today&apos;s edition</p>
                <h2 className="mt-1 font-serif text-xl font-black uppercase sm:text-2xl">
                  {safePage === 0 ? "Front Page" : `Page ${safePage + 1}`}
                </h2>
              </div>
              <span className="text-[8px] font-bold uppercase">Page {safePage + 1}</span>
            </div>

            {pageStories.length ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6">
                {pageStories.map((story, index) => (
                  <article key={story.id} className={index === 0 ? "border-b border-black/25 pb-4 sm:col-span-2" : "border-b border-black/25 pb-4"}>
                    {index === 0 && story.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={story.image} alt="" className="mb-3 max-h-[245px] w-full object-cover" />
                    )}
                    {story.category && (
                      <p className="mb-1 text-[8px] font-black uppercase tracking-[0.16em] text-[#c62828]">{story.category}</p>
                    )}
                    <h3 className={`font-serif font-black leading-[1.05] ${index === 0 ? "text-xl sm:text-4xl" : "text-base sm:text-xl"}`}>
                      {story.title}
                    </h3>
                    {story.excerpt && (
                      <p className="mt-2 whitespace-pre-wrap text-[9px] leading-[1.55] text-gray-800 sm:text-[10px]">
                        {story.excerpt}
                      </p>
                    )}
                    {story.author && (
                      <p className="mt-2 text-[7px] font-black uppercase tracking-wider text-gray-500">By {story.author}</p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[470px] flex-col items-center justify-center border border-dashed border-black/20 px-8 text-center">
                <Newspaper size={42} className="text-gray-300" />
                <h3 className="mt-4 font-serif text-2xl font-black">Your newspaper starts here</h3>
                <p className="mt-2 max-w-sm text-xs leading-5 text-gray-500">
                  Select published stories from the right panel. Your front-page preview will appear here.
                </p>
              </div>
            )}

            <div className="mt-8 flex justify-between border-t-2 border-black pt-2 text-[7px] font-black uppercase tracking-wider">
              <span>THE NEXT ANGLE</span>
              <span>{date}</span>
              <span>{safePage + 1}</span>
            </div>
          </article>
        </section>

        {/* Story selection / edition settings */}
        {showStoryPanel && (
          <aside className="fixed inset-x-0 bottom-0 z-40 flex h-[min(82dvh,760px)] max-h-[calc(100dvh-64px)] flex-col border-t-2 border-[#c62828] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_36px_rgba(0,0,0,0.2)] sm:h-[min(76vh,760px)] lg:static lg:z-auto lg:h-auto lg:max-h-none lg:w-[340px] lg:shrink-0 lg:border-l lg:border-t-0 lg:pb-0 lg:shadow-none">
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#c62828]">Newsroom desk</p>
                <h2 className="font-serif text-lg font-black">Select stories</h2>
              </div>
              <button type="button" onClick={() => setShowStoryPanel(false)} className="flex h-8 w-8 items-center justify-center border border-black/10 lg:hidden" aria-label="Close story panel">
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 border-b border-black/10">
              <label className="border-r border-black/10 p-3">
                <span className="mb-1 flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-gray-500"><CalendarDays size={12} /> Edition date</span>
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="w-full text-xs font-semibold outline-none" />
              </label>
              <label className="p-3">
                <span className="mb-1 flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-gray-500"><Globe size={12} /> URL slug</span>
                <input value={slug} onChange={(event) => setSlug(slugify(event.target.value))} className="w-full min-w-0 text-xs font-semibold outline-none" />
              </label>
            </div>

            <div className="border-b border-black/10 p-3">
              <label className="flex h-9 items-center gap-2 border border-black/15 px-2">
                <Search size={15} className="shrink-0 text-gray-400" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search stories, category, author..." className="min-w-0 flex-1 text-xs outline-none" />
              </label>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-[10px] font-bold text-gray-500">{selected.length} selected / {articles.length} available</p>
                <button type="button" onClick={selectAllVisible} className="text-[9px] font-black uppercase tracking-wider text-[#c62828] hover:underline">Select visible</button>
              </div>
            </div>

            <div className="min-h-0 flex-1 divide-y divide-black/5 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center gap-2 p-8 text-xs text-gray-500">
                  <Loader2 size={16} className="animate-spin" /> Loading published stories...
                </div>
              ) : articles.length === 0 ? (
                <div className="p-8 text-center">
                  <FileText size={28} className="mx-auto mb-2 text-gray-300" />
                  <p className="text-sm font-bold">No published stories found</p>
                  <p className="mt-1 text-xs text-gray-500">Publish articles first to use them in your newspaper.</p>
                </div>
              ) : filtered.length === 0 ? (
                <p className="p-6 text-center text-xs text-gray-500">No stories match your search.</p>
              ) : (
                filtered.map((article) => {
                  const checked = selected.includes(article.id);
                  return (
                    <button
                      type="button"
                      key={article.id}
                      onClick={() => toggleArticle(article.id)}
                      className={`flex w-full items-start gap-3 p-3 text-left transition hover:bg-[#faf9f6] ${checked ? "bg-[#fff7f7]" : ""}`}
                    >
                      <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${checked ? "border-[#c62828] bg-[#c62828] text-white" : "border-black/25"}`}>
                        {checked && <Check size={11} />}
                      </span>
                      {article.cover_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={article.cover_image_url} alt="" className="h-12 w-[68px] shrink-0 object-cover" />
                      ) : (
                        <span className="flex h-12 w-[68px] shrink-0 items-center justify-center bg-[#efeee9]"><Newspaper size={18} className="text-gray-400" /></span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 block text-xs font-bold leading-4">{article.title}</span>
                        <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wide text-gray-500">
                          {[article.category, article.author].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="border-t border-black/15 bg-[#f8f7f4] p-3">
              <label className="mb-3 block">
                <span className="mb-1 block text-[9px] font-black uppercase tracking-wider text-gray-500">Edition description</span>
                <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional edition description" className="h-9 w-full border border-black/15 bg-white px-2 text-xs outline-none focus:border-[#c62828]" />
              </label>
              {error && <p role="alert" className="mb-3 border border-red-200 bg-red-50 p-2 text-[11px] text-red-700">{error}</p>}
              <button
                type="button"
                onClick={createNewspaper}
                disabled={creating || loading || selected.length === 0}
                className="flex h-11 w-full items-center justify-center gap-2 bg-[#c62828] px-4 text-[10px] font-black uppercase tracking-[0.12em] text-white hover:bg-[#a51f1f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? <Loader2 size={16} className="animate-spin" /> : <Newspaper size={16} />}
                Generate newspaper & open editor
              </button>
              <Link href="/admin/epaper/new" className="mt-2 flex h-9 items-center justify-center border border-black/15 bg-white text-[9px] font-black uppercase tracking-wider hover:border-[#c62828] hover:text-[#c62828]">
                Upload PDF instead
              </Link>
            </div>
          </aside>
        )}
      </div>

      {!showStoryPanel && (
        <button
          type="button"
          onClick={() => setShowStoryPanel(true)}
          className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-3 z-50 flex h-12 items-center gap-2 bg-[#c62828] px-5 text-xs font-bold text-white shadow-xl sm:bottom-4 sm:right-4"
        >
          <Plus size={15} /> Stories ({selected.length})
        </button>
      )}
    </main>
  );
}
