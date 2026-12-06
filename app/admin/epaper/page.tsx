
import { Suspense } from "react";
import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "E-Paper Management | The Next Angle Admin",
  description: "Manage, publish and maintain The Next Angle newspaper PDF editions.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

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
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* STATUS */

function StatusLabel({
  status,
}: {
  status: EpaperEdition["status"];
}) {
  const styles = {
    published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    draft: "bg-amber-50 text-amber-700 border-amber-200",
    archived: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${styles[status]}`}
    >
      <span className="h-1.5 w-1.5 bg-current" />
      {status}
    </span>
  );
}

/* STAT CARD */

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: typeof Newspaper;
  color: string;
}) {
  return (
    <div className="border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
          {label}
        </p>

        <Icon size={17} strokeWidth={1.8} className={color} />
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {value.toLocaleString("en-IN").padStart(2, "0")}
      </p>
    </div>
  );
}

/* LOADING SKELETON */

function EpaperLoading() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-slate-900">
      <div className="mx-auto max-w-[1340px] px-3 py-5 sm:px-5 lg:px-7">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
          <div className="space-y-3">
            <div className="h-3 w-24 animate-pulse bg-slate-200" />
            <div className="h-8 w-48 animate-pulse bg-slate-200" />
            <div className="h-3 w-40 animate-pulse bg-slate-100" />
          </div>

          <div className="h-10 w-full animate-pulse bg-slate-200 sm:w-32" />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="border border-slate-200 bg-white p-3 sm:p-4"
            >
              <div className="h-3 w-20 animate-pulse bg-slate-100" />
              <div className="mt-4 h-8 w-12 animate-pulse bg-slate-200" />
            </div>
          ))}
        </div>

        <div className="mt-4 border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4">
            <div className="h-5 w-32 animate-pulse bg-slate-200" />
            <div className="mt-2 h-3 w-24 animate-pulse bg-slate-100" />
          </div>

          <div className="divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3 w-2/3 animate-pulse bg-slate-200" />
                  <div className="h-3 w-24 animate-pulse bg-slate-100" />
                </div>
                <div className="h-6 w-16 animate-pulse bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

/* PAGE CONTENT */

async function EpaperContent() {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) {
    redirect("/admin/login");
  }

  const supabase = createAdminClient();

  /* DELETE EDITION SERVER ACTION */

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
        throw new Error(
          `Could not delete the PDF: ${storageError.message}`
        );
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

  /* FETCH EDITIONS */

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
    <main className="min-h-screen bg-[#F7F5F0] pb-8 text-slate-900">
      <div className="mx-auto max-w-[1340px] px-3 py-5 sm:px-5 lg:px-7">

        {/* HEADER */}

        <header className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-[#D52B2B] text-white">
                <Newspaper size={19} />
              </div>

              <div>
               
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  E-Paper Desk
                </h1>
              </div>
            </div>
          </div>

          <Link
            href="/admin/epaper/new"
            className="inline-flex h-10 w-full items-center justify-center gap-2 bg-[#D52B2B] px-4 text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#B91C1C] sm:w-auto"
          >
            <Upload size={15} />
            Upload PDF
            <ArrowUpRight size={14} />
          </Link>
        </header>

        {/* STATISTICS */}

        <section
          aria-label="Edition statistics"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3"
        >
          <StatCard
            label="Total Editions"
            value={editions.length}
            icon={BookOpen}
            color="text-[#D52B2B]"
          />

          <StatCard
            label="Published"
            value={publishedCount}
            icon={Globe}
            color="text-emerald-600"
          />

          <StatCard
            label="Drafts"
            value={draftCount}
            icon={FileText}
            color="text-amber-600"
          />

          <StatCard
            label="Archived"
            value={archivedCount}
            icon={CalendarDays}
            color="text-violet-600"
          />
        </section>

        {/* ARCHIVE */}

        <section className="mt-4 border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-3 py-3.5 sm:flex-row sm:items-center sm:px-5">
            <div>
              <h2 className="text-base font-bold tracking-tight">
                All Editions
              </h2>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Newspaper PDF archive
              </p>
            </div>

            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
              {editions.length} {editions.length === 1 ? "Edition" : "Editions"}
            </span>
          </div>

          {error ? (
            <div className="m-4 border-l-[3px] border-[#D52B2B] bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-800">
                Unable to load editions
              </p>
              <p className="mt-1 break-words text-xs text-red-700">
                {error.message}
              </p>
            </div>
          ) : editions.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-slate-200 bg-[#F7F5F0]">
                <Newspaper size={22} className="text-[#D52B2B]" />
              </div>

              <h3 className="mt-4 text-lg font-bold">
                No editions yet
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Upload your first newspaper PDF.
              </p>

              <Link
                href="/admin/epaper/new"
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 bg-[#D52B2B] px-4 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-[#B91C1C]"
              >
                <Upload size={14} />
                Upload PDF
              </Link>
            </div>
          ) : (
            <>
              {/* MOBILE CARDS */}

              <div className="divide-y divide-slate-100 md:hidden">
                {editions.map((edition) => (
                  <article key={edition.id} className="p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-bold leading-5">
                          {edition.title}
                        </h3>

                        {edition.description ? (
                          <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-slate-500">
                            {edition.description}
                          </p>
                        ) : (
                          <p className="mt-1 break-all text-[9px] text-slate-400">
                            /{edition.slug}
                          </p>
                        )}
                      </div>

                      <StatusLabel status={edition.status} />
                    </div>

                    <div className="mt-3 flex items-center gap-4 border-y border-slate-100 py-2.5 text-[10px] text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={12} />
                        {formatDate(edition.edition_date)}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <FileText size={12} />
                        {edition.page_count} pages
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-4">
                        <Link
                          href={`/admin/epaper/${edition.id}/edit`}
                          className="inline-flex min-h-9 items-center gap-1.5 text-[10px] font-bold text-slate-700 hover:text-[#D52B2B]"
                        >
                          <Pencil size={13} />
                          Edit
                        </Link>

                        {edition.status === "published" ? (
                          <Link
                            href={`/epaper/${edition.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center gap-1 text-[10px] font-bold text-[#D52B2B] hover:underline"
                          >
                            View
                            <ArrowUpRight size={13} />
                          </Link>
                        ) : (
                          <span className="text-[9px] text-slate-400">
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

              {/* DESKTOP TABLE */}

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[700px] text-left">
                  <thead className="bg-[#FAF9F7]">
                    <tr className="border-b border-slate-200 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Edition</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Pages</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {editions.map((edition) => (
                      <tr
                        key={edition.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-[#FAF9F7]"
                      >
                        <td className="max-w-[360px] px-5 py-4">
                          <p className="truncate text-sm font-bold">
                            {edition.title}
                          </p>

                          {edition.description ? (
                            <p className="mt-1 truncate text-[10px] text-slate-500">
                              {edition.description}
                            </p>
                          ) : (
                            <p className="mt-1 truncate text-[9px] text-slate-400">
                              /{edition.slug}
                            </p>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">
                          {formatDate(edition.edition_date)}
                        </td>

                        <td className="px-4 py-4 text-sm font-bold">
                          {edition.page_count}
                        </td>

                        <td className="px-4 py-4">
                          <StatusLabel status={edition.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-4">
                            <Link
                              href={`/admin/epaper/${edition.id}/edit`}
                              className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-700 hover:text-[#D52B2B]"
                            >
                              <Pencil size={13} />
                              Edit
                            </Link>

                            {edition.status === "published" ? (
                              <Link
                                href={`/epaper/${edition.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D52B2B] hover:underline"
                              >
                                View
                                <ArrowUpRight size={13} />
                              </Link>
                            ) : (
                              <span className="text-[9px] text-slate-400">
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

        <footer className="mt-5 flex flex-col justify-between gap-1 border-t border-slate-200 pt-3 text-[9px] font-medium text-slate-400 sm:flex-row">
          <span>The Next Angle · E-Paper Desk</span>
          <span>Weekly PDF Edition</span>
        </footer>
      </div>
    </main>
  );
}

/* PAGE WITH INTEGRATED SKELETON */

export default async function AdminEpaperPage() {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) {
    redirect("/admin/login");
  }

  return (
    <Suspense fallback={<EpaperLoading />}>
      <EpaperContent />
    </Suspense>
  );
}
