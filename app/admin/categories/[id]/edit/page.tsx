
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditCategoryForm from "@/app/admin/EditCategoryForm";

type EditCategoryPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type MainCategory = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  name: string;
  slug: string;
  category_id: string;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // Check both tables to identify the record type.
  const [
    { data: mainCategory, error: mainError },
    { data: subcategory, error: subError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug")
      .eq("id", id)
      .is("parent_id", null)
      .maybeSingle(),

    supabase
      .from("subcategories")
      .select("id, name, slug, category_id")
      .eq("id", id)
      .maybeSingle(),
  ]);

  // Handle database errors.
  if (mainError || subError) {
    const error = mainError ?? subError;

    console.error("[Edit Category] Fetch failed:", {
      message: error?.message,
      code: error?.code,
      details: error?.details,
      hint: error?.hint,
    });

    throw new Error(
      `Could not load category: ${error?.message ?? "Unknown error"}`
    );
  }

  // Record must exist in one of the two tables.
  if (!mainCategory && !subcategory) {
    notFound();
  }

  const isSubcategory = Boolean(subcategory);

  // Normalize record for the edit form.
  const formCategory = isSubcategory
    ? {
        id: subcategory!.id,
        name: subcategory!.name,
        slug: subcategory!.slug,
        category_id: subcategory!.category_id,
      }
    : {
        id: mainCategory!.id,
        name: mainCategory!.name,
        slug: mainCategory!.slug,
        category_id: null,
      };

  // Fetch only top-level main categories.
  // Legacy child rows from categories are excluded.
  let parentCategories: MainCategory[] = [];

  if (isSubcategory) {
    const {
      data: parentRows,
      error: parentsError,
    } = await supabase
      .from("categories")
      .select("id, name, slug")
      .is("parent_id", null)
      .order("name", { ascending: true });

    if (parentsError) {
      console.error("[Edit Category] Parent fetch failed:", {
        message: parentsError.message,
        code: parentsError.code,
        details: parentsError.details,
        hint: parentsError.hint,
      });

      throw new Error(
        `Could not load main categories: ${parentsError.message}`
      );
    }

    parentCategories = (parentRows ?? []) as MainCategory[];

    // Verify that the subcategory has a valid main category.
    const parentExists = parentCategories.some(
      (item) => item.id === formCategory.category_id
    );

    if (!parentExists) {
      console.error(
        "[Edit Category] Subcategory has an invalid parent:",
        {
          subcategoryId: formCategory.id,
          categoryId: formCategory.category_id,
        }
      );

      notFound();
    }
  }

  const entityLabel = isSubcategory
    ? "Subcategory"
    : "Main Category";

  return (
    <main className="min-h-screen bg-[#F7F5F0] px-4 py-7 text-[#0A0A0A] sm:px-8 sm:py-8 lg:px-10">
      <div className="mx-auto w-full max-w-4xl">

        {/* PAGE HEADER */}

        <header className="border-b-2 border-[#0A0A0A] pb-7">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
              Organization / Structure
            </p>
          </div>

          <h1 className="text-4xl font-black tracking-[-0.04em] sm:text-5xl">
            Edit {entityLabel}
            <span className="text-[#F22B2B]">.</span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#555]">
            Update the {entityLabel.toLowerCase()} name, URL slug
            {isSubcategory ? " and parent category." : "."}
          </p>
        </header>

        {/* EDIT FORM */}

        <section className="mt-8">
          <EditCategoryForm
            entityType={
              isSubcategory ? "subcategory" : "category"
            }
            category={formCategory}
            parentCategories={parentCategories}
          />
        </section>

      </div>
    </main>
  );
}
