
"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftToLine,
  ArrowRight,
  ArrowRightToLine,
  Download,
  Expand,
  Minus,
  Plus,
  X,
  Maximize2,
  PanelLeft,
  Share2,
  Copy,
  Check,
  Scissors,
  RotateCcw,
  MessageCircle,
  Send,
  Sun,
  Moon,
  BookOpen,
} from "lucide-react";
import {
  Document,
  Page,
  pdfjs,
} from "react-pdf";

import type { PDFPageProxy } from "pdfjs-dist";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc =
  `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type Edition = {
  title: string;
  slug: string;
  description: string | null;
  city: string | null;
  editionDate: string;
  pageCount: number;
  pdfUrl: string;
};

type EditionOption = {
  title: string;
  slug: string;
  city: string | null;
  editionDate: string;
};

type Point = {
  x: number;
  y: number;
};

type Selection = {
  start: Point;
  end: Point;
};

type FitMode = "width" | "page" | "manual";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function createShareImage(edition: Edition): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      reject(new Error("Unable to create share image."));
      return;
    }

    ctx.fillStyle = "#171717";
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#D71920";
    ctx.fillRect(75, 75, 9, 480);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 34px Arial";
    ctx.fillText("THE NEXT ANGLE", 125, 125);

    ctx.fillStyle = "#D71920";
    ctx.fillRect(125, 145, 230, 5);

    ctx.fillStyle = "#aaaaaa";
    ctx.font = "bold 21px Arial";
    ctx.fillText("THE FRIDAY EDITION", 125, 205);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 58px Arial";

    const words = edition.title.split(" ");
    const lines: string[] = [];
    let current = "";

    for (const word of words) {
      const test = current ? `${current} ${word}` : word;

      if (ctx.measureText(test).width > 950) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }

    if (current) lines.push(current);

    lines.slice(0, 3).forEach((line, index) => {
      ctx.fillText(line, 125, 300 + index * 72);
    });

    ctx.fillStyle = "#bdbdbd";
    ctx.font = "bold 23px Arial";

    ctx.fillText(
      `${formatDate(edition.editionDate)}  |  ${edition.city || "India"}  |  ${edition.pageCount} Pages`,
      125,
      545
    );

    ctx.fillStyle = "#D71920";
    ctx.fillRect(125, 575, 100, 5);

    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Unable to generate image."));
      },
      "image/png"
    );
  });
}

export default function EpaperViewerContent({
  edition,
  availableEditions,
}: {
  edition: Edition;
  availableEditions: EditionOption[];
}) {
  const router = useRouter();

  const [numPages, setNumPages] = useState(edition.pageCount);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageInput, setPageInput] = useState("1");

  const [fitMode, setFitMode] = useState<FitMode>("width");
  const [manualScale, setManualScale] = useState(1);

  const [pageSize, setPageSize] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const [containerWidth, setContainerWidth] = useState(900);
  const [containerHeight, setContainerHeight] = useState(700);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [darkWorkspace, setDarkWorkspace] = useState(false);

  const [shareOpen, setShareOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const [cutMode, setCutMode] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [cutMessage, setCutMessage] = useState("");
  const [cropBlob, setCropBlob] = useState<Blob | null>(null);
  const [cropPreviewUrl, setCropPreviewUrl] = useState("");

  const viewerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLElement>(null);
  const pageWrapRef = useRef<HTMLDivElement>(null);

  const formattedDate = formatDate(edition.editionDate);
  const currentCity = edition.city || edition.title;

  const editionUrl =
    `https://thenextangle.vercel.app/epaper/${edition.slug}`;

  // Fit calculations use the measured preview viewport and the actual PDF page size.
  const renderScale = useMemo(() => {
    if (!pageSize || !containerWidth || !containerHeight) return 1;

    const availableWidth = Math.max(220, containerWidth - 36);
    // The preview also contains the edition heading and page controls.
    const availableHeight = Math.max(240, containerHeight - 190);
    const widthScale = availableWidth / pageSize.width;
    const heightScale = availableHeight / pageSize.height;

    if (fitMode === "width") return Math.min(4.5, widthScale);
    if (fitMode === "page") return Math.min(4.5, widthScale, heightScale);
    return manualScale;
  }, [pageSize, containerWidth, containerHeight, fitMode, manualScale]);

  const zoomIn = useCallback(() => {
    setManualScale(Number(Math.min(4.5, renderScale + 0.1).toFixed(2)));
    setFitMode("manual");
  }, [renderScale]);

  const zoomOut = useCallback(() => {
    setManualScale(Number(Math.max(0.25, renderScale - 0.1).toFixed(2)));
    setFitMode("manual");
  }, [renderScale]);

  const fitWidth = useCallback(() => {
    setFitMode("width");
  }, []);

  const fitPage = useCallback(() => {
    setFitMode("page");
  }, []);

  const changePage = useCallback(
    (nextPage: number) => {
      const safePage = Math.max(
        1,
        Math.min(nextPage, numPages)
      );

      setPageNumber(safePage);
      setPageInput(String(safePage));
      setSelection(null);
    },
    [numPages]
  );

  function changeEdition(slug: string) {
    if (slug && slug !== edition.slug) {
      router.push(`/epaper/${slug}`, { scroll: false });
    }
  }

  function handlePageInput() {
    const parsed = Number(pageInput);

    if (!Number.isInteger(parsed)) {
      setPageInput(String(pageNumber));
      return;
    }

    changePage(parsed);
  }

  function handlePdfPageLoad(page: PDFPageProxy) {
    const viewport = page.getViewport({ scale: 1 });

    setPageSize({
      width: viewport.width,
      height: viewport.height,
    });
  }

  function handlePdfLoadSuccess({
    numPages: total,
  }: {
    numPages: number;
  }) {
    setNumPages(total);
    setPageNumber(1);
    setPageInput("1");
    setLoading(false);
    setError("");
  }

  function handlePdfLoadError(reason: Error) {
    console.error("E-Paper PDF loading error:", reason);
    setLoading(false);
    setError(
      "The newspaper PDF could not be loaded. Please try again."
    );
  }

  function getPointerPosition(
    event: ReactPointerEvent<HTMLDivElement>
  ): Point {
    const rect = event.currentTarget.getBoundingClientRect();

    return {
      x: Math.max(
        0,
        Math.min(event.clientX - rect.left, rect.width)
      ),
      y: Math.max(
        0,
        Math.min(event.clientY - rect.top, rect.height)
      ),
    };
  }

  function handleCutStart(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (!cutMode) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const point = getPointerPosition(event);

    setSelection({
      start: point,
      end: point,
    });

    setIsSelecting(true);
    setCutMessage("");
  }

  function handleCutMove(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (!cutMode || !isSelecting) return;

    const point = getPointerPosition(event);

    setSelection((current) =>
      current
        ? { ...current, end: point }
        : current
    );
  }

  function handleCutEnd(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (!cutMode || !selection) {
      setIsSelecting(false);
      return;
    }

    const finalSelection = {
      ...selection,
      end: getPointerPosition(event),
    };

    setSelection(finalSelection);
    setIsSelecting(false);

    window.requestAnimationFrame(() => {
      downloadSelectedArea(finalSelection);
    });
  }

  function downloadSelectedArea(
    selected: Selection | null = selection
  ) {
    if (!selected || !pageWrapRef.current) {
      setCutMessage("Select an area on the newspaper first.");
      return;
    }

    const sourceCanvas =
      pageWrapRef.current.querySelector("canvas");

    const overlay = pageWrapRef.current.querySelector(
      "[data-cut-overlay]"
    );

    if (!sourceCanvas || !overlay) {
      setCutMessage("The page is not ready. Please try again.");
      return;
    }

    const rect = overlay.getBoundingClientRect();

    const left = Math.min(
      selected.start.x,
      selected.end.x
    );

    const top = Math.min(
      selected.start.y,
      selected.end.y
    );

    const width = Math.abs(
      selected.end.x - selected.start.x
    );

    const height = Math.abs(
      selected.end.y - selected.start.y
    );

    if (width < 8 || height < 8) {
      setCutMessage("Select a larger area to crop.");
      return;
    }

    const ratioX = sourceCanvas.width / rect.width;
    const ratioY = sourceCanvas.height / rect.height;

    const sx = Math.round(left * ratioX);
    const sy = Math.round(top * ratioY);
    const sw = Math.round(width * ratioX);
    const sh = Math.round(height * ratioY);

    const safeWidth = Math.min(
      sw,
      sourceCanvas.width - sx
    );

    const safeHeight = Math.min(
      sh,
      sourceCanvas.height - sy
    );

    if (safeWidth <= 0 || safeHeight <= 0) {
      setCutMessage("Invalid crop selection.");
      return;
    }

    const output = document.createElement("canvas");
    output.width = safeWidth;
    output.height = safeHeight;

    const context = output.getContext("2d");

    if (!context) {
      setCutMessage("Unable to crop this section.");
      return;
    }

    context.drawImage(
      sourceCanvas,
      sx,
      sy,
      safeWidth,
      safeHeight,
      0,
      0,
      safeWidth,
      safeHeight
    );

    output.toBlob((blob) => {
      if (!blob) {
        setCutMessage("Unable to create crop image.");
        return;
      }

      if (cropPreviewUrl) {
        URL.revokeObjectURL(cropPreviewUrl);
      }

      setCropBlob(blob);
      setCropPreviewUrl(URL.createObjectURL(blob));
      setCutMessage("");
      setCutMode(false);
      setSelection(null);
    }, "image/png");
  }

  function closeCropPopup() {
    setCropPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return "";
    });

    setCropBlob(null);
  }

  async function shareCroppedImage() {
    if (!cropBlob) return;

    setSharing(true);
    setShareMessage("");

    try {
      const file = new File(
        [cropBlob],
        `${edition.slug}-page-${pageNumber}-crop.png`,
        { type: "image/png" }
      );

      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `${edition.title} — Page ${pageNumber}`,
          text: `A selected section from ${edition.title}.`,
          url: editionUrl,
          files: [file],
        });
      } else {
        setShareMessage(
          "Image sharing is not supported here. Use Copy Image."
        );
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        setShareMessage("");
      } else {
        setShareMessage("Unable to share this image.");
      }
    } finally {
      setSharing(false);
    }
  }

  async function copyCroppedImage() {
    if (!cropBlob) return;

    try {
      if (
        navigator.clipboard?.write &&
        typeof ClipboardItem !== "undefined"
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "image/png": cropBlob,
          }),
        ]);

        setShareMessage("Image copied to clipboard.");
      } else {
        setShareMessage(
          "Image copy is not supported in this browser."
        );
      }
    } catch {
      setShareMessage(
        "Could not copy image. Check clipboard permissions."
      );
    }
  }

  async function toggleFullscreen() {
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
  }

  async function copyEditionLink() {
    try {
      await navigator.clipboard.writeText(editionUrl);

      setCopied(true);
      setShareMessage("Edition link copied.");

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setShareMessage("Unable to copy the link.");
    }
  }

  async function shareEdition() {
    setSharing(true);
    setShareMessage("");

    try {
      const blob = await createShareImage(edition);

      const file = new File(
        [blob],
        `the-next-angle-${edition.slug}.png`,
        { type: "image/png" }
      );

      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: edition.title,
          text: `Read ${edition.title} - The Next Angle`,
          url: editionUrl,
          files: [file],
        });

        setShareMessage("Share window opened.");
      } else {
        const imageUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = imageUrl;
        anchor.download =
          `the-next-angle-${edition.slug}.png`;

        anchor.click();

        window.setTimeout(() => {
          URL.revokeObjectURL(imageUrl);
        }, 1000);

        setShareMessage("Share image downloaded.");
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        setShareMessage("");
      } else {
        setShareMessage("Unable to generate share image.");
      }
    } finally {
      setSharing(false);
    }
  }

  function downloadPdf() {
    const anchor = document.createElement("a");

    anchor.href = edition.pdfUrl;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.click();
  }


  useEffect(() => {
    setNumPages(edition.pageCount);
    setPageNumber(1);
    setPageInput("1");
    setPageSize(null);
    setLoading(true);
    setError("");
    setFitMode("width");
    setManualScale(1);
    setSidebarOpen(true);
    setSelection(null);
    setCutMode(false);
  }, [edition.slug, edition.pageCount]);

  useEffect(() => {
    const element = previewRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;

      if (!rect) return;

      setContainerWidth(Math.max(240, rect.width));
      setContainerHeight(Math.max(300, rect.height));
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    availableEditions.forEach((item) => {
      if (item.slug !== edition.slug) {
        router.prefetch(`/epaper/${item.slug}`);
      }
    });
  }, [availableEditions, edition.slug, router]);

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

      if (event.key === "+" || event.key === "=") {
        zoomIn();
      }

      if (event.key === "-") {
        zoomOut();
      }

      if (event.key === "Escape") {
        setSidebarOpen(false);
        setShareOpen(false);
        closeCropPopup();
        setCutMode(false);
        setSelection(null);
      }

      if (event.key.toLowerCase() === "f") {
        fitWidth();
      }
    }

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, [
    pageNumber,
    changePage,
    zoomIn,
    zoomOut,
    fitWidth,
  ]);

  useEffect(() => {
    function handleFullscreenChange() {
      setFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  useEffect(() => {
    return () => {
      if (cropPreviewUrl) {
        URL.revokeObjectURL(cropPreviewUrl);
      }
    };
  }, [cropPreviewUrl]);

  const progress =
    numPages > 0 ? (pageNumber / numPages) * 100 : 0;

  return (
    <main
      ref={viewerRef}
      className="flex h-[100dvh] min-h-0 flex-col overflow-hidden bg-[#171717] text-white"
    >
      {/* HEADER */}
      <header className="relative z-40 shrink-0 border-b border-white/10 bg-black">
        <div className="relative mx-auto flex h-[58px] items-center justify-between px-3 sm:h-[66px] sm:px-6">
          <Link
            href="/epaper"
            aria-label="Back to E-Paper archive"
            className="flex h-9 w-9 items-center justify-center border border-white/15 text-white transition hover:border-[#D71920] hover:bg-white/5"
          >
            <ArrowLeft size={17} />
          </Link>

          <Link
            href="/"
            aria-label="The Next Angle home"
            className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center"
          >
            <Image
              src="/logo/logo-white.png"
              alt="The Next Angle"
              width={240}
              height={70}
              priority
              className="h-7 w-auto object-contain sm:h-9"
            />
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="Share edition"
              title="Share edition"
              className="flex h-9 w-9 items-center justify-center border border-white/15 text-white transition hover:border-[#D71920] hover:bg-white/5"
            >
              <Share2 size={16} />
            </button>

            <button
              type="button"
              onClick={downloadPdf}
              aria-label="Download PDF"
              title="Download PDF"
              className="flex h-9 w-9 items-center justify-center border border-white/15 text-white transition hover:border-[#D71920] hover:bg-white/5"
            >
              <Download size={16} />
            </button>
          </div>
        </div>

        <div className="flex h-1 bg-[#333]">
          <div
            className="bg-[#D71920] transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* TOOLBAR */}
        <div className="border-t border-white/10 bg-[#222]">
          <div className="scrollbar-none flex min-w-0 items-center gap-1.5 overflow-x-auto px-2 py-2 sm:gap-2 sm:px-5">
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className={`flex h-9 shrink-0 items-center gap-2 border px-3 text-[11px] font-bold transition ${
                sidebarOpen
                  ? "border-[#D71920] bg-[#D71920] text-white"
                  : "border-white/15 bg-[#171717] text-white hover:border-white/40"
              }`}
            >
              <PanelLeft size={15} />
              Pages
            </button>

            <div className="mx-1 h-6 w-px shrink-0 bg-white/15" />

            <label className="flex min-w-0 shrink-0 items-center gap-1.5">
              <span className="text-[10px] text-white/50">Edition</span>
              <select
                value={edition.slug}
                onChange={(event) => changeEdition(event.target.value)}
                aria-label="Choose newspaper edition"
                className="h-9 max-w-[210px] border border-white/15 bg-[#171717] px-2 text-[11px] font-semibold text-white outline-none focus:border-[#D71920] sm:max-w-[320px]"
              >
                {availableEditions.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title} · {item.city || "India"} · {formatDate(item.editionDate)}
                  </option>
                ))}
              </select>
            </label>

            <div className="mx-1 h-6 w-px shrink-0 bg-white/15" />

            <button
              type="button"
              onClick={() => changePage(1)}
              disabled={pageNumber <= 1}
              title="First page"
              className="tool-button"
            >
              <ArrowLeftToLine size={16} />
            </button>

            <button
              type="button"
              onClick={() => changePage(pageNumber - 1)}
              disabled={pageNumber <= 1}
              title="Previous page"
              className="tool-button"
            >
              <ArrowLeft size={16} />
            </button>

            <div className="flex shrink-0 items-center gap-1.5 text-[11px]">
              <span className="text-white/60">Page</span>

              <input
                type="number"
                min={1}
                max={numPages}
                value={pageInput}
                onChange={(event) =>
                  setPageInput(event.target.value)
                }
                onBlur={handlePageInput}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handlePageInput();
                    event.currentTarget.blur();
                  }
                }}
                aria-label="Page number"
                className="h-9 w-12 border border-white/15 bg-[#171717] text-center text-xs font-bold text-white outline-none focus:border-[#D71920]"
              />

              <span className="text-white/60">
                / {numPages}
              </span>
            </div>

            <button
              type="button"
              onClick={() => changePage(pageNumber + 1)}
              disabled={pageNumber >= numPages}
              title="Next page"
              className="tool-button"
            >
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => changePage(numPages)}
              disabled={pageNumber >= numPages}
              title="Last page"
              className="tool-button"
            >
              <ArrowRightToLine size={16} />
            </button>

            <div className="mx-1 h-6 w-px shrink-0 bg-white/15" />

            <button
              type="button"
              onClick={zoomOut}
              disabled={renderScale <= 0.3}
              title="Zoom out"
              className="tool-button"
            >
              <Minus size={16} />
            </button>

            <span className="w-12 shrink-0 text-center text-[11px] font-bold tabular-nums text-white/70">
              {Math.round(renderScale * 100)}%
            </span>

            <button
              type="button"
              onClick={zoomIn}
              disabled={renderScale >= 3}
              title="Zoom in"
              className="tool-button"
            >
              <Plus size={16} />
            </button>

            <div className="mx-1 h-6 w-px shrink-0 bg-white/15" />

            <button
              type="button"
              onClick={() => setCutMode((active) => !active)}
              className={`flex h-9 shrink-0 items-center gap-1.5 px-3 text-[11px] font-black transition ${
                cutMode
                  ? "bg-red-700 text-white"
                  : "bg-[#087F3C] text-white hover:bg-[#066d32]"
              }`}
              title="Select and crop a newspaper section"
            >
              <Scissors size={15} />
              {cutMode ? "Cancel Cut" : "Cut"}
            </button>

            {cutMode && (
              <button
                type="button"
                onClick={() => {
                  setSelection(null);
                  setCutMessage("");
                }}
                title="Clear selection"
                className="tool-button"
              >
                <RotateCcw size={14} />
              </button>
            )}

            <div className="mx-1 h-6 w-px shrink-0 bg-white/15" />

            <button
              type="button"
              onClick={() => setDarkWorkspace((value) => !value)}
              title="Toggle reading background"
              className="tool-button"
            >
              {darkWorkspace ? (
                <Sun size={15} />
              ) : (
                <Moon size={15} />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="tool-button"
            >
              {fullscreen ? (
                <X size={16} />
              ) : (
                <Expand size={16} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden pb-16 md:pb-0">
        {/* THUMBNAILS */}
        {sidebarOpen && (
          <aside className="absolute inset-y-0 left-0 z-[60] flex h-full w-[210px] max-w-[82vw] shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#171717] shadow-2xl lg:relative lg:inset-auto lg:shadow-none">
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 px-4">
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-white/60">
                All Pages ({numPages})
              </span>

              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close thumbnails"
                className="flex h-8 w-8 items-center justify-center text-white hover:bg-white/10 lg:hidden"
              >
                <X size={16} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-3">
              <Document
                file={edition.pdfUrl}
                loading={
                  <p className="py-5 text-center text-xs text-white/50">
                    Loading thumbnails...
                  </p>
                }
                error={
                  <p className="py-5 text-center text-xs text-red-400">
                    Unable to load thumbnails.
                  </p>
                }
              >
                {Array.from(
                  { length: numPages },
                  (_, index) => {
                    const page = index + 1;

                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => {
                          changePage(page);
                        }}
                        className={`mb-4 block w-full border-2 p-1.5 text-left transition ${
                          pageNumber === page
                            ? "border-[#D71920] bg-white/10"
                            : "border-transparent hover:border-white/30"
                        }`}
                      >
                        <div className="overflow-hidden border border-white/10 bg-white">
                          <LazyPdfThumbnail pageNumber={page} width={155} />
                        </div>

                        <span
                          className={`mt-2 block text-center text-[10px] font-bold uppercase ${
                            pageNumber === page
                              ? "text-[#ff5757]"
                              : "text-white/50"
                          }`}
                        >
                          Page {page}
                        </span>
                      </button>
                    );
                  }
                )}
              </Document>
            </div>
          </aside>
        )}

        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close thumbnails"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 lg:hidden"
          />
        )}

        {/* PDF PREVIEW */}
        <section
          ref={previewRef}
          className={`flex min-w-0 flex-1 flex-col items-center overflow-auto px-2 py-3 transition-colors duration-200 sm:px-5 sm:py-5 ${
            darkWorkspace
              ? "bg-[#171717]"
              : "bg-[#d9dadd]"
          }`}
        >
          <div className="mb-3 flex w-full max-w-[1500px] items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-gray-500">
                THE NEXT ANGLE / E-PAPER
              </p>

              <h1 className={`mt-1 truncate text-xs font-bold sm:text-sm ${
                darkWorkspace ? "text-white/80" : "text-[#292929]"
              }`}>
                {edition.title}
              </h1>

              <p className="mt-0.5 text-[10px] text-gray-500">
                {edition.city || "India"} · {formattedDate}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Reading progress
              </p>
              <p className={`mt-1 text-xs font-black tabular-nums ${
                darkWorkspace ? "text-white" : "text-[#222]"
              }`}>
                {pageNumber} / {numPages}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 w-full max-w-4xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {cutMode && (
            <div className="mb-3 w-full max-w-[1500px] border border-green-300 bg-green-50 px-3 py-2 text-xs font-semibold text-green-800">
              Drag over the newspaper to select the section you want to crop.
            </div>
          )}

          {cutMessage && (
            <div
              role="status"
              className="mb-3 w-full max-w-[1500px] border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-gray-700"
            >
              {cutMessage}
            </div>
          )}

          <Document
            key={edition.pdfUrl}
            file={edition.pdfUrl}
            onLoadSuccess={handlePdfLoadSuccess}
            onLoadError={handlePdfLoadError}
            loading={
              <div className="flex min-h-[60vh] w-full items-center justify-center bg-white text-sm text-gray-500 shadow-xl">
                Opening newspaper...
              </div>
            }
            error={
              <div className="flex min-h-[60vh] w-full items-center justify-center bg-white text-sm text-red-600 shadow-xl">
                Unable to open this edition.
              </div>
            }
          >
            <div
              ref={pageWrapRef}
              className="relative mx-auto w-fit bg-white shadow-[0_12px_45px_rgba(0,0,0,0.22)]"
            >
              <Page
                pageNumber={pageNumber}
                scale={renderScale}
                onLoadSuccess={handlePdfPageLoad}
                renderTextLayer
                renderAnnotationLayer
                loading={null}
              />

              {cutMode && (
                <div
                  data-cut-overlay
                  className="absolute inset-0 z-20 touch-none"
                  style={{ cursor: "crosshair" }}
                  onPointerDown={handleCutStart}
                  onPointerMove={handleCutMove}
                  onPointerUp={handleCutEnd}
                  onPointerCancel={() => setIsSelecting(false)}
                >
                  {selection && (
                    <div
                      className="pointer-events-none absolute border-2 border-dashed border-[#07852f] bg-[#07852f]/20"
                      style={{
                        left: Math.min(
                          selection.start.x,
                          selection.end.x
                        ),
                        top: Math.min(
                          selection.start.y,
                          selection.end.y
                        ),
                        width: Math.abs(
                          selection.end.x - selection.start.x
                        ),
                        height: Math.abs(
                          selection.end.y - selection.start.y
                        ),
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          </Document>

          {loading && (
            <p className="mt-3 text-xs text-gray-500">
              Preparing your newspaper...
            </p>
          )}

          {/* BOTTOM NAVIGATION */}
          <div className="mt-4 hidden items-center gap-2 border border-black/10 bg-white p-1.5 shadow-sm sm:flex sm:gap-4 sm:p-2">
            <button
              type="button"
              onClick={() => changePage(pageNumber - 1)}
              disabled={pageNumber <= 1}
              className="flex h-9 items-center gap-1 px-2 text-[10px] font-bold text-[#222] transition hover:bg-gray-100 disabled:opacity-30 sm:px-4 sm:text-xs"
            >
              <ArrowLeft size={14} />
              Previous
            </button>

            <span className="min-w-14 text-center text-[10px] font-black tabular-nums text-[#222] sm:min-w-20 sm:text-xs">
              {pageNumber} / {numPages}
            </span>

            <button
              type="button"
              onClick={() => changePage(pageNumber + 1)}
              disabled={pageNumber >= numPages}
              className="flex h-9 items-center gap-1 px-2 text-[10px] font-bold text-[#222] transition hover:bg-gray-100 disabled:opacity-30 sm:px-4 sm:text-xs"
            >
              Next
              <ArrowRight size={14} />
            </button>
          </div>

          <p className="mt-4 hidden text-center text-[10px] text-gray-500 sm:block">
            ← Previous · → Next · + Zoom in · - Zoom out · F Fit Width · Esc Close
          </p>
        </section>
      </div>

      {/* MOBILE READER NAVIGATION */}
      <nav
        aria-label="E-paper reader navigation"
        className="fixed inset-x-0 bottom-0 z-[70] grid grid-cols-4 border-t border-white/15 bg-[#111] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <button type="button" onClick={() => setSidebarOpen((value) => !value)} className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[9px] font-bold ${sidebarOpen ? "text-[#ff5757]" : "text-white/75"}`}>
          <BookOpen size={18} /> Pages
        </button>
        <button type="button" onClick={() => changePage(pageNumber - 1)} disabled={pageNumber <= 1} className="flex min-h-14 flex-col items-center justify-center gap-1 text-[9px] font-bold text-white/75 disabled:opacity-30">
          <ArrowLeft size={18} /> Previous
        </button>
        <button type="button" onClick={() => changePage(pageNumber + 1)} disabled={pageNumber >= numPages} className="flex min-h-14 flex-col items-center justify-center gap-1 text-[9px] font-bold text-white/75 disabled:opacity-30">
          <ArrowRight size={18} /> Next
        </button>
        <button type="button" onClick={() => setShareOpen(true)} className="flex min-h-14 flex-col items-center justify-center gap-1 text-[9px] font-bold text-white/75">
          <Share2 size={18} /> Share
        </button>
      </nav>

      {/* CROP PREVIEW */}
      {cropPreviewUrl && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCropPopup();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-popup-title"
            className="w-full max-w-lg border border-black/10 bg-[#F5F4F0] text-[#171717] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#D71920]">
                  The Next Angle
                </p>
                <h2
                  id="crop-popup-title"
                  className="mt-1 text-sm font-black"
                >
                  Selected section · Page {pageNumber}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeCropPopup}
                aria-label="Close crop preview"
                className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-auto bg-[#e7e7e7] p-3 sm:p-4">
              <img
                src={cropPreviewUrl}
                alt={`Cropped section from ${edition.title}`}
                className="mx-auto h-auto max-w-full border border-black/10 bg-white shadow-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 p-3 sm:p-4">
              <button
                type="button"
                disabled={sharing}
                onClick={() => void shareCroppedImage()}
                className="flex h-11 items-center justify-center gap-2 bg-[#087F3C] px-3 text-xs font-black uppercase text-white transition hover:bg-[#066d32] disabled:opacity-50"
              >
                <Share2 size={15} />
                {sharing ? "Sharing..." : "Share"}
              </button>

              <button
                type="button"
                onClick={() => void copyCroppedImage()}
                className="flex h-11 items-center justify-center gap-2 border border-black/15 bg-white px-3 text-xs font-black uppercase text-[#171717] transition hover:border-[#087F3C]"
              >
                <Copy size={15} />
                Copy Image
              </button>
            </div>

            {shareMessage && (
              <p
                role="status"
                className="px-4 pb-3 text-center text-[10px] font-semibold text-gray-600"
              >
                {shareMessage}
              </p>
            )}
          </section>
        </div>
      )}

      {/* SHARE POPUP */}
      {shareOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShareOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reader-share-title"
            className="w-full max-w-md border border-black/10 bg-[#F5F4F0] text-[#171717] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D71920]">
                  The Next Angle
                </p>

                <h2
                  id="reader-share-title"
                  className="mt-1 text-sm font-black"
                >
                  Share this edition
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="Close share popup"
                className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white"
              >
                <X size={17} />
              </button>
            </div>

            <div className="m-4 border-l-4 border-[#D71920] bg-[#171717] p-5 text-white sm:p-7">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#ff5757]">
                The Friday Edition
              </p>

              <div className="my-4 h-1 w-12 bg-[#D71920]" />

              <h3 className="break-words text-2xl font-black leading-tight sm:text-3xl">
                {edition.title}
              </h3>

              {edition.description && (
                <p className="mt-3 line-clamp-2 text-xs leading-5 text-white/60">
                  {edition.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/20 pt-3 text-[9px] font-bold uppercase tracking-wider text-white/60">
                <span>{formattedDate}</span>
                {edition.city && <span>{edition.city}</span>}
                <span>{edition.pageCount} Pages</span>
              </div>

              <p className="mt-5 text-[8px] font-black uppercase tracking-[0.2em] text-white/40">
                thenextangle.vercel.app
              </p>
            </div>

            <div className="space-y-2 px-4 pb-4">
              <button
                type="button"
                disabled={sharing}
                onClick={() => void shareEdition()}
                className="flex h-11 w-full items-center justify-center gap-2 bg-[#D71920] px-4 text-xs font-black uppercase tracking-wider text-white transition hover:bg-[#b4161c] disabled:opacity-50"
              >
                <Share2 size={15} />
                {sharing ? "Preparing image..." : "Share Edition Image"}
              </button>

              <button
                type="button"
                onClick={() => void copyEditionLink()}
                className="flex h-11 w-full items-center justify-center gap-2 border border-black/15 bg-white px-4 text-xs font-black uppercase tracking-wider transition hover:border-[#D71920]"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Link Copied" : "Copy Edition Link"}
              </button>

              <div className="grid grid-cols-4 gap-2 pt-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${edition.title} — ${editionUrl}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Share on WhatsApp"
                  className="flex h-11 items-center justify-center border border-[#20C866] bg-[#20C866] text-white transition hover:bg-white hover:text-[#159447]"
                >
                  <MessageCircle size={19} />
                </a>

                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(editionUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Share on Facebook"
                  className="flex h-11 items-center justify-center border border-[#1877F2] bg-[#1877F2] text-white transition hover:bg-white hover:text-[#1877F2]"
                >
                  <FacebookIcon className="h-5 w-5" />
                </a>

                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(editionUrl)}&text=${encodeURIComponent(edition.title)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Share on Telegram"
                  className="flex h-11 items-center justify-center border border-[#229ED9] bg-[#229ED9] text-white transition hover:bg-white hover:text-[#1685bd]"
                >
                  <Send size={18} />
                </a>

                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(editionUrl)}&text=${encodeURIComponent(edition.title)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Share on X"
                  className="flex h-11 items-center justify-center border border-black bg-black text-lg font-black text-white transition hover:bg-white hover:text-black"
                >
                  𝕏
                </a>
              </div>

              {shareMessage && (
                <p
                  role="status"
                  className="py-1 text-center text-[10px] font-semibold text-[#555]"
                >
                  {shareMessage}
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      <style jsx global>{`
        .tool-button {
          display: flex;
          height: 36px;
          width: 36px;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: #171717;
          color: white;
          transition: background 160ms ease, border-color 160ms ease;
        }

        .tool-button:hover:not(:disabled) {
          border-color: rgba(255, 255, 255, 0.5);
          background: #303030;
        }

        .tool-button:disabled {
          cursor: not-allowed;
          opacity: 0.3;
        }

        .scrollbar-none {
          scrollbar-width: none;
        }

        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }

        .react-pdf__Page {
          background: white;
          line-height: 0;
        }

        .react-pdf__Page canvas {
          image-rendering: auto;
        }

        @media (max-width: 767px) {
          .react-pdf__Page canvas {
            max-width: 100%;
          }
        }

        .react-pdf__Page canvas {
          display: block;
          max-width: none;
          height: auto !important;
        }

        .react-pdf__Page__textContent {
          user-select: text;
        }

        .react-pdf__Page__annotations {
          pointer-events: auto;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}

function LazyPdfThumbnail({
  pageNumber,
  width,
}: {
  pageNumber: number;
  width: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="flex min-h-[190px] items-center justify-center bg-[#f4f2ed]">
      {visible ? (
        <Page
          pageNumber={pageNumber}
          width={width}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          loading={<div className="h-[190px] w-full animate-pulse bg-[#e8e6e1]" />}
        />
      ) : (
        <div className="h-[190px] w-full animate-pulse bg-[#e8e6e1]" />
      )}
    </div>
  );
}

function FacebookIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.7-1.6h1.8V3.8c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.5v3h2.8v8h3.2Z" />
    </svg>
  );
}
