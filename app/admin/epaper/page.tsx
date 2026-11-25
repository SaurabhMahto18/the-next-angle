import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  FilePlus2,
  FileText,
  Globe,
  Newspaper,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";

import { verifyEpaperAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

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
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] ${styles[status]}`}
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
    <div className="border border-black/15 bg-white p-5">
      <div className="flex items-start justify-between">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-500">
          {label}
        </p>
        <Icon size={18} strokeWidth={1.8} className="text-[#a6a39c]" />
      </div>
      <p className="mt-5 font-serif text-4xl font-black leading-none tracking-tight">
        {value.toString().padStart(2, "0")}
      </p>
      <p className="mt-2 text-xs text-gray-500">{note}</p>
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
  const publishedCount = editions.filter((item) => item.status === "published").length;
  const draftCount = editions.filter((item) => item.status === "draft").length;
  const archivedCount = editions.filter((item) => item.status === "archived").length;

  return (
    <main className="min-h-screen bg-[#f2f0ea] text-[#171717]">
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-9 lg:py-9">
        <div className="mb-7 flex flex-col gap-6 border-b-[3px] border-black pb-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-6 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-gray-500 hover:text-[#c62828]"
            >
              <span aria-hidden="true">←</span>
              Back to dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center bg-black text-white">
                <Newspaper size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#c62828]">
                  The Next Angle · Newsroom
                </p>
                <h1 className="font-serif text-3xl font-black leading-none tracking-tight sm:text-4xl">
                  E-Paper Desk
                </h1>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-600">
              Build, edit and publish your newspaper editions. Compose a new issue
              from published stories or upload a print-ready PDF.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href="/admin/epaper/create"
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#c62828] px-5 text-xs font-black uppercase tracking-[0.12em] text-white transition hover:bg-[#a51f1f]"
            >
              <Plus size={17} />
              Create newspaper
              <ArrowUpRight size={15} />
            </Link>
            <Link
              href="/admin/epaper/new"
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-black bg-white px-5 text-xs font-black uppercase tracking-[0.12em] transition hover:bg-black hover:text-white"
            >
              <Upload size={16} />
              Upload PDF
            </Link>
          </div>
        </div>

        <section aria-label="Edition statistics" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatCard label="Total editions" value={editions.length} note="All issues in the archive" icon={BookOpen} />
          <StatCard label="Published" value={publishedCount} note="Available to readers" icon={Globe} />
          <StatCard label="Drafts" value={draftCount} note="Work in progress" icon={FileText} />
          <StatCard label="Archived" value={archivedCount} note="Past editions" icon={CalendarDays} />
        </section>

        <section className="border border-black/15 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-black/15 px-5 py-5 sm:flex-row sm:items-end sm:px-6">
            <div>
              <p className="mb-1 text-[9px] font-black uppercase tracking-[0.22em] text-[#c62828]">
                Newspaper archive
              </p>
              <h2 className="font-serif text-2xl font-black tracking-tight">All editions</h2>
              <p className="mt-1 text-xs text-gray-500">
                Manage your drafts, published issues and uploaded PDFs.
              </p>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-500">
              {editions.length} {editions.length === 1 ? "edition" : "editions"}
            </p>
          </div>

          {error ? (
            <div className="m-5 border border-red-300 bg-red-50 p-5">
              <p className="text-sm font-bold text-red-800">Unable to load editions</p>
              <p className="mt-1 text-xs text-red-700">{error.message}</p>
            </div>
          ) : editions.length === 0 ? (
            <div className="px-5 py-16 text-center sm:py-20">
              <div className="mx-auto flex h-14 w-14 items-center justify-center border border-black/15 bg-[#f5f3ee]">
                <Newspaper size={25} />
              </div>
              <p className="mt-5 text-[9px] font-black uppercase tracking-[0.2em] text-[#c62828]">
                The first edition starts here
              </p>
              <h3 className="mt-2 font-serif text-2xl font-black">No editions yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                Create a newspaper from your published stories, or upload an
                already-designed PDF edition.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                <Link href="/admin/epaper/create" className="inline-flex h-11 items-center justify-center gap-2 bg-[#c62828] px-5 text-xs font-black uppercase tracking-wider text-white hover:bg-[#a51f1f]">
                  <Plus size={16} /> Create newspaper
                </Link>
                <Link href="/admin/epaper/new" className="inline-flex h-11 items-center justify-center gap-2 border border-black px-5 text-xs font-black uppercase tracking-wider hover:bg-black hover:text-white">
                  <Upload size={15} /> Upload PDF
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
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
                    <tr key={edition.id} className="border-b border-black/10 last:border-b-0 hover:bg-[#fcfbf8]">
                      <td className="px-5 py-5 sm:px-6">
                        <p className="max-w-sm truncate text-sm font-black">{edition.title}</p>
                        {edition.description ? (
                          <p className="mt-1 max-w-sm truncate text-xs text-gray-500">{edition.description}</p>
                        ) : (
                          <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">/{edition.slug}</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-5 text-xs font-semibold text-gray-600">
                        {formatDate(edition.edition_date)}
                      </td>
                      <td className="px-5 py-5 text-sm font-black">{edition.page_count}</td>
                      <td className="px-5 py-5"><StatusLabel status={edition.status} /></td>
                      <td className="px-5 py-5">
                        <div className="flex items-center justify-end gap-3">
                          {edition.status === "published" ? (
                            <Link
                              href={`/epaper/${edition.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#c62828] hover:underline"
                            >
                              View edition <ArrowUpRight size={13} />
                            </Link>
                          ) : (
                            <Link
                              href={`/admin/epaper/editor/${edition.id}`}
                              className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#c62828] hover:underline"
                            >
                              Open editor <ArrowUpRight size={13} />
                            </Link>
                          )}
                          <form
                            action={deleteEdition}
                            onSubmitCapture={(event) => {
                              if (
                                !window.confirm(
                                  `Permanently delete "${edition.title}"? Its PDF will also be deleted. This cannot be undone.`
                                )
                              ) {
                                event.preventDefault();
                              }
                            }}
                          >
                            <input type="hidden" name="editionId" value={edition.id} />
                            <button
                              type="submit"
                              title={`Delete ${edition.title}`}
                              className="inline-flex h-8 items-center justify-center gap-1.5 border border-red-200 px-2.5 text-[10px] font-black uppercase tracking-[0.1em] text-red-700 transition hover:border-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={13} />
                              Delete
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-7 flex flex-col justify-between gap-2 border-t border-black/15 pt-4 text-[9px] font-bold uppercase tracking-[0.14em] text-gray-400 sm:flex-row">
          <span>The Next Angle · E-Paper Desk</span>
          <span>Independent journalism · In-depth perspectives</span>
        </div>
      </div>
    </main>
  );
}
