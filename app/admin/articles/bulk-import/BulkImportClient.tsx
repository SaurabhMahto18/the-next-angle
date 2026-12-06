
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";

import {
  ArrowLeft,
  FileUp,
  Download,
  AlertTriangle,
  CheckCircle2,
  CircleX,
  Loader2,
  UploadCloud,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
};

type Author = {
  id: string;
  name: string;
  slug: string;
};

type Props = {
  categories: Category[];
  subcategories: Subcategory[];
  authors: Author[];
};

type ImportRow = {
  title: string;
  slug: string;
  subtitle?: string;
  excerpt?: string;
  content: string;
  wordCount: number;

  category?: string;
  subcategory?: string;
  author?: string;

  reading_time?: number;

  seo_title?: string;
  seo_description?: string;

  is_featured?: boolean;
  is_trending?: boolean;
  is_daily?: boolean;

  categoryId?: string;
  subcategoryId?: string;
  authorId?: string;

  errors: string[];
  duplicate: boolean;
  selected: boolean;
};

type ImportReport = {
  imported: number;
  scheduled?: { title: string; scheduledAt: string }[];
  failed: {
    title: string;
    error: string;
  }[];
};

const headerClass =
  "text-[10px] font-black uppercase tracking-[0.12em] text-[#77746D]";

function normalize(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, " ");
}

function truthy(value: unknown) {
  return ["true", "1", "yes", "y"].includes(normalize(value));
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function countWords(content: string) {
  const plainText = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/[#>*_`~|\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plainText ? plainText.split(" ").filter(Boolean).length : 0;
}

function parseFile(file: File): Promise<Record<string, unknown>[]> {
  return new Promise(async (resolve, reject) => {
    try {
      const extension = file.name.split(".").pop()?.toLowerCase();

      if (extension === "json") {
        const parsed = JSON.parse(await file.text());

        const data = Array.isArray(parsed)
          ? parsed
          : parsed?.articles;

        if (!Array.isArray(data)) {
          throw new Error(
            'JSON must contain an array or an "articles" array.'
          );
        }

        resolve(data);
        return;
      }

      if (extension === "csv") {
        const text = await file.text();

        const workbook = XLSX.read(text, {
          type: "string",
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        resolve(
          XLSX.utils.sheet_to_json(sheet, {
            defval: "",
          })
        );

        return;
      }

      if (extension === "xlsx" || extension === "xls") {
        const buffer = await file.arrayBuffer();

        const workbook = XLSX.read(buffer, {
          type: "array",
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        resolve(
          XLSX.utils.sheet_to_json(sheet, {
            defval: "",
          })
        );

        return;
      }

      throw new Error(
        "Unsupported file. Please upload CSV, XLSX, XLS or JSON."
      );
    } catch (error) {
      reject(error);
    }
  });
}

export default function BulkImportClient({
  categories,
  subcategories,
  authors,
}: Props) {
  const router = useRouter();

  const [rows, setRows] = useState<ImportRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [report, setReport] = useState<ImportReport | null>(null);

  const mainCategories = useMemo(
    () => categories.filter((item) => !item.parent_id),
    [categories]
  );

  function mapRows(rawRows: Record<string, unknown>[]) {
    const localSlugs = new Set<string>();

    return rawRows.map((raw) => {
      const normalized: Record<string, unknown> = {};

      for (const [key, value] of Object.entries(raw)) {
        normalized[
          normalize(key).replace(/\s+/g, "_")
        ] = value;
      }

      const title = String(
        normalized.title ?? normalized.headline ?? ""
      ).trim();

      const slug = String(
        normalized.slug ?? slugify(title)
      ).trim();

      const categoryName = String(
        normalized.category ??
        normalized.main_category ??
        ""
      ).trim();

      const subcategoryName = String(
        normalized.subcategory ??
        normalized.sub_category ??
        ""
      ).trim();

      const authorName = String(
        normalized.author ??
        normalized.author_name ??
        ""
      ).trim();

      const category = mainCategories.find(
        (item) =>
          normalize(item.name) === normalize(categoryName) ||
          normalize(item.slug) === normalize(categoryName)
      );

      const subcategory = subcategories.find(
        (item) =>
          normalize(item.name) === normalize(subcategoryName) ||
          normalize(item.slug) === normalize(subcategoryName)
      );

      const author = authors.find(
        (item) =>
          normalize(item.name) === normalize(authorName) ||
          normalize(item.slug) === normalize(authorName)
      );

      const content = String(
        normalized.content ??
        normalized.article ??
        normalized.body ??
        ""
      ).trim();

      const errors: string[] = [];

      if (!title) errors.push("Title is required");

      if (!slug) errors.push("Slug is required");

      const wordCount = countWords(content);
      if (!content) errors.push("Content is required");
      else if (wordCount < 800 || wordCount > 1500) {
        errors.push(`Main content must be 800–1,500 words (currently ${wordCount}).`);
      }

      if (!categoryName || !category) {
        errors.push(
          categoryName
            ? `Category not matched: ${categoryName}`
            : "Category is required"
        );
      }

      if (
        subcategoryName &&
        (
          !subcategory ||
          (category && subcategory.category_id !== category.id)
        )
      ) {
        errors.push(
          `Subcategory not matched to category: ${subcategoryName}`
        );
      }

      if (!author) {
        errors.push(
          authorName
            ? `Author not matched: ${authorName}`
            : "Author is required"
        );
      }

      const duplicate = localSlugs.has(slug);

      localSlugs.add(slug);

      if (duplicate) {
        errors.push("Duplicate slug in uploaded file");
      }

      return {
        title,
        slug,

        subtitle: String(normalized.subtitle ?? "").trim(),

        excerpt: String(
          normalized.excerpt ??
          normalized.summary ??
          ""
        ).trim(),

        content,
        wordCount,

        category: categoryName,
        subcategory: subcategoryName,
        author: authorName,

        reading_time:
          Number(
            normalized.reading_time ??
            normalized.readingtime ??
            0
          ) || undefined,

        seo_title: String(
          normalized.seo_title ?? ""
        ).trim(),

        seo_description: String(
          normalized.seo_description ?? ""
        ).trim(),

        is_featured: truthy(
          normalized.is_featured ??
          normalized.featured
        ),

        is_trending: truthy(
          normalized.is_trending ??
          normalized.trending
        ),

        is_daily: truthy(
          normalized.is_daily ??
          normalized.daily_angle
        ),

        categoryId: category?.id,
        subcategoryId: subcategory?.id,
        authorId: author?.id,

        errors,
        duplicate: false,
        selected: errors.length === 0,
      } satisfies ImportRow;
    });
  }

  async function handleFile(file?: File) {
    if (!file) return;

    setBusy(true);
    setMessage("");
    setReport(null);
    setRows([]);

    try {
      const rawRows = await parseFile(file);

      if (!rawRows.length) {
        throw new Error("The selected file contains no rows.");
      }

      if (rawRows.length > 100) {
        throw new Error(
          "Maximum 100 articles per import. Please split your file into smaller batches."
        );
      }

      const mappedRows = mapRows(rawRows);

      const response = await fetch(
        "/api/admin/articles/bulk-import",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "check",
            slugs: mappedRows
              .map((row) => row.slug)
              .filter(Boolean),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not check duplicate slugs."
        );
      }

      const existing = new Set<string>(
        result.existingSlugs ?? []
      );

      const finalRows = mappedRows.map((row) => {
        const duplicate = existing.has(row.slug);

        const errors = duplicate
          ? [
              ...row.errors,
              "Slug already exists in the database",
            ]
          : row.errors;

        return {
          ...row,
          duplicate,
          errors,
          selected: errors.length === 0,
        };
      });

      setRows(finalRows);
      setFileName(file.name);

      setMessage(
        `${finalRows.length} rows loaded. Review validation results before importing.`
      );
    } catch (error) {
      setRows([]);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not read this file."
      );
    } finally {
      setBusy(false);
    }
  }

  const validCount = rows.filter(
    (row) => row.errors.length === 0
  ).length;

  const selectedCount = rows.filter(
    (row) => row.selected && row.errors.length === 0
  ).length;

  function toggleRow(index: number, checked: boolean) {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index
          ? { ...row, selected: checked }
          : row
      )
    );
  }

  function toggleAll(checked: boolean) {
    setRows((current) =>
      current.map((row) => ({
        ...row,
        selected: checked && row.errors.length === 0,
      }))
    );
  }

  async function importSelected() {
    const selected = rows.filter(
      (row) => row.selected && row.errors.length === 0
    );

    if (!selected.length) return;

    setBusy(true);
    setMessage("");
    setReport(null);

    try {
      const response = await fetch(
        "/api/admin/articles/bulk-import",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "import",

            rows: selected.map((row) => ({
              title: row.title,
              slug: row.slug,
              subtitle: row.subtitle,
              excerpt: row.excerpt,
              content: row.content,

              categoryId: row.categoryId,
              subcategoryId: row.subcategoryId,
              authorId: row.authorId,

              readingTime: row.reading_time,

              seoTitle: row.seo_title,
              seoDescription: row.seo_description,

              isFeatured: row.is_featured,
              isTrending: row.is_trending,
              isDaily: row.is_daily,
            })),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Import failed.");
      }

      setReport(result);

      setMessage(
        `Import finished: ${result.imported} article(s) scheduled.`
      );

      if (result.imported > 0) {
        router.refresh();
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Import failed."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto max-w-[1340px] px-3 py-5 sm:px-6 lg:px-8">

        <header className="mb-6 flex items-center justify-between border-b border-[#E7E4DC] pb-4">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              THE NEXT ANGLE
            </p>

            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#888]">
              Content Desk / Bulk Import
            </p>
          </div>

          <Link
            href="/admin/articles"
            className="inline-flex items-center gap-2 border border-[#E7E4DC] bg-white px-3 py-2 text-xs font-bold"
          >
            <ArrowLeft size={14} />
            Articles
          </Link>
        </header>

        <section className="mb-6 bg-[#101114] p-5 text-white sm:p-8">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F07878]">
            Editorial Operations
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Bulk Story Import
            <span className="text-[#D52B2B]">.</span>
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">
            Upload up to 100 stories at a time. Review field
            matching, validate 800–1,500-word stories and schedule them every 30 minutes.
          </p>
        </section>

        <section className="border border-[#E7E4DC] bg-white p-5 sm:p-7">

          <div className="flex items-center gap-3">
            <div className="bg-[#F7F5F0] p-3 text-[#D52B2B]">
              <UploadCloud size={20} />
            </div>

            <div>
              <h2 className="font-black">
                Upload source file
              </h2>

              <p className="mt-1 text-xs text-[#888]">
                CSV, XLSX, XLS or JSON · Maximum 100 stories
              </p>
            </div>
          </div>

          <label className="mt-5 flex min-h-44 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[#DCD8CE] bg-[#FAF9F6] p-5 text-center transition hover:border-[#D52B2B]">

            <input
              type="file"
              accept=".csv,.xlsx,.xls,.json,application/json,text/csv"
              className="hidden"
              disabled={busy}
              onChange={(event) => {
                handleFile(event.target.files?.[0]);
                event.currentTarget.value = "";
              }}
            />

            {busy ? (
              <Loader2
                className="animate-spin text-[#D52B2B]"
                size={26}
              />
            ) : (
              <FileUp
                className="text-[#D52B2B]"
                size={26}
              />
            )}

            <span className="mt-3 text-sm font-bold">
              {busy
                ? "Please wait..."
                : "Choose a file"}
            </span>

            <span className="mt-1 text-xs text-[#999]">
              {fileName || "Select CSV, Excel or JSON"}
            </span>
          </label>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <a
              href="/bulk-article-import-template.csv"
              download
              className="inline-flex items-center gap-2 text-xs font-bold text-[#555] underline"
            >
              <Download size={14} />
              Download CSV template
            </a>

            <p className="text-[10px] text-[#999]">
              Required: title, content, category, author
            </p>
          </div>
        </section>

        {message && (
          <p
            role="status"
            className="mt-4 border border-[#E7E4DC] bg-white p-3 text-sm"
          >
            {message}
          </p>
        )}

        {rows.length > 0 && (
          <section className="mt-6 border border-[#E7E4DC] bg-white">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E4DC] p-4 sm:p-5">

              <div>
                <h2 className="font-black">
                  Import preview
                </h2>

                <p className="mt-1 text-xs text-[#888]">
                  {rows.length} rows · {validCount} valid · {rows.length - validCount} need attention · 30-minute publishing interval
                </p>
              </div>

              <button
                disabled={busy || selectedCount === 0}
                onClick={importSelected}
                className="inline-flex min-h-10 items-center gap-2 bg-[#D52B2B] px-4 text-xs font-black uppercase tracking-wider text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? (
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCircle2 size={14} />
                )}

                Schedule {selectedCount} Articles
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-xs">

                <thead className="bg-[#F7F6F2]">
                  <tr>
                    <th className={`px-3 py-3 ${headerClass}`}>
                      <input
                        type="checkbox"
                        checked={
                          validCount > 0 &&
                          selectedCount === validCount
                        }
                        onChange={(event) =>
                          toggleAll(event.target.checked)
                        }
                        aria-label="Select all valid rows"
                        className="accent-[#D52B2B]"
                      />
                    </th>

                    {[
                      "Story",
                      "Category / Subcategory",
                      "Author",
                      "Words",
                      "Status",
                    ].map((label) => (
                      <th
                        key={label}
                        className={`px-3 py-3 ${headerClass}`}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, index) => (
                    <tr
                      key={`${row.slug}-${index}`}
                      className="border-t border-[#EEEAE2] align-top"
                    >
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          checked={
                            row.selected && row.errors.length === 0
                          }
                          disabled={row.errors.length > 0}
                          onChange={(event) =>
                            toggleRow(index, event.target.checked)
                          }
                          className="accent-[#D52B2B]"
                          aria-label={`Select ${row.title}`}
                        />
                      </td>

                      <td className="max-w-[330px] px-3 py-3">
                        <p className="font-bold text-[#222]">
                          {row.title || "Untitled"}
                        </p>

                        <p className="mt-1 font-mono text-[10px] text-[#999]">
                          {row.slug}
                        </p>
                      </td>

                      <td className="px-3 py-3">
                        <p>{row.category || "—"}</p>

                        <p className="mt-1 text-[#999]">
                          {row.subcategory || "No subcategory"}
                        </p>
                      </td>

                      <td className="px-3 py-3">
                        {row.author || "—"}
                      </td>

                      <td className="px-3 py-3 font-mono">
                        <span className={row.wordCount >= 800 && row.wordCount <= 1500 ? "text-green-700" : "text-[#B42318]"}>{row.wordCount}</span>
                      </td>

                      <td className="px-3 py-3">
                        {row.errors.length > 0 ? (
                          <div className="space-y-1 text-[#B42318]">
                            {row.errors.map((error) => (
                              <p
                                key={error}
                                className="flex items-start gap-1"
                              >
                                <AlertTriangle
                                  size={12}
                                  className="mt-0.5 shrink-0"
                                />
                                {error}
                              </p>
                            ))}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-green-700">
                            <CheckCircle2 size={13} />
                            Ready · Scheduled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </section>
        )}

        {report && (
          <section className="mt-6 border border-[#E7E4DC] bg-white p-5">
            <h2 className="font-black">
              Import report
            </h2>

            <p className="mt-2 text-sm text-green-700">
              {report.imported} article(s) successfully scheduled.
            </p>

            {report.failed.length > 0 && (
              <div className="mt-3 space-y-2 text-xs text-[#B42318]">
                {report.failed.map((item, index) => (
                  <p
                    key={index}
                    className="flex gap-2"
                  >
                    <CircleX size={14} />
                    {item.title}: {item.error}
                  </p>
                ))}
              </div>
            )}

            <Link
              href="/admin/articles"
              className="mt-4 inline-flex bg-[#101114] px-4 py-3 text-xs font-bold text-white"
            >
              Open Article Management
            </Link>
          </section>
        )}

        <p className="mt-6 text-[10px] leading-5 text-[#999]">
          Valid articles are scheduled 30 minutes apart. Main content must contain 800–1,500 words. Cover images remain empty for editorial review. Automatic publication requires the scheduled-publishing cron job to be configured.
        </p>

      </div>
    </main>
  );
}
