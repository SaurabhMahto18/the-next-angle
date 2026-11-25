
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EpaperViewer from "./EpaperViewer";

export const dynamic = "force-dynamic";

type Edition = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  edition_date: string;
  page_count: number;
  pdf_path: string;
};

export default async function EpaperEditionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("epaper_editions")
    .select(
      "id, title, slug, description, edition_date, page_count, pdf_path"
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("E-paper edition error:", error);
  }

  if (!data) notFound();

  const edition = data as Edition;

  const { data: fileData } = supabase.storage
    .from("epaper")
    .getPublicUrl(edition.pdf_path);

  if (!fileData.publicUrl) notFound();

  return (
    <EpaperViewer
      edition={{
        title: edition.title,
        description: edition.description,
        editionDate: edition.edition_date,
        pageCount: edition.page_count,
        pdfUrl: fileData.publicUrl,
      }}
    />
  );
}
