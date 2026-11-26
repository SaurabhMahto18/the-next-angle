
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditCategoryForm from "@/app/admin/EditCategoryForm";

type EditCategoryPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const [
    { data: category, error: categoryError },
    { data: parentCategories, error: parentsError },
    { data: childCategories, error: childrenError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, parent_id")
      .eq("id", id)
      .maybeSingle(),

    supabase
      .from("categories")
      .select("id, name, slug")
      .is("parent_id", null)
      .neq("id", id)
      .order("name", { ascending: true }),

    supabase
      .from("categories")
      .select("id")
      .eq("parent_id", id)
      .limit(1),
  ]);

  if (categoryError || !category) {
    if (categoryError) {
      console.error("Edit category fetch error:", {
        message: categoryError.message,
        code: categoryError.code,
        details: categoryError.details,
        hint: categoryError.hint,
      });
    }

    notFound();
  }

  if (parentsError || childrenError) {
    const error = parentsError ?? childrenError;

    console.error("Category hierarchy fetch error:", {
      message: error?.message,
      code: error?.code,
      details: error?.details,
      hint: error?.hint,
    });

    throw new Error(
      `Could not load category hierarchy: ${error?.message}`
    );
  }

  const hasChildren = (childCategories ?? []).length > 0;

  return (
    <main className="min-h-screen bg-[#F7F5F0] px-4 py-8 text-[#0A0A0A] sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-4xl">
        <div className="border-b-2 border-[#0A0A0A] pb-7">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
              Organization / Structure
            </p>
          </div>

          <h1 className="text-4xl font-black tracking-[-0.04em] sm:text-5xl">
            Edit Category<span className="text-[#F22B2B]">.</span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#555]">
            Update the category name, URL slug and its position
            in your editorial hierarchy.
          </p>
        </div>

        <section className="mt-8">
          <EditCategoryForm
            category={category}
            parentCategories={parentCategories ?? []}
            hasChildren={hasChildren}
          />
        </section>
      </div>
    </main>
  );
}
