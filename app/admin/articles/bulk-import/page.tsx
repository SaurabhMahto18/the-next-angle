
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import {
  isBulkImportAdmin,
  isBulkImportAdminConfigured,
} from "@/lib/admin/bulk-import-auth";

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

function AccessMessage({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-[#F7F6F2] p-5 text-[#24262B]">
      <div className="mx-auto max-w-[1340px] border border-[#E7E4DC] bg-white p-5">
        <p className="text-sm">{message}</p>
      </div>
    </main>
  );
}

export default async function BulkImportPage() {
  const supabase = await createClient();

  // Check Supabase authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <AccessMessage message="Please sign in to access Bulk Import." />
    );
  }

  // Check admin configuration
  if (!isBulkImportAdminConfigured()) {
    console.error("TNA_ADMIN_USER_IDS is not configured.");

    return (
      <AccessMessage message="Bulk Import admin access is not configured. Please contact the administrator." />
    );
  }

  // Check admin permission
  if (!isBulkImportAdmin(user.id)) {
    return (
      <AccessMessage message="You are not authorized to use Bulk Import." />
    );
  }

  // Fetch reference data only after authorization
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
