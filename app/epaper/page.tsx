
import { createClient } from "@/lib/supabase/server";
import EpaperArchive from "./EpaperArchive";

export const dynamic = "force-dynamic";

export type Edition = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  edition_date: string;
  page_count: number;
  pdf_path: string;
};

export default async function EpaperArchivePage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("epaper_editions")
    .select(
      "id, title, slug, description, edition_date, page_count, pdf_path"
    )
    .eq("status", "published")
    .order("edition_date", { ascending: false });

  if (error) {
    console.error("E-paper archive error:", error);
  }

  const editions = (data ?? []) as Edition[];

  return <EpaperArchive editions={editions} />;
}
