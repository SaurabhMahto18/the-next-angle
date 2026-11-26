import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Upload,
  FileText,
  ExternalLink,
} from "lucide-react";

import { verifyEpaperAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type Edition = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  edition_date: string;
  page_count: number;
  status: "draft" | "published" | "archived";
  pdf_path: string;
  published_at: string | null;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-gray-500">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "h-11 w-full border border-black/15 bg-white px-3 text-sm text-[#171717] outline-none transition focus:border-[#c62828]";

export default async function EditEpaperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) redirect("/admin/login");

  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const admin = createAdminClient();

  const { data, error } = await admin
    .from("epaper_editions")
    .select(
      "id, title, slug, description, edition_date, page_count, status, pdf_path, published_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) notFound();

  const edition = data as Edition;

  async function updateEdition(formData: FormData) {
    "use server";

    const updateAuth = await verifyEpaperAdmin();
    if (!updateAuth.authorized) {
      throw new Error("Unauthorized.");
    }

    const editionId = String(formData.get("editionId") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const slug = slugify(String(formData.get("slug") ?? ""));
    const description =
      String(formData.get("description") ?? "").trim() || null;
    const editionDate = String(formData.get("edition_date") ?? "");
    const pageCount = Number(formData.get("page_count"));
    const status = String(formData.get("status") ?? "");

    if (!/^[0-9a-f-]{36}$/i.test(editionId)) {
      throw new Error("Invalid edition ID.");
    }

    if (!title || title.length > 180) {
      throw new Error("Enter a title up to 180 characters.");
    }

    if (!slug || slug.length > 180) {
      throw new Error("Enter a valid URL slug.");
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(editionDate)) {
      throw new Error("Select a valid edition date.");
    }

    if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > 200) {
      throw new Error("Page count must be between 1 and 200.");
    }

    if (!["draft", "published", "archived"].includes(status)) {
      throw new Error("Invalid publication status.");
    }

    const updateAdmin = createAdminClient();

    const { data: current, error: currentError } = await updateAdmin
      .from("epaper_editions")
      .select("id, slug, pdf_path, published_at")
      .eq("id", editionId)
      .maybeSingle();

    if (currentError) throw new Error(currentError.message);
    if (!current) throw new Error("Edition not found.");

    const { data: duplicate, error: duplicateError } = await updateAdmin
      .from("epaper_editions")
      .select("id")
      .eq("slug", slug)
      .neq("id", editionId)
      .maybeSingle();

    if (duplicateError) throw new Error(duplicateError.message);
    if (duplicate) throw new Error("This URL slug is already in use.");

    const pdfValue = formData.get("pdf");
    let newPdfPath: string | null = null;

    if (pdfValue instanceof File && pdfValue.size > 0) {
      if (pdfValue.size > 50 * 1024 * 1024) {
        throw new Error("PDF must be 50 MB or smaller.");
      }

      const bytes = new Uint8Array(await pdfValue.arrayBuffer());
      const hasPdfHeader =
        bytes.length >= 5 &&
        String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";

      if (!hasPdfHeader) {
        throw new Error("The uploaded file is not a valid PDF.");
      }

      const safeName = pdfValue.name
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .slice(-100);

      newPdfPath = `${slug}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await updateAdmin.storage
        .from("epaper")
        .upload(newPdfPath, bytes, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) throw new Error(uploadError.message);
    }

    const publishedAt =
      status === "published"
        ? current.published_at || new Date().toISOString()
        : null;

    const updatePayload = {
      title,
      slug,
      description,
      edition_date: editionDate,
      page_count: pageCount,
      status,
      published_at: publishedAt,
      ...(newPdfPath ? { pdf_path: newPdfPath } : {}),
    };

    const { error: updateError } = await updateAdmin
      .from("epaper_editions")
      .update(updatePayload)
      .eq("id", editionId);

    if (updateError) {
      if (newPdfPath) {
        await updateAdmin.storage.from("epaper").remove([newPdfPath]);
      }
      throw new Error(updateError.message);
    }

    if (newPdfPath && current.pdf_path) {
      const { error: removeError } = await updateAdmin.storage
        .from("epaper")
        .remove([current.pdf_path]);

      if (removeError) {
        console.error("Old E-Paper PDF cleanup failed:", removeError.message);
      }
    }

    revalidatePath("/admin/epaper");
    revalidatePath("/epaper");
    revalidatePath(`/epaper/${current.slug}`);
    revalidatePath(`/epaper/${slug}`);

    redirect("/admin/epaper");
  }

  return (
    <main className="min-h-screen bg-[#f2f0ea] px-3 py-5 text-[#171717] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/epaper"
          className="mb-5 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-gray-500 hover:text-[#c62828]"
        >
          <ArrowLeft size={14} />
          Back to E-Paper Desk
        </Link>

        <div className="mb-6 flex flex-col gap-4 border-b-[3px] border-black pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#c62828]">
              The Next Angle · Newsroom
            </p>
            <h1 className="mt-2 font-serif text-3xl font-black sm:text-4xl">
              Edit E-Paper
            </h1>
            <p className="mt-2 text-xs text-gray-500">
              Update edition details, replace the PDF, or publish a draft.
            </p>
          </div>

          <span className="inline-flex w-fit border border-black/15 bg-white px-3 py-2 text-[9px] font-black uppercase tracking-wider">
            Current status: {edition.status}
          </span>
        </div>

        <form action={updateEdition} className="space-y-5">
          <input type="hidden" name="editionId" value={edition.id} />

          <section className="border border-black/15 bg-white p-4 sm:p-6">
            <div className="mb-5 flex items-center gap-2 border-b border-black/10 pb-3">
              <FileText size={17} />
              <h2 className="text-xs font-black uppercase tracking-[0.14em]">
                Edition details
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Edition title">
                  <input
                    name="title"
                    required
                    maxLength={180}
                    defaultValue={edition.title}
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="URL slug">
                <input
                  name="slug"
                  required
                  defaultValue={edition.slug}
                  pattern="[a-zA-Z0-9-]+"
                  className={inputClass}
                />
              </Field>

              <Field label="Edition date">
                <input
                  name="edition_date"
                  type="date"
                  required
                  defaultValue={edition.edition_date}
                  className={inputClass}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field label="Description">
                  <textarea
                    name="description"
                    rows={3}
                    maxLength={500}
                    defaultValue={edition.description ?? ""}
                    className="w-full border border-black/15 bg-white px-3 py-3 text-sm outline-none focus:border-[#c62828]"
                  />
                </Field>
              </div>

              <Field label="Number of pages">
                <input
                  name="page_count"
                  type="number"
                  min={1}
                  max={200}
                  required
                  defaultValue={edition.page_count}
                  className={inputClass}
                />
              </Field>

              <Field label="Publication status">
                <select
                  name="status"
                  defaultValue={edition.status}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </Field>
            </div>
          </section>

          <section className="border border-black/15 bg-white p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-black/10 pb-3">
              <Upload size={17} />
              <h2 className="text-xs font-black uppercase tracking-[0.14em]">
                Newspaper PDF
              </h2>
            </div>

            <p className="mb-3 text-xs leading-5 text-gray-500">
              Current PDF: <span className="font-semibold text-[#171717]">{edition.pdf_path}</span>
            </p>

            <input
              type="file"
              name="pdf"
              accept="application/pdf,.pdf"
              className="block w-full border border-dashed border-black/25 bg-[#faf9f6] p-3 text-xs file:mr-3 file:border-0 file:bg-black file:px-3 file:py-2 file:text-[10px] file:font-black file:uppercase file:text-white"
            />

            <p className="mt-2 text-[10px] text-gray-500">
              Optional. Choose a new PDF only if you want to replace the existing file. Maximum 50 MB.
            </p>
          </section>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Link
              href="/admin/epaper"
              className="inline-flex h-11 items-center justify-center border border-black/20 bg-white px-5 text-[10px] font-black uppercase tracking-wider"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 bg-[#c62828] px-6 text-[10px] font-black uppercase tracking-wider text-white transition hover:bg-[#a51f1f]"
            >
              <Save size={15} />
              Save changes
            </button>
          </div>
        </form>

        {edition.status === "published" && (
          <Link
            href={`/epaper/${edition.slug}`}
            target="_blank"
            className="mt-5 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-[#c62828] hover:underline"
          >
            View published edition
            <ExternalLink size={13} />
          </Link>
        )}
      </div>
    </main>
  );
}
