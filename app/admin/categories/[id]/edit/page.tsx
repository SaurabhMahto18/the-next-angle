import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditCategoryForm from "@/app/admin/EditCategoryForm";

type EditCategoryPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: category, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      slug
    `)
    .eq("id", id)
    .single();

  if (error || !category) {
    notFound();
  }

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-4xl">

        {/* Header */}
        <div className="border-b-2 border-[#0A0A0A] pb-7">

          <div className="mb-3 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F22B2B]" />

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
              Organization
            </p>
          </div>

          <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
            Edit Category
          </h1>

          <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-[#555555]">
            Update the name and URL structure of this editorial section.
          </p>

        </div>

        <section className="mt-8">
          <EditCategoryForm category={category} />
        </section>

      </div>
    </main>
  );
}