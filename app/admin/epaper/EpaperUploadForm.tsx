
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

export default function EpaperUploadForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [editionDate, setEditionDate] = useState(getToday());
  const [pageCount, setPageCount] = useState("8");
  const [pdf, setPdf] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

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

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setMessage("Please select a valid PDF file.");
      setMessageType("error");
      setPdf(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setMessage("PDF size must be 50 MB or less.");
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
      setMessage("Slug can contain lowercase letters, numbers and hyphens only.");
      setMessageType("error");
      return;
    }

    const parsedPageCount = Number(pageCount);

    if (
      !Number.isInteger(parsedPageCount) ||
      parsedPageCount < 1 ||
      parsedPageCount > 200
    ) {
      setMessage("Page count must be between 1 and 200.");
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
      formData.append("edition_date", editionDate);
      formData.append("page_count", String(parsedPageCount));
      formData.append("status", status);
      formData.append("pdf", pdf);

      const response = await fetch("/api/admin/epaper", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to upload the edition.");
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
          : "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f3ee] px-4 py-8 text-[#171717] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/epaper"
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-black"
        >
          <ArrowLeft size={15} />
          Back to E-Paper
        </Link>

        <div className="mb-8 border-b border-black/15 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#c62828]">
            The Next Angle
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">
            Upload New Edition
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Add your newspaper PDF and publish it for readers.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            const submitter = (event.nativeEvent as SubmitEvent)
              .submitter as HTMLButtonElement | null;

            const status = submitter?.value === "published" ? "published" : "draft";

            void handleSubmit(event, status);
          }}
          className="space-y-6"
        >
          <section className="border border-black/10 bg-white p-5 sm:p-7">
            <div className="mb-6 border-b border-black/10 pb-4">
              <h2 className="text-lg font-black">Edition Details</h2>
              <p className="mt-1 text-xs text-gray-500">
                Enter the publication information.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="title"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Edition Title *
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Example: The Next Angle - Daily Edition"
                  required
                  className="h-12 w-full border border-black/15 bg-white px-4 text-sm outline-none transition focus:border-[#c62828]"
                />
              </div>

              <div>
                <label
                  htmlFor="slug"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  URL Slug *
                </label>
                <input
                  id="slug"
                  type="text"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(createSlug(event.target.value));
                  }}
                  placeholder="daily-edition"
                  required
                  className="h-12 w-full border border-black/15 bg-white px-4 text-sm outline-none transition focus:border-[#c62828]"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Public URL: /epaper/{slug || "your-edition-slug"}
                </p>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Short description of this newspaper edition..."
                  rows={3}
                  className="w-full resize-y border border-black/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#c62828]"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="editionDate"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider"
                  >
                    Edition Date *
                  </label>
                  <input
                    id="editionDate"
                    type="date"
                    value={editionDate}
                    onChange={(event) => setEditionDate(event.target.value)}
                    required
                    className="h-12 w-full border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#c62828]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pageCount"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider"
                  >
                    Number of Pages *
                  </label>
                  <input
                    id="pageCount"
                    type="number"
                    min="1"
                    max="200"
                    value={pageCount}
                    onChange={(event) => setPageCount(event.target.value)}
                    required
                    className="h-12 w-full border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#c62828]"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="border border-black/10 bg-white p-5 sm:p-7">
            <div className="mb-6 border-b border-black/10 pb-4">
              <h2 className="text-lg font-black">Newspaper PDF</h2>
              <p className="mt-1 text-xs text-gray-500">
                Upload the complete newspaper as a single PDF.
              </p>
            </div>

            <label
              htmlFor="pdf"
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-black/20 bg-[#faf9f6] px-5 py-8 text-center transition hover:border-[#c62828]"
            >
              <UploadCloud size={34} className="mb-3 text-[#c62828]" />

              <span className="text-sm font-bold">
                {pdf ? "Replace PDF file" : "Click to select your PDF"}
              </span>

              <span className="mt-2 text-xs text-gray-500">
                PDF format · Maximum 50 MB
              </span>

              <input
                id="pdf"
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0] ?? null)
                }
              />
            </label>

            {pdf && (
              <div className="mt-4 flex items-center justify-between gap-3 border border-black/10 bg-white p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="shrink-0 text-[#c62828]" size={24} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{pdf.name}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {(pdf.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPdf(null)}
                  aria-label="Remove PDF"
                  className="flex h-9 w-9 shrink-0 items-center justify-center border border-black/10 hover:border-red-500 hover:text-red-600"
                >
                  <X size={17} />
                </button>
              </div>
            )}
          </section>

          {message && (
            <div
              role="alert"
              className={`flex items-start gap-3 border p-4 text-sm ${
                messageType === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {messageType === "success" ? (
                <CheckCircle2 size={19} className="shrink-0" />
              ) : (
                <AlertCircle size={19} className="shrink-0" />
              )}
              <p>{message}</p>
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-black/10 pt-5 sm:flex-row">
            <Link
              href="/admin/epaper"
              className="flex h-12 items-center justify-center border border-black/15 bg-white px-6 text-sm font-bold hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              value="draft"
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 border border-black/20 bg-white px-6 text-sm font-bold hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && <Loader2 size={17} className="animate-spin" />}
              Save as Draft
            </button>

            <button
              type="submit"
              value="published"
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 bg-[#c62828] px-6 text-sm font-bold text-white hover:bg-[#a51f1f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && <Loader2 size={17} className="animate-spin" />}
              Publish Edition
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
