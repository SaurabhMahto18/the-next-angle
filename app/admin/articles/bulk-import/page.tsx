
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import BulkImportClient from "./BulkImportClient";

export const metadata: Metadata = {
  title: "Bulk Story Import | The Next Angle Admin",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function BulkImportPage() {
  const supabase = await createClient();

  const [
    { data: categories, error: categoriesError },
    { data: subcategories, error: subcategoriesError },
    { data: authors, error: authorsError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, parent_id")
      .order("name"),

    supabase
      .from("subcategories")
      .select("id, category_id, name, slug")
      .order("name"),

    supabase
      .from("authors")
      .select("id, name, slug")
      .order("name"),
  ]);

  if (categoriesError || subcategoriesError || authorsError) {
    console.error("Bulk import reference data error:", {
      categoriesError,
      subcategoriesError,
      authorsError,
    });

    throw new Error("Could not load bulk import reference data.");
  }

  return (
    <BulkImportClient
      categories={categories ?? []}
      subcategories={subcategories ?? []}
      authors={authors ?? []}
    />
  );
}
