"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  MoveDown,
  MoveUp,
  Plus,
  Save,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type {
  EpaperEdition,
  EpaperLayout,
  EpaperPage,
  EpaperStory,
} from "@/lib/epaper/types";

type Props = {
  editionId: string;
};

const buttonClass =
  "inline-flex h-9 items-center justify-center gap-2 border border-black/15 bg-white px-3 text-xs font-bold hover:border-[#c62828] hover:text-[#c62828] disabled:opacity-40";

function makeId() {
  return crypto.randomUUID();
}

export default function EpaperEditor({ editionId }: Props) {
  const [edition, setEdition] = useState<EpaperEdition | null>(null);
  const [layout, setLayout] = useState<EpaperLayout | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [zoom, setZoom] = useState(80);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);

  const currentPage = layout?.pages[pageIndex] ?? null;

  const selectedStory = useMemo(
    () =>
      currentPage?.stories.find((story) => story.id === selectedStoryId) ?? null,
    [currentPage, selectedStoryId]
  );

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch(
          `/api/admin/epaper/${editionId}/layout`,
          { cache: "no-store" }
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load edition.");
        }

        if (!active) return;

        const loadedEdition = result.edition as EpaperEdition;
        setEdition(loadedEdition);

        if (loadedEdition.layout_json) {
          setLayout(loadedEdition.layout_json);
        } else {
          setLayout({
            version: 1,
            pageSize: "A4",
            orientation: "portrait",
            pages: [
              {
                id: makeId(),
                number: 1,
                title: "Front Page",
                stories: [],
              },
            ],
          });
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load edition.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [editionId]);

  const updateLayout = useCallback(
    (updater: (current: EpaperLayout) => EpaperLayout) => {
      setLayout((current) => (current ? updater(current) : current));
      setMessage("");
    },
    []
  );

  function updateStory(
    storyId: string,
    updates: Partial<EpaperStory>
  ) {
    updateLayout((current) => ({
      ...current,
      pages: current.pages.map((page, index) =>
        index !== pageIndex
          ? page
          : {
              ...page,
              stories: page.stories.map((story) =>
                story.id === storyId ? { ...story, ...updates } : story
              ),
            }
      ),
    }));
  }

  function removeStory(storyId: string) {
    updateLayout((current) => ({
      ...current,
      pages: current.pages.map((page, index) =>
        index !== pageIndex
          ? page
          : {
              ...page,
              stories: page.stories.filter((story) => story.id !== storyId),
            }
      ),
    }));

    setSelectedStoryId(null);
  }

  function moveStory(storyId: string, direction: -1 | 1) {
    updateLayout((current) => ({
      ...current,
      pages: current.pages.map((page, index) => {
        if (index !== pageIndex) return page;

        const stories = [...page.stories];
        const from = stories.findIndex((story) => story.id === storyId);
        const to = from + direction;

        if (from < 0 || to < 0 || to >= stories.length) return page;

        [stories[from], stories[to]] = [stories[to], stories[from]];

        return { ...page, stories };
      }),
    }));
  }

  function addPage() {
    if (!layout) return;

    const nextPage: EpaperPage = {
      id: makeId(),
      number: layout.pages.length + 1,
      title: `Page ${layout.pages.length + 1}`,
      stories: [],
    };

    updateLayout((current) => ({
      ...current,
      pages: [...current.pages, nextPage],
    }));

    setPageIndex(layout.pages.length);
    setSelectedStoryId(null);
  }

  function deleteCurrentPage() {
    if (!layout || layout.pages.length <= 1) return;

    const nextPages = layout.pages
      .filter((_, index) => index !== pageIndex)
      .map((page, index) => ({ ...page, number: index + 1 }));

    updateLayout((current) => ({ ...current, pages: nextPages }));
    setPageIndex(Math.max(0, pageIndex - 1));
    setSelectedStoryId(null);
  }

  async function saveLayout() {
    if (!layout || !edition) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/epaper/${editionId}/layout`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            layout,
            source_article_ids: edition.source_article_ids ?? [],
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save layout.");
      }

      setMessage("Draft saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save layout.");
    } finally {
      setSaving(false);
    }
  }

  function printNewspaper() {
    window.print();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#e5e5e5] text-sm text-gray-600">
        <Loader2 className="mr-2 animate-spin" size={18} />
        Loading newspaper editor...
      </main>
    );
  }

  if (error && !layout) {
    return (
      <main className="min-h-screen bg-[#f5f3ee] p-8">
        <p className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
        <Link href="/admin/epaper" className="mt-4 inline-block text-sm font-bold underline">
          Back to E-Paper
        </Link>
      </main>
    );
  }

  if (!layout || !edition) return null;

  return (
    <main className="min-h-screen bg-[#dedede] text-[#171717]">
      <header className="no-print sticky top-0 z-40 border-b border-black/10 bg-white">
        <div className="flex min-h-[66px] flex-wrap items-center justify-between gap-3 px-3 py-2 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/admin/epaper"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-black/15"
              title="Back to E-Paper"
            >
              <ArrowLeft size={17} />
            </Link>

            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828]">
                THE NEXT ANGLE · EDITOR
              </p>
              <h1 className="max-w-[240px] truncate text-sm font-black sm:max-w-md">
                {edition.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={buttonClass}
              onClick={() => setZoom((value) => Math.max(40, value - 10))}
            >
              <ZoomOut size={15} />
            </button>
            <span className="min-w-10 text-center text-xs font-bold">{zoom}%</span>
            <button
              type="button"
              className={buttonClass}
              onClick={() => setZoom((value) => Math.min(120, value + 10))}
            >
              <ZoomIn size={15} />
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={() => setZoom(80)}
            >
              Fit
            </button>
            <button
              type="button"
              onClick={saveLayout}
              disabled={saving}
              className="inline-flex h-9 items-center gap-2 bg-[#171717] px-4 text-xs font-bold text-white hover:bg-[#333] disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              Save Draft
            </button>
            <button
              type="button"
              onClick={printNewspaper}
              className="inline-flex h-9 items-center gap-2 bg-[#c62828] px-4 text-xs font-bold text-white hover:bg-[#a51f1f]"
            >
              <Download size={15} />
              Export PDF
            </button>
          </div>
        </div>
      </header>

      <div className="no-print flex min-h-[calc(100vh-66px)]">
        <aside className="hidden w-52 shrink-0 border-r border-black/10 bg-white p-3 md:block">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">
              Pages
            </p>
            <button
              type="button"
              onClick={addPage}
              title="Add page"
              className="flex h-7 w-7 items-center justify-center border border-black/15 hover:border-[#c62828]"
            >
              <Plus size={15} />
            </button>
          </div>

          <div className="space-y-3">
            {layout.pages.map((page, index) => (
              <button
                key={page.id}
                type="button"
                onClick={() => {
                  setPageIndex(index);
                  setSelectedStoryId(null);
                }}
                className={`w-full border p-2 text-left ${
                  pageIndex === index
                    ? "border-[#c62828] bg-red-50"
                    : "border-black/10 bg-[#f8f7f4]"
                }`}
              >
                <div className="flex aspect-[210/297] flex-col overflow-hidden bg-white p-2">
                  <span className="border-b-2 border-black pb-1 text-[6px] font-black">
                    THE NEXT ANGLE
                  </span>
                  <span className="mt-2 text-[7px] font-black leading-tight">
                    {page.stories[0]?.title || "Empty page"}
                  </span>
                  <span className="mt-2 grid grid-cols-2 gap-1">
                    {page.stories.slice(0, 4).map((story) => (
                      <span
                        key={story.id}
                        className="h-8 overflow-hidden bg-[#eee] p-1 text-[4px] leading-tight"
                      >
                        {story.title}
                      </span>
                    ))}
                  </span>
                </div>
                <span className="mt-2 block text-center text-[10px] font-bold">
                  {page.title}
                </span>
              </button>
            ))}
          </div>

          {layout.pages.length > 1 && (
            <button
              type="button"
              onClick={deleteCurrentPage}
              className="mt-4 flex h-9 w-full items-center justify-center gap-2 border border-red-200 text-xs font-bold text-red-600"
            >
              <Trash2 size={14} /> Delete page
            </button>
          )}
        </aside>

        <section className="min-w-0 flex-1 p-3 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={buttonClass}
                disabled={pageIndex === 0}
                onClick={() => {
                  setPageIndex((value) => value - 1);
                  setSelectedStoryId(null);
                }}
              >
                <ChevronLeft size={15} /> Previous
              </button>
              <span className="text-xs font-bold">
                {pageIndex + 1} / {layout.pages.length}
              </span>
              <button
                type="button"
                className={buttonClass}
                disabled={pageIndex >= layout.pages.length - 1}
                onClick={() => {
                  setPageIndex((value) => value + 1);
                  setSelectedStoryId(null);
                }}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>

            <button type="button" onClick={addPage} className={buttonClass}>
              <Plus size={15} /> Add Page
            </button>
          </div>

          <div className="overflow-auto pb-10">
            <article
              id="epaper-print-page"
              className="epaper-sheet mx-auto bg-white text-black shadow-xl"
              style={{
                width: `${Math.round(794 * (zoom / 80))}px`,
                minHeight: `${Math.round(1123 * (zoom / 80))}px`,
              }}
            >
              <div className="border-b-[5px] border-black px-8 pb-3 pt-7">
                <div className="flex items-center justify-between border-b border-black pb-2 text-[9px] font-bold uppercase tracking-wider">
                  <span>{edition.edition_date}</span>
                  <span>THE NEXT ANGLE</span>
                  <span>INDIA EDITION</span>
                </div>
                <h2 className="mt-3 text-center font-serif text-4xl font-black uppercase tracking-tight">
                  The Next Angle
                </h2>
                <p className="mt-1 text-center text-[9px] font-bold uppercase tracking-[0.25em]">
                  Independent Journalism · In-depth Perspectives
                </p>
              </div>

              <div className="px-8 py-6">
                <div className="mb-5 flex items-end justify-between border-b-2 border-black pb-2">
                  <h3 className="text-xl font-black uppercase">
                    {currentPage?.title}
                  </h3>
                  <span className="text-[9px] font-bold uppercase">
                    Page {pageIndex + 1}
                  </span>
                </div>

                {currentPage?.stories.length ? (
                  <div className="grid grid-cols-2 gap-5">
                    {currentPage.stories.map((story, index) => (
                      <article
                        key={story.id}
                        onClick={() => setSelectedStoryId(story.id)}
                        className={`min-w-0 cursor-pointer border-b border-black/25 pb-4 ${
                          story.layout === "lead" || index === 0
                            ? "col-span-2"
                            : ""
                        } ${
                          selectedStoryId === story.id
                            ? "outline outline-2 outline-[#c62828] outline-offset-4"
                            : ""
                        }`}
                      >
                        {story.imageUrl && story.imagePosition !== "none" && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={story.imageUrl}
                            alt=""
                            className="mb-3 w-full object-cover"
                            style={{
                              height: `${story.imageHeight}px`,
                              objectPosition: "center",
                            }}
                          />
                        )}

                        {story.category && (
                          <p className="mb-1 text-[8px] font-black uppercase tracking-widest text-[#c62828]">
                            {story.category}
                          </p>
                        )}

                        <h4
                          className={`font-serif font-black leading-tight ${
                            story.layout === "lead" || index === 0
                              ? "text-3xl"
                              : story.layout === "standard"
                                ? "text-xl"
                                : "text-base"
                          }`}
                        >
                          {story.title}
                        </h4>

                        {story.subtitle && (
                          <p className="mt-2 text-sm font-bold leading-snug text-gray-700">
                            {story.subtitle}
                          </p>
                        )}

                        <p className="mt-2 whitespace-pre-wrap text-[11px] leading-[1.65] text-gray-800">
                          {story.excerpt}
                        </p>

                        {story.author && (
                          <p className="mt-3 text-[8px] font-bold uppercase tracking-wider text-gray-500">
                            By {story.author}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="flex min-h-80 items-center justify-center border border-dashed border-black/20 text-sm text-gray-400">
                    This page is empty.
                  </div>
                )}
              </div>

              <div className="mx-8 mt-auto flex justify-between border-t-2 border-black py-3 text-[8px] font-bold uppercase tracking-wider">
                <span>THE NEXT ANGLE</span>
                <span>{edition.edition_date}</span>
                <span>{pageIndex + 1}</span>
              </div>
            </article>
          </div>
        </section>

        <aside className="hidden w-80 shrink-0 border-l border-black/10 bg-white p-4 xl:block">
          <p className="mb-4 text-[10px] font-black uppercase tracking-wider text-gray-500">
            Story Properties
          </p>

          {selectedStory ? (
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-bold">Headline</span>
                <textarea
                  rows={3}
                  value={selectedStory.title}
                  onChange={(event) =>
                    updateStory(selectedStory.id, { title: event.target.value })
                  }
                  className="w-full border border-black/15 p-2 text-sm outline-none focus:border-[#c62828]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold">Subtitle</span>
                <textarea
                  rows={2}
                  value={selectedStory.subtitle}
                  onChange={(event) =>
                    updateStory(selectedStory.id, { subtitle: event.target.value })
                  }
                  className="w-full border border-black/15 p-2 text-sm outline-none focus:border-[#c62828]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold">Story text</span>
                <textarea
                  rows={9}
                  value={selectedStory.excerpt}
                  onChange={(event) =>
                    updateStory(selectedStory.id, { excerpt: event.target.value })
                  }
                  className="w-full border border-black/15 p-2 text-sm leading-5 outline-none focus:border-[#c62828]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold">Image URL</span>
                <input
                  value={selectedStory.imageUrl}
                  onChange={(event) =>
                    updateStory(selectedStory.id, { imageUrl: event.target.value })
                  }
                  className="h-10 w-full border border-black/15 px-2 text-xs outline-none focus:border-[#c62828]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold">Story layout</span>
                <select
                  value={selectedStory.layout}
                  onChange={(event) =>
                    updateStory(selectedStory.id, {
                      layout: event.target.value as EpaperStory["layout"],
                    })
                  }
                  className="h-10 w-full border border-black/15 px-2 text-xs"
                >
                  <option value="lead">Lead story</option>
                  <option value="standard">Standard</option>
                  <option value="compact">Compact</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold">Image position</span>
                <select
                  value={selectedStory.imagePosition}
                  onChange={(event) =>
                    updateStory(selectedStory.id, {
                      imagePosition: event.target.value as EpaperStory["imagePosition"],
                    })
                  }
                  className="h-10 w-full border border-black/15 px-2 text-xs"
                >
                  <option value="top">Top</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                  <option value="none">No image</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold">
                  Image height ({selectedStory.imageHeight}px)
                </span>
                <input
                  type="range"
                  min="80"
                  max="320"
                  value={selectedStory.imageHeight}
                  onChange={(event) =>
                    updateStory(selectedStory.id, {
                      imageHeight: Number(event.target.value),
                    })
                  }
                  className="w-full accent-[#c62828]"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => moveStory(selectedStory.id, -1)}
                  className={buttonClass}
                >
                  <MoveUp size={14} /> Move up
                </button>
                <button
                  type="button"
                  onClick={() => moveStory(selectedStory.id, 1)}
                  className={buttonClass}
                >
                  <MoveDown size={14} /> Move down
                </button>
              </div>

              <button
                type="button"
                onClick={() => removeStory(selectedStory.id)}
                className="flex h-10 w-full items-center justify-center gap-2 border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} /> Remove story from page
              </button>

              <p className="text-[10px] leading-4 text-gray-400">
                Removing a story here only removes it from this newspaper layout.
                The original article remains unchanged.
              </p>
            </div>
          ) : (
            <div className="border border-dashed border-black/15 p-5 text-center">
              <ImageIcon className="mx-auto mb-3 text-gray-400" size={24} />
              <p className="text-sm font-bold">Select a story</p>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Click a story on the newspaper page to edit its headline, text,
                image and layout.
              </p>
            </div>
          )}
        </aside>
      </div>

      {message && (
        <div className="no-print fixed bottom-4 right-4 z-50 border border-green-200 bg-white px-4 py-3 text-sm font-bold text-green-700 shadow-lg">
          {message}
        </div>
      )}

      {error && (
        <div className="no-print fixed bottom-4 left-4 right-4 z-50 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-lg">
          {error}
        </div>
      )}

      <div className="print-pages hidden">
        {layout.pages.map((page, index) => (
          <article key={page.id} className="print-sheet">
            <header className="border-b-[5px] border-black px-8 pb-3 pt-7">
              <div className="flex justify-between border-b border-black pb-2 text-[9px] font-bold uppercase">
                <span>{edition.edition_date}</span>
                <span>THE NEXT ANGLE</span>
                <span>INDIA EDITION</span>
              </div>
              <h1 className="mt-3 text-center font-serif text-4xl font-black uppercase">
                The Next Angle
              </h1>
              <p className="mt-1 text-center text-[9px] font-bold uppercase tracking-widest">
                Independent Journalism · In-depth Perspectives
              </p>
            </header>

            <div className="px-8 py-6">
              <div className="mb-5 flex justify-between border-b-2 border-black pb-2">
                <h2 className="text-xl font-black uppercase">{page.title}</h2>
                <span className="text-[9px] font-bold">PAGE {index + 1}</span>
              </div>

              <div className="grid grid-cols-2 gap-5">
                {page.stories.map((story, storyIndex) => (
                  <article
                    key={story.id}
                    className={`min-w-0 border-b border-black/25 pb-4 ${
                      story.layout === "lead" || storyIndex === 0
                        ? "col-span-2"
                        : ""
                    }`}
                  >
                    {story.imageUrl && story.imagePosition !== "none" && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={story.imageUrl}
                        alt=""
                        className="mb-3 w-full object-cover"
                        style={{
                          height: `${story.imageHeight}px`,
                          objectPosition: "center",
                        }}
                      />
                    )}

                    {story.category && (
                      <p className="mb-1 text-[8px] font-black uppercase tracking-widest text-[#c62828]">
                        {story.category}
                      </p>
                    )}

                    <h3
                      className={`font-serif font-black leading-tight ${
                        story.layout === "lead" || storyIndex === 0
                          ? "text-3xl"
                          : story.layout === "standard"
                            ? "text-xl"
                            : "text-base"
                      }`}
                    >
                      {story.title}
                    </h3>

                    {story.subtitle && (
                      <p className="mt-2 text-sm font-bold">{story.subtitle}</p>
                    )}

                    <p className="mt-2 whitespace-pre-wrap text-[11px] leading-[1.65]">
                      {story.excerpt}
                    </p>

                    {story.author && (
                      <p className="mt-3 text-[8px] font-bold uppercase">
                        By {story.author}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>

            <footer className="mx-8 mt-auto flex justify-between border-t-2 border-black py-3 text-[8px] font-bold uppercase">
              <span>THE NEXT ANGLE</span>
              <span>{edition.edition_date}</span>
              <span>{index + 1}</span>
            </footer>
          </article>
        ))}
      </div>

      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 0;
        }

        @media print {
          html,
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .no-print {
            display: none !important;
          }

          .epaper-sheet {
            display: none !important;
          }

          .print-pages {
            display: block !important;
          }

          .print-sheet {
            display: flex !important;
            flex-direction: column !important;
            box-sizing: border-box !important;
            width: 210mm !important;
            height: 297mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: #fff !important;
            color: #000 !important;
            box-shadow: none !important;
            page-break-after: always;
            break-after: page;
          }

          .print-sheet:last-child {
            page-break-after: auto;
            break-after: auto;
          }
        }
      `}</style>

      <div className="hidden">
        <FileText />
        <ArrowLeftRight />
        <X />
      </div>
    </main>
  );
}