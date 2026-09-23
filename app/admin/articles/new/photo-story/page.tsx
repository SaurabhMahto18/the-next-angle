import { createClient } from "@/lib/supabase/server";
import PhotoStoryForm from "../PhotoStoryForm";

export const dynamic = "force-dynamic";

export default async function NewPhotoStoryPage() {
  const supabase = await createClient();

  const [{ data: categories, error: categoriesError }, { data: authors, error: authorsError }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("id, name")
        .order("name", { ascending: true }),

      supabase
        .from("authors")
        .select("id, name")
        .order("name", { ascending: true }),
    ]);

  if (categoriesError) {
    console.error(
      "Photo Story categories error:",
      categoriesError
    );
  }

  if (authorsError) {
    console.error(
      "Photo Story authors error:",
      authorsError
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-[#0A0A0A]/10 pb-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                Editorial / Photo Stories
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Create Photo Story
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666]">
                Build an image-led story with a dedicated
                photo sequence, captions and credits.
              </p>
            </div>

            <div className="border border-[#0A0A0A]/10 bg-white px-4 py-3">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#999]">
                Story Type
              </p>

              <p className="mt-1 text-sm font-black">
                PHOTO STORY
              </p>
            </div>
          </div>
        </div>

        <PhotoStoryForm
          categories={categories ?? []}
          authors={authors ?? []}
        />
      </div>
    </div>
  );
}