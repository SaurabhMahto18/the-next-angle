
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  FileText,
  Globe,
  Newspaper,
  Pencil,
  Upload,
} from "lucide-react";

import { verifyEpaperAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import EpaperDeleteForm from "@/components/admin/EpaperDeleteForm";

export const dynamic = "force-dynamic";

type EpaperEdition = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  edition_date: string;
  page_count: number;
  status: "draft" | "published" | "archived";
  created_at: string;
  published_at: string | null;
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusLabel({ status }: { status: EpaperEdition["status"] }) {
  const styles = {
    published: "border-emerald-300 bg-emerald-50 text-emerald-800",
    draft: "border-amber-300 bg-amber-50 text-amber-800",
    archived: "border-black/15 bg-[#f1f0ec] text-gray-600",
  };

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${styles[status]}`}
    >
      <span className="mr-2 h-1.5 w-1.5 bg-current" />
      {status}
    </span>
  );
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: number;
  note: string;
  icon: typeof Newspaper;
}) {
  return (
    <div className="border border-black/15 bg-white p-3.5 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-500 sm:text-[10px] sm:tracking-[0.16em]">
          {label}
        </p>
        <Icon
          size={17}
          strokeWidth={1.8}
          className="shrink-0 text-[#a6a39c]"
        />
      </div>

      <p className="mt-4 font-serif text-3xl font-black leading-none tracking-tight sm:mt-5 sm:text-4xl">
        {value.toString().padStart(2, "0")}
      </p>

      <p className="mt-2 text-[10px] text-gray-500 sm:text-xs">{note}</p>
    </div>
  );
}

export default async function AdminEpaperPage() {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) {
    redirect("/admin/login");
  }

  const supabase = createAdminClient();

  async function deleteEdition(formData: FormData) {
    "use server";

    const deleteAuth = await verifyEpaperAdmin();

    if (!deleteAuth.authorized) {
      throw new Error("Unauthorized.");
    }

    const editionId = String(formData.get("editionId") ?? "");

    if (!/^[0-9a-f-]{36}$/i.test(editionId)) {
      throw new Error("Invalid edition ID.");
    }

    const admin = createAdminClient();

    const { data: edition, error: lookupError } = await admin
      .from("epaper_editions")
      .select("id, pdf_path")
      .eq("id", editionId)
      .maybeSingle();

    if (lookupError) throw new Error(lookupError.message);
    if (!edition) throw new Error("Edition not found.");

    if (edition.pdf_path) {
      const { error: storageError } = await admin.storage
        .from("epaper")
        .remove([edition.pdf_path]);

      if (storageError) {
        throw new Error(`Could not delete the PDF: ${storageError.message}`);
      }
    }

    const { error: deleteError } = await admin
      .from("epaper_editions")
      .delete()
      .eq("id", editionId);

    if (deleteError) throw new Error(deleteError.message);

    revalidatePath("/admin/epaper");
    revalidatePath("/epaper");
  }

  const { data, error } = await supabase
    .from("epaper_editions")
    .select(
      "id, title, slug, description, edition_date, page_count, status, created_at, published_at"
    )
    .order("edition_date", { ascending: false })
    .order("created_at", { ascending: false });

  const editions = (data ?? []) as EpaperEdition[];

  const publishedCount = editions.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = editions.filter(
    (item) => item.status === "draft"
  ).length;

  const archivedCount = editions.filter(
    (item) => item.status === "archived"
  ).length;

  return (
    <main className="min-h-screen bg-[#f2f0ea] pb-8 text-[#171717]">
      <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-6 sm:py-7 lg:px-9 lg:py-9">
        {/* Header */}
        <div className="mb-5 flex flex-col gap-5 border-b-[3px] border-black pb-5 sm:mb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-6">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-5 inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.15em] text-gray-500 hover:text-[#c62828] sm:mb-6 sm:text-[10px]"
            >
              <span aria-hidden="true">←</span>
              Back to dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-black text-white sm:h-12 sm:w-12">
                <Newspaper size={22} />
              </div>

              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828] sm:text-[10px] sm:tracking-[0.28em]">
                  The Next Angle · Newsroom
                </p>

                <h1 className="font-serif text-2xl font-black leading-none tracking-tight sm:text-4xl">
                  E-Paper Desk
                </h1>
              </div>
            </div>

            <p className="mt-3 max-w-2xl text-xs leading-5 text-gray-600 sm:mt-4 sm:text-sm sm:leading-6">
              Upload your print-ready newspaper PDF, publish weekly editions
              and manage your complete E-Paper archive.
            </p>
          </div>

          <Link
            href="/admin/epaper/new"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[#c62828] px-5 text-[10px] font-black uppercase tracking-[0.12em] text-white transition hover:bg-[#a51f1f] sm:min-h-12 sm:w-auto sm:text-xs"
          >
            <Upload size={16} />
            Upload PDF
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* Statistics */}
        <section
          aria-label="Edition statistics"
          className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
        >
          <StatCard
            label="Total editions"
            value={editions.length}
            note="All uploaded issues"
            icon={BookOpen}
          />

          <StatCard
            label="Published"
            value={publishedCount}
            note="Available to readers"
            icon={Globe}
          />

          <StatCard
            label="Drafts"
            value={draftCount}
            note="Work in progress"
            icon={FileText}
          />

          <StatCard
            label="Archived"
            value={archivedCount}
            note="Past editions"
            icon={CalendarDays}
          />
        </section>

        {/* Archive */}
        <section className="border border-black/15 bg-white">
          <div className="flex flex-col justify-between gap-2 border-b border-black/15 px-4 py-4 sm:flex-row sm:items-end sm:px-6 sm:py-5">
            <div>
              <p className="mb-1 text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828]">
                PDF Newspaper Archive
              </p>

              <h2 className="font-serif text-xl font-black tracking-tight sm:text-2xl">
                All editions
              </h2>

              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                Manage your uploaded newspaper PDFs.
              </p>
            </div>

            <p className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-500 sm:text-[10px]">
              {editions.length}{" "}
              {editions.length === 1 ? "edition" : "editions"}
            </p>
          </div>

          {error ? (
            <div className="m-4 border border-red-300 bg-red-50 p-4 sm:m-5 sm:p-5">
              <p className="text-sm font-bold text-red-800">
                Unable to load editions
              </p>
              <p className="mt-1 text-xs text-red-700">{error.message}</p>
            </div>
          ) : editions.length === 0 ? (
            <div className="px-4 py-12 text-center sm:px-5 sm:py-20">
              <div className="mx-auto flex h-14 w-14 items-center justify-center border border-black/15 bg-[#f5f3ee]">
                <Newspaper size={25} />
              </div>

              <p className="mt-5 text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828]">
                Your E-Paper archive
              </p>

              <h3 className="mt-2 font-serif text-xl font-black sm:text-2xl">
                No editions yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-gray-500 sm:text-sm sm:leading-6">
                Upload your first print-ready PDF edition to start building
                your newspaper archive.
              </p>

              <Link
                href="/admin/epaper/new"
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 bg-[#c62828] px-5 text-[10px] font-black uppercase tracking-wider text-white hover:bg-[#a51f1f] sm:w-auto sm:text-xs"
              >
                <Upload size={15} />
                Upload PDF
              </Link>
            </div>
          ) : (
            <>
              {/* Mobile edition cards */}
              <div className="divide-y divide-black/10 md:hidden">
                {editions.map((edition) => (
                  <article key={edition.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words text-sm font-black leading-5">
                          {edition.title}
                        </h3>

                        {edition.description ? (
                          <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-gray-500">
                            {edition.description}
                          </p>
                        ) : (
                          <p className="mt-1 break-all text-[10px] text-gray-400">
                            /{edition.slug}
                          </p>
                        )}
                      </div>

                      <StatusLabel status={edition.status} />
                    </div>

                    <div className="mt-3 flex items-center gap-4 border-y border-black/10 py-2.5 text-[10px] font-semibold text-gray-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {formatDate(edition.edition_date)}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <FileText size={13} />
                        {edition.page_count} pages
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4">
                        <Link
                          href={`/admin/epaper/${edition.id}/edit`}
                          className="inline-flex min-h-9 items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.1em] text-[#171717] hover:text-[#c62828]"
                        >
                          <Pencil size={13} />
                          Edit
                        </Link>

                        {edition.status === "published" ? (
                          <Link
                            href={`/epaper/${edition.slug}`}
                            target="_blank"
                            className="inline-flex min-h-9 items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.1em] text-[#c62828] hover:underline"
                          >
                            View edition
                            <ArrowUpRight size={13} />
                          </Link>
                        ) : (
                          <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
                            Not published
                          </span>
                        )}
                      </div>

                      <EpaperDeleteForm
                        editionId={edition.id}
                        title={edition.title}
                        action={deleteEdition}
                      />
                    </div>
                  </article>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] text-left">
                  <thead className="bg-[#f7f6f2]">
                    <tr className="border-b border-black/15 text-[9px] font-black uppercase tracking-[0.16em] text-gray-500">
                      <th className="px-5 py-4 sm:px-6">Edition</th>
                      <th className="px-5 py-4">Edition date</th>
                      <th className="px-5 py-4">Pages</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {editions.map((edition) => (
                      <tr
                        key={edition.id}
                        className="border-b border-black/10 last:border-b-0 hover:bg-[#fcfbf8]"
                      >
                        <td className="px-5 py-5 sm:px-6">
                          <p className="max-w-sm truncate text-sm font-black">
                            {edition.title}
                          </p>

                          {edition.description ? (
                            <p className="mt-1 max-w-sm truncate text-xs text-gray-500">
                              {edition.description}
                            </p>
                          ) : (
                            <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">
                              /{edition.slug}
                            </p>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-xs font-semibold text-gray-600">
                          {formatDate(edition.edition_date)}
                        </td>

                        <td className="px-5 py-5 text-sm font-black">
                          {edition.page_count}
                        </td>

                        <td className="px-5 py-5">
                          <StatusLabel status={edition.status} />
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center justify-end gap-4">
                            <Link
                              href={`/admin/epaper/${edition.id}/edit`}
                              className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-[#171717] hover:text-[#c62828]"
                            >
                              <Pencil size={13} />
                              Edit
                            </Link>

                            {edition.status === "published" ? (
                              <Link
                                href={`/epaper/${edition.slug}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#c62828] hover:underline"
                              >
                                View edition
                                <ArrowUpRight size={13} />
                              </Link>
                            ) : (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                Not published
                              </span>
                            )}

                            <EpaperDeleteForm
                              editionId={edition.id}
                              title={edition.title}
                              action={deleteEdition}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <div className="mt-6 flex flex-col justify-between gap-2 border-t border-black/15 pt-4 text-center text-[8px] font-bold uppercase tracking-[0.13em] text-gray-400 sm:flex-row sm:text-left sm:text-[9px]">
          <span>The Next Angle · E-Paper Desk</span>
          <span>Weekly PDF Edition · Every Friday</span>
        </div>
      </div>
    </main>
  );
}
