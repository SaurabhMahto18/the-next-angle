import Link from "next/link";
import {
  ArrowLeft,
  Image as ImageIcon,
  Layers3,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import PhotoStoryForm from "./PhotoStoryForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function NewPhotoStoryPage() {
  const supabase = await createClient();

  const [
    { data: categories, error: categoriesError },
    { data: authors, error: authorsError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name")
      .order("name", {
        ascending: true,
      }),

    supabase
      .from("authors")
      .select("id, name")
      .order("name", {
        ascending: true,
      }),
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
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =====================================================
          TOP EDITORIAL BAR
      ===================================================== */}

      <div className="border-b border-[#0A0A0A]/10 bg-white">

        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-3 py-4 sm:px-6 lg:px-8">

          <div className="flex min-w-0 items-center gap-3">

            <span className="h-2 w-2 shrink-0 bg-[#F22B2B]" />

            <div className="min-w-0">

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#777]">
                Editorial CMS
              </p>

              <p className="truncate text-sm font-semibold">
                Create and manage visual stories
              </p>

            </div>

          </div>

          <div className="hidden items-center gap-2 text-[9px] font-black uppercase tracking-[0.16em] text-[#888] sm:flex">

            <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

            Live CMS

          </div>

        </div>

      </div>

      {/* =====================================================
          MAIN CONTAINER
      ===================================================== */}

      <div className="mx-auto w-full max-w-[1440px] px-3 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

        {/* ===================================================
            BREADCRUMB / BACK
        =================================================== */}

        <div className="mb-6 flex flex-col gap-4 border-b border-[#0A0A0A]/10 pb-6 sm:flex-row sm:items-center sm:justify-between">

          <Link
            href="/admin/photo-stories"
            className="inline-flex w-fit items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[#777] transition-colors hover:text-[#F22B2B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Photo Stories
          </Link>

          <div className="flex flex-wrap items-center gap-2">

            <span className="inline-flex items-center gap-2 border border-[#0A0A0A]/10 bg-white px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#555]">

              <ImageIcon className="h-3.5 w-3.5" />

              Photo Story

            </span>

            <span className="inline-flex items-center gap-2 border border-[#F22B2B]/20 bg-[#F22B2B]/5 px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#F22B2B]">

              <Sparkles className="h-3.5 w-3.5" />

              New

            </span>

          </div>

        </div>

        {/* ===================================================
            PAGE HEADER
        =================================================== */}

        <section className="border border-[#0A0A0A]/10 bg-white">

          <div className="border-b border-[#0A0A0A]/10 px-5 py-5 sm:px-7 sm:py-6">

            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">

              {/* LEFT */}

              <div className="min-w-0">

                <div className="mb-3 flex flex-wrap items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#888] sm:text-[10px]">

                  <span>
                    Editorial
                  </span>

                  <span className="text-[#CCC]">
                    /
                  </span>

                  <span>
                    Stories
                  </span>

                  <span className="text-[#CCC]">
                    /
                  </span>

                  <span className="text-[#F22B2B]">
                    Photo Stories
                  </span>

                </div>

                <h1 className="text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-[46px]">
                  Create Photo Story
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#666]">
                  Build an image-led story with
                  structured editorial information,
                  a dedicated photo sequence,
                  captions, descriptions and credits.
                </p>

              </div>

              {/* RIGHT INFO */}

              <div className="grid w-full shrink-0 grid-cols-2 border border-[#0A0A0A]/10 bg-[#F7F5F0] sm:w-auto">

                <div className="border-r border-[#0A0A0A]/10 px-4 py-4 sm:min-w-[150px]">

                  <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#999]">
                    Content Type
                  </p>

                  <div className="mt-2 flex items-center gap-2">

                    <ImageIcon className="h-4 w-4 text-[#F22B2B]" />

                    <p className="text-xs font-black uppercase tracking-[0.08em]">
                      Photo Story
                    </p>

                  </div>

                </div>

                <div className="px-4 py-4 sm:min-w-[150px]">

                  <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#999]">
                    Workflow
                  </p>

                  <div className="mt-2 flex items-center gap-2">

                    <Layers3 className="h-4 w-4 text-[#F22B2B]" />

                    <p className="text-xs font-black uppercase tracking-[0.08em]">
                      Draft → Publish
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              EDITORIAL FEATURE STRIP
          ================================================= */}

          <div className="grid border-t border-[#0A0A0A]/10 sm:grid-cols-3">

            <Feature
              number="01"
              title="Story Information"
              description="Headline, slug, category, author and reading time."
            />

            <Feature
              number="02"
              title="Visual Sequence"
              description="Add, reorder and describe every image in the story."
            />

            <Feature
              number="03"
              title="Publication"
              description="SEO, editorial flags, scheduling and publishing controls."
              last
            />

          </div>

        </section>

        {/* ===================================================
            FORM
        =================================================== */}

        <section className="mt-7 sm:mt-8">

          <PhotoStoryForm
            categories={categories ?? []}
            authors={authors ?? []}
          />

        </section>

      </div>

    </main>
  );
}

/* =========================================================
   FEATURE ITEM
========================================================= */

function Feature({
  number,
  title,
  description,
  last = false,
}: {
  number: string;
  title: string;
  description: string;
  last?: boolean;
}) {
  return (
    <div
      className={[
        "flex gap-4 px-5 py-5 sm:px-6",
        !last
          ? "border-b border-[#0A0A0A]/10 sm:border-b-0 sm:border-r"
          : "",
      ].join(" ")}
    >

      <span className="shrink-0 text-[10px] font-black tracking-[0.12em] text-[#F22B2B]">
        {number}
      </span>

      <div>

        <p className="text-[10px] font-black uppercase tracking-[0.12em]">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-[#777]">
          {description}
        </p>

      </div>

    </div>
  );
}