
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftToLine,
  ArrowRight,
  ArrowRightToLine,
  Download,
  Expand,
  FileText,
  Minus,
  Plus,
  X,
  Maximize2,
  PanelLeft,
} from "lucide-react";

import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc =
  `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type Edition = {
  title: string;
  description: string | null;
  editionDate: string;
  pageCount: number;
  pdfUrl: string;
};

export default function EpaperViewer({ edition }: { edition: Edition }) {
  const [numPages, setNumPages] = useState(edition.pageCount);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(900);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const viewerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${edition.editionDate}T00:00:00`));

  const changePage = useCallback(
    (nextPage: number) => {
      const safePage = Math.max(1, Math.min(nextPage, numPages));
      setPageNumber(safePage);
      setPageInput(String(safePage));
    },
    [numPages]
  );

  const zoomIn = () => {
    setScale((current) =>
      Math.min(2.5, Number((current + 0.1).toFixed(2)))
    );
  };

  const zoomOut = () => {
    setScale((current) =>
      Math.max(0.5, Number((current - 0.1).toFixed(2)))
    );
  };

  const fitPage = () => {
    setScale(1);
  };

  const toggleFullscreen = async () => {
    if (!viewerRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await viewerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setError("Fullscreen is not available in this browser.");
    }
  };

  function handlePageInput() {
    const parsed = Number(pageInput);

    if (!Number.isInteger(parsed)) {
      setPageInput(String(pageNumber));
      return;
    }

    changePage(parsed);
  }

  useEffect(() => {
    const element = previewRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;

      if (width) {
        setContainerWidth(Math.max(280, width - 48));
      }
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleKeyboard(event: KeyboardEvent) {
      const target = event.target;

      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        changePage(pageNumber + 1);
      }

      if (event.key === "ArrowLeft") {
        changePage(pageNumber - 1);
      }

      if (event.key === "Escape") {
        setSidebarOpen(false);
      }

      if (event.key === "+" || event.key === "=") {
        zoomIn();
      }

      if (event.key === "-") {
        zoomOut();
      }
    }

    window.addEventListener("keydown", handleKeyboard);

    return () => window.removeEventListener("keydown", handleKeyboard);
  }, [pageNumber, changePage]);

  useEffect(() => {
    function handleFullscreenChange() {
      setFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () =>
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
  }, []);

  const pageWidth = Math.min(
    containerWidth,
    1150
  );

  return (
    <main
      ref={viewerRef}
      className="flex min-h-screen flex-col bg-[#e5e5e5] text-[#171717]"
    >
      {/* E-PAPER TOOLBAR */}
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white">
        <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-3 px-3 py-2 sm:px-5 lg:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/epaper"
              title="Back to E-Paper Archive"
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-black/15 bg-white transition hover:border-[#c62828] hover:text-[#c62828]"
            >
              <ArrowLeft size={19} />
            </Link>

            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#c62828]">
                THE NEXT ANGLE
              </p>
              <h1 className="max-w-[240px] truncate text-sm font-black sm:max-w-md sm:text-base">
                {edition.title}
              </h1>
              <p className="text-[10px] text-gray-500">
                {formattedDate} · India Edition
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleFullscreen}
              title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="flex h-10 w-10 items-center justify-center border border-black/15 bg-white transition hover:border-[#c62828] hover:text-[#c62828]"
            >
              {fullscreen ? (
                <X size={18} />
              ) : (
                <Expand size={18} />
              )}
            </button>

            <a
              href={edition.pdfUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 items-center gap-2 bg-[#c62828] px-3 text-[10px] font-black uppercase tracking-wide text-white transition hover:bg-[#a51f1f] sm:px-5"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">PDF</span>
            </a>
          </div>
        </div>

        {/* READER CONTROLS */}
        <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-3 border-t border-black/10 bg-[#fafafa] px-3 py-2 sm:px-5 lg:px-7">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className={`flex h-9 items-center gap-2 border px-3 text-xs font-bold transition ${
                sidebarOpen
                  ? "border-[#c62828] bg-[#fff5f5] text-[#c62828]"
                  : "border-black/15 bg-white hover:border-black/40"
              }`}
            >
              <PanelLeft size={16} />
              <span className="hidden sm:inline">Pages</span>
            </button>

            <span className="hidden text-xs text-gray-500 sm:inline">
              {formattedDate}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="mr-1 flex items-center gap-1">
              <button
                type="button"
                onClick={() => changePage(1)}
                disabled={pageNumber <= 1}
                title="First page"
                className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white hover:border-[#c62828] disabled:opacity-30"
              >
                <ArrowLeftToLine size={16} />
              </button>

              <button
                type="button"
                onClick={() => changePage(pageNumber - 1)}
                disabled={pageNumber <= 1}
                title="Previous page"
                className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white hover:border-[#c62828] disabled:opacity-30"
              >
                <ArrowLeft size={16} />
              </button>

              <span className="hidden px-1 text-xs text-gray-600 sm:inline">
                Page
              </span>

              <input
                type="number"
                min={1}
                max={numPages}
                value={pageInput}
                onChange={(event) => setPageInput(event.target.value)}
                onBlur={handlePageInput}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handlePageInput();
                    event.currentTarget.blur();
                  }
                }}
                aria-label="Page number"
                className="h-9 w-12 border border-black/15 bg-white text-center text-xs font-bold outline-none focus:border-[#c62828]"
              />

              <span className="px-1 text-xs text-gray-500">
                / {numPages}
              </span>

              <button
                type="button"
                onClick={() => changePage(pageNumber + 1)}
                disabled={pageNumber >= numPages}
                title="Next page"
                className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white hover:border-[#c62828] disabled:opacity-30"
              >
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => changePage(numPages)}
                disabled={pageNumber >= numPages}
                title="Last page"
                className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white hover:border-[#c62828] disabled:opacity-30"
              >
                <ArrowRightToLine size={16} />
              </button>
            </div>

            <div className="mx-1 hidden h-7 w-px bg-black/15 sm:block" />

            <button
              type="button"
              onClick={zoomOut}
              disabled={scale <= 0.5}
              title="Zoom out"
              className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white hover:border-[#c62828] disabled:opacity-30"
            >
              <Minus size={16} />
            </button>

            <span className="w-12 text-center text-xs font-semibold tabular-nums">
              {Math.round(scale * 100)}%
            </span>

            <button
              type="button"
              onClick={zoomIn}
              disabled={scale >= 2.5}
              title="Zoom in"
              className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white hover:border-[#c62828] disabled:opacity-30"
            >
              <Plus size={16} />
            </button>

            <button
              type="button"
              onClick={fitPage}
              className="ml-1 flex h-9 items-center gap-1.5 border border-black/15 bg-white px-3 text-xs font-bold hover:border-[#c62828] hover:text-[#c62828]"
            >
              <Maximize2 size={14} />
              Fit
            </button>
          </div>
        </div>
      </header>

      {/* READER WORKSPACE */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* PAGE THUMBNAILS */}
        {sidebarOpen && (
          <aside className="fixed bottom-0 left-0 top-0 z-40 flex w-[190px] flex-col border-r border-black/10 bg-white shadow-xl lg:sticky lg:top-[122px] lg:z-10 lg:h-[calc(100vh-122px)] lg:shadow-none">
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-black/10 px-4">
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-500">
                All Pages ({numPages})
              </span>

              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close page thumbnails"
                className="flex h-7 w-7 items-center justify-center hover:bg-gray-100 lg:hidden"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              <Document
                file={edition.pdfUrl}
                loading={
                  <p className="py-5 text-center text-xs text-gray-500">
                    Loading pages...
                  </p>
                }
                error={
                  <p className="py-5 text-center text-xs text-red-600">
                    Unable to load thumbnails.
                  </p>
                }
              >
                {Array.from({ length: numPages }, (_, index) => {
                  const page = index + 1;

                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => changePage(page)}
                      className={`mb-4 block w-full border-2 p-1.5 text-left transition ${
                        pageNumber === page
                          ? "border-[#c62828] bg-[#fff5f5]"
                          : "border-transparent hover:border-black/20"
                      }`}
                    >
                      <div className="overflow-hidden border border-black/10 bg-white">
                        <Page
                          pageNumber={page}
                          width={155}
                          renderTextLayer={false}
                          renderAnnotationLayer={false}
                        />
                      </div>

                      <span
                        className={`mt-2 block text-center text-[10px] font-bold uppercase ${
                          pageNumber === page
                            ? "text-[#c62828]"
                            : "text-gray-500"
                        }`}
                      >
                        Page {page}
                      </span>
                    </button>
                  );
                })}
              </Document>
            </div>
          </aside>
        )}

        {/* MOBILE SIDEBAR OVERLAY */}
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close page thumbnails"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        )}

        {/* MAIN PDF PREVIEW */}
        <section
          ref={previewRef}
          className="flex min-w-0 flex-1 flex-col items-center overflow-auto bg-[#dedfe1] px-3 py-5 sm:px-6 sm:py-7 lg:px-8"
        >
          <div className="mb-4 flex w-full max-w-[1400px] items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-500">
                Newspaper Preview
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {edition.title}
              </p>
            </div>

            <span className="text-xs font-semibold tabular-nums text-gray-500">
              Page {pageNumber} of {numPages}
            </span>
          </div>

          {error && (
            <div className="mb-4 w-full max-w-4xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <Document
            file={edition.pdfUrl}
            onLoadSuccess={({ numPages: total }) => {
              setNumPages(total);
              setLoading(false);
              setError("");
              setPageNumber(1);
              setPageInput("1");
            }}
            onLoadError={(reason) => {
              console.error("E-Paper PDF loading error:", reason);
              setLoading(false);
              setError("The newspaper PDF could not be loaded. Please try again.");
            }}
            loading={
              <div className="flex min-h-[65vh] w-full items-center justify-center bg-white text-sm text-gray-500 shadow-sm">
                Loading newspaper...
              </div>
            }
            error={
              <div className="flex min-h-[65vh] w-full items-center justify-center bg-white text-sm text-red-600 shadow-sm">
                Unable to open this edition.
              </div>
            }
          >
            <div className="mx-auto w-fit max-w-none bg-white shadow-[0_8px_35px_rgba(0,0,0,0.18)]">
              <Page
                key={`${pageNumber}-${Math.round(containerWidth)}-${scale}`}
                pageNumber={pageNumber}
                width={pageWidth}
                scale={scale}
                renderTextLayer
                renderAnnotationLayer
                loading={
                  <div className="flex min-h-[65vh] items-center justify-center bg-white px-10 text-sm text-gray-500">
                    Rendering newspaper page...
                  </div>
                }
              />
            </div>
          </Document>

          {loading && (
            <p className="mt-4 text-xs text-gray-500">
              Preparing your newspaper...
            </p>
          )}

          {/* BOTTOM PAGE NAVIGATION */}
          <div className="mt-7 flex items-center gap-3 border border-black/10 bg-white p-2 shadow-sm">
            <button
              type="button"
              onClick={() => changePage(pageNumber - 1)}
              disabled={pageNumber <= 1}
              className="flex h-9 items-center gap-2 px-3 text-xs font-bold hover:bg-gray-100 disabled:opacity-30"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <span className="min-w-16 text-center text-xs font-black tabular-nums">
              {pageNumber} / {numPages}
            </span>

            <button
              type="button"
              onClick={() => changePage(pageNumber + 1)}
              disabled={pageNumber >= numPages}
              className="flex h-9 items-center gap-2 px-3 text-xs font-bold hover:bg-gray-100 disabled:opacity-30"
            >
              <span className="hidden sm:inline">Next</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <p className="mt-5 text-center text-[10px] text-gray-500">
            Keyboard shortcuts: ← Previous · → Next · + Zoom in · - Zoom out
          </p>
        </section>
      </div>
    </main>
  );
}
