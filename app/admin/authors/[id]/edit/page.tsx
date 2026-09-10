import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditAuthorForm from "@/app/admin/EditAuthorForm";

type EditAuthorPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditAuthorPage({
  params,
}: EditAuthorPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: author, error } = await supabase
    .from("authors")
    .select(`
      id,
      name,
      slug,
      bio,
      avatar_url
    `)
    .eq("id", id)
    .single();

  if (error || !author) {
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
              People
            </p>
          </div>

          <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
            Edit Author
          </h1>

          <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-[#555555]">
            Update the author profile and editorial information.
          </p>

        </div>

        <section className="mt-8">
          <EditAuthorForm author={author} />
        </section>

      </div>
    </main>
  );
}