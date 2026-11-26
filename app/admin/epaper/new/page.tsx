
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  UploadCloud,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  BookOpen,
  Link2,
  MapPin,
} from "lucide-react";

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MAX_PAGE_COUNT = 200;

export default function EpaperUploadForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [editionDate, setEditionDate] = useState(getToday());
  const [pageCount, setPageCount] = useState("8");
  const [pdf, setPdf] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  useEffect(() => {
    if (!slugTouched) {
      setSlug(createSlug(title));
    }
  }, [title, slugTouched]);

  function handleFileChange(file: File | null) {
    setMessage("");
    setMessageType("");

    if (!file) {
      setPdf(null);
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a valid PDF file.");
      setMessageType("error");
      setPdf(null);
      return;
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      setMessage("PDF size must be greater than 0 and no more than 50 MB.");
      setMessageType("error");
      setPdf(null);
      return;
    }

    setPdf(file);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
    status: "draft" | "published"
  ) {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (!title.trim()) {
      setMessage("Please enter an edition title.");
      setMessageType("error");
      return;
    }

    if (!city.trim()) {
      setMessage("Please enter the city for this edition.");
      setMessageType("error");
      return;
    }

    if (!editionDate) {
      setMessage("Please select an edition date.");
      setMessageType("error");
      return;
    }

    if (!slug.trim()) {
      setMessage("Please enter a valid URL slug.");
      setMessageType("error");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setMessage(
        "Slug can contain lowercase letters, numbers and hyphens only."
      );
      setMessageType("error");
      return;
    }

    const parsedPageCount = Number(pageCount);

    if (
      !Number.isInteger(parsedPageCount) ||
      parsedPageCount < 1 ||
      parsedPageCount > MAX_PAGE_COUNT
    ) {
      setMessage(`Page count must be between 1 and ${MAX_PAGE_COUNT}.`);
      setMessageType("error");
      return;
    }

    if (!pdf) {
      setMessage("Please select a newspaper PDF.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("slug", slug.trim());
      formData.append("description", description.trim());
      formData.append("city", city.trim());
      formData.append("edition_date", editionDate);
      formData.append("page_count", String(parsedPageCount));
      formData.append("status", status);
      formData.append("pdf", pdf);

      const response = await fetch("/api/admin/epaper", {
        method: "POST",
        body: formData,
      });

      const responseText = await response.text();
      let result: { error?: string; message?: string } = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          responseText ||
            `Upload request failed with status ${response.status}.`
        );
      }

      if (!response.ok) {
        throw new Error(
          result.error ||
            `Unable to upload the edition (HTTP ${response.status}).`
        );
      }

      setMessage(
        status === "published"
          ? "Edition published successfully."
          : "Edition saved as draft successfully."
      );
      setMessageType("success");

      router.push("/admin/epaper");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Upload failed. Check your connection and try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f2f0ea] pb-8 text-[#171717] sm:pb-10">
      <div className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        <Link
          href="/admin/epaper"
          className="mb-5 inline-flex min-h-10 items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-gray-500 transition hover:text-[#c62828] sm:mb-7 sm:text-xs"
        >
          <ArrowLeft size={15} />
          Back to E-Paper
        </Link>

        <div className="mb-5 border-b-[3px] border-black pb-5 sm:mb-8 sm:pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-black text-white sm:h-12 sm:w-12">
              <BookOpen size={21} />
            </div>

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828] sm:text-[10px]">
                The Next Angle · Newsroom
              </p>

              <h1 className="mt-1 font-serif text-2xl font-black leading-none tracking-tight sm:text-4xl">
                Upload E-Paper
              </h1>
            </div>
          </div>

          <p className="mt-3 max-w-2xl text-xs leading-5 text-gray-600 sm:text-sm sm:leading-6">
            Upload your complete newspaper as a single PDF and assign it to
            its publication city.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            const submitter = (event.nativeEvent as SubmitEvent)
              .submitter as HTMLButtonElement | null;

            const status =
              submitter?.value === "published" ? "published" : "draft";

            void handleSubmit(event, status);
          }}
          className="space-y-4 sm:space-y-6"
        >
          {/* EDITION DETAILS */}
          <section className="border border-black/15 bg-white">
            <div className="border-b border-black/10 px-4 py-4 sm:px-7 sm:py-5">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828]">
                Publication information
              </p>

              <h2 className="mt-1 text-base font-black sm:text-lg">
                Edition Details
              </h2>

              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                Enter the information for this newspaper issue.
              </p>
            </div>

            <div className="space-y-4 p-4 sm:space-y-5 sm:p-7">
              {/* TITLE */}
              <div>
                <label
                  htmlFor="title"
                  className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.13em] sm:mb-2 sm:text-xs"
                >
                  Edition Title *
                </label>

                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Example: The Next Angle - Weekly Edition"
                  required
                  className="h-11 w-full min-w-0 border border-black/20 bg-white px-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#c62828] sm:h-12 sm:px-4"
                />
              </div>

              {/* CITY */}
              <div>
                <label
                  htmlFor="city"
                  className="mb-1.5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.13em] sm:mb-2 sm:text-xs"
                >
                  <MapPin size={14} className="text-[#c62828]" />
                  Publication City *
                </label>

                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Example: Ranchi, Patna, Delhi"
                  required
                  maxLength={100}
                  autoComplete="address-level2"
                  className="h-11 w-full min-w-0 border border-black/20 bg-white px-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#c62828] sm:h-12 sm:px-4"
                />

                <p className="mt-1.5 text-[10px] text-gray-500">
                  Select the city this newspaper edition belongs to. Use
                  consistent city names for accurate filtering.
                </p>
              </div>

              {/* SLUG */}
              <div>
                <label
                  htmlFor="slug"
                  className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.13em] sm:mb-2 sm:text-xs"
                >
                  URL Slug *
                </label>

                <div className="relative">
                  <Link2
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="slug"
                    type="text"
                    value={slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setSlug(createSlug(event.target.value));
                    }}
                    placeholder="weekly-edition"
                    required
                    className="h-11 w-full min-w-0 border border-black/20 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-[#c62828] sm:h-12 sm:pr-4"
                  />
                </div>

                <p className="mt-2 break-all text-[10px] text-gray-500 sm:text-xs">
                  Public URL: /epaper/{slug || "your-edition-slug"}
                </p>
              </div>

              {/* DESCRIPTION */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.13em] sm:mb-2 sm:text-xs"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Short description of this newspaper edition..."
                  rows={3}
                  className="min-h-[90px] w-full resize-y border border-black/20 bg-white px-3 py-3 text-sm outline-none transition focus:border-[#c62828] sm:px-4"
                />
              </div>

              {/* DATE AND PAGE COUNT */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <div>
                  <label
                    htmlFor="editionDate"
                    className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.13em] sm:mb-2 sm:text-xs"
                  >
                    Edition Date *
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id="editionDate"
                      type="date"
                      value={editionDate}
                      onChange={(event) =>
                        setEditionDate(event.target.value)
                      }
                      required
                      className="h-11 w-full min-w-0 border border-black/20 bg-white pl-9 pr-2 text-sm outline-none focus:border-[#c62828] sm:h-12 sm:px-4"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pageCount"
                    className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.13em] sm:mb-2 sm:text-xs"
                  >
                    Number of Pages *
                  </label>

                  <input
                    id="pageCount"
                    type="number"
                    min="1"
                    max={MAX_PAGE_COUNT}
                    value={pageCount}
                    onChange={(event) => setPageCount(event.target.value)}
                    required
                    className="h-11 w-full border border-black/20 bg-white px-3 text-sm outline-none focus:border-[#c62828] sm:h-12 sm:px-4"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* PDF UPLOAD */}
          <section className="border border-black/15 bg-white">
            <div className="border-b border-black/10 px-4 py-4 sm:px-7 sm:py-5">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828]">
                Document upload
              </p>

              <h2 className="mt-1 text-base font-black sm:text-lg">
                Newspaper PDF
              </h2>

              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                Upload the complete newspaper as a single PDF.
              </p>
            </div>

            <div className="p-4 sm:p-7">
              <label
                htmlFor="pdf"
                className="flex min-h-[165px] cursor-pointer flex-col items-center justify-center border-2 border-dashed border-black/20 bg-[#faf9f6] px-4 py-7 text-center transition hover:border-[#c62828] hover:bg-[#fcf8f5] sm:min-h-[200px] sm:px-5"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center bg-[#c62828]/10 text-[#c62828] sm:h-14 sm:w-14">
                  <UploadCloud size={27} />
                </div>

                <span className="text-xs font-black sm:text-sm">
                  {pdf ? "Replace PDF file" : "Select newspaper PDF"}
                </span>

                <span className="mt-2 text-[10px] text-gray-500 sm:text-xs">
                  Tap to browse files · PDF format · Maximum 50 MB
                </span>

                <input
                  id="pdf"
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(event) =>
                    handleFileChange(event.target.files?.[0] ?? null)
                  }
                />
              </label>

              {pdf && (
                <div className="mt-3 flex min-w-0 items-center justify-between gap-3 border border-black/10 bg-[#faf9f6] p-3 sm:mt-4 sm:p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#c62828]/10 text-[#c62828]">
                      <FileText size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="break-all text-xs font-bold sm:truncate sm:text-sm">
                        {pdf.name}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                        {(pdf.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPdf(null)}
                    aria-label="Remove PDF"
                    className="flex h-9 w-9 shrink-0 items-center justify-center border border-black/15 text-gray-600 transition hover:border-red-500 hover:text-red-600"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* FEEDBACK */}
          {message && (
            <div
              role="alert"
              className={`flex items-start gap-3 border p-3 text-xs leading-5 sm:p-4 sm:text-sm ${
                messageType === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {messageType === "success" ? (
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
              )}

              <p>{message}</p>
            </div>
          )}

          {/* ACTIONS */}
          <div className="grid grid-cols-1 gap-2 border-t border-black/15 pt-4 sm:flex sm:flex-row sm:justify-end sm:gap-3 sm:pt-5">
            <Link
              href="/admin/epaper"
              className="flex h-11 items-center justify-center border border-black/20 bg-white px-5 text-xs font-bold transition hover:bg-gray-100 sm:order-1 sm:h-12 sm:text-sm"
            >
              Cancel
            </Link>

            <button
              type="submit"
              value="draft"
              disabled={loading}
              className="flex h-11 items-center justify-center gap-2 border border-black/20 bg-white px-5 text-xs font-bold transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 sm:order-2 sm:h-12 sm:text-sm"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Save as Draft
            </button>

            <button
              type="submit"
              value="published"
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 bg-[#c62828] px-5 text-xs font-black uppercase tracking-[0.1em] text-white transition hover:bg-[#a51f1f] disabled:cursor-not-allowed disabled:opacity-50 sm:order-3 sm:text-sm"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Publish Edition
            </button>
          </div>
        </form>

        <div className="mt-7 border-t border-black/15 pt-4 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-gray-400 sm:text-left">
          The Next Angle · Weekly E-Paper · Every Friday
        </div>
      </div>
    </main>
  );
}
