"use client";

import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Images,
  LayoutPanelTop,
} from "lucide-react";

export default function NewArticlePage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-6 lg:px-8 lg:py-10">

        {/* HEADER */}

        <div className="border-b border-[#0A0A0A]/15 pb-6">

          <Link
            href="/admin/articles"
            className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#666] transition-colors hover:text-[#F22B2B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Articles
          </Link>

          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
            Content
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-[-0.035em] sm:text-4xl">
            Create New Story
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#666]">
            Choose the format that best fits the story you want
            to publish on The Next Angle.
          </p>

        </div>


        {/* STORY TYPES */}

        <section className="mt-8">

          <div className="mb-5">

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
              Choose Format
            </p>

            <h2 className="mt-2 text-xl font-bold">
              What are you creating?
            </h2>

          </div>


          <div className="grid gap-4 lg:grid-cols-3">

            {/* STANDARD ARTICLE */}

            <Link
              href="/admin/articles/new/standard"
              className="group flex min-h-[300px] flex-col justify-between border border-[#0A0A0A]/10 bg-white p-6 transition-all duration-300 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:p-7"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-12 w-12 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0] transition-colors group-hover:border-white/20 group-hover:bg-white/10">

                  <FileText className="h-5 w-5 text-[#F22B2B]" />

                </div>

                <span className="text-4xl font-black leading-none text-black/10 transition-colors group-hover:text-white/10">
                  01
                </span>

              </div>


              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Standard
                </p>

                <h3 className="mt-2 text-2xl font-black tracking-[-0.03em]">
                  Article
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-6 text-[#666] transition-colors group-hover:text-white/55">
                  Full editorial stories with text, images,
                  analysis, explainers and internal links.
                </p>

                <div className="mt-6 text-xs font-bold uppercase tracking-[0.12em]">
                  Create Article →
                </div>

              </div>

            </Link>


            {/* PHOTO STORY */}

            <Link
              href="/admin/articles/new/photo-story"
              className="group flex min-h-[300px] flex-col justify-between border border-[#0A0A0A]/10 bg-white p-6 transition-all duration-300 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:p-7"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-12 w-12 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0] transition-colors group-hover:border-white/20 group-hover:bg-white/10">

                  <Images className="h-5 w-5 text-[#F22B2B]" />

                </div>

                <span className="text-4xl font-black leading-none text-black/10 transition-colors group-hover:text-white/10">
                  02
                </span>

              </div>


              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Image Led
                </p>

                <h3 className="mt-2 text-2xl font-black tracking-[-0.03em]">
                  Photo Story
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-6 text-[#666] transition-colors group-hover:text-white/55">
                  Build a visual gallery with multiple photos,
                  captions and photo credits.
                </p>

                <div className="mt-6 text-xs font-bold uppercase tracking-[0.12em]">
                  Create Photo Story →
                </div>

              </div>

            </Link>


            {/* VISUAL STORY */}

            <Link
              href="/admin/articles/new/visual-story"
              className="group flex min-h-[300px] flex-col justify-between border border-[#0A0A0A]/10 bg-white p-6 transition-all duration-300 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:p-7"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-12 w-12 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0] transition-colors group-hover:border-white/20 group-hover:bg-white/10">

                  <LayoutPanelTop className="h-5 w-5 text-[#F22B2B]" />

                </div>

                <span className="text-4xl font-black leading-none text-black/10 transition-colors group-hover:text-white/10">
                  03
                </span>

              </div>


              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Slide Led
                </p>

                <h3 className="mt-2 text-2xl font-black tracking-[-0.03em]">
                  Visual Story
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-6 text-[#666] transition-colors group-hover:text-white/55">
                  Create a slide-by-slide visual explainer
                  with titles, images and concise information.
                </p>

                <div className="mt-6 text-xs font-bold uppercase tracking-[0.12em]">
                  Create Visual Story →
                </div>

              </div>

            </Link>

          </div>

        </section>


        {/* EDITORIAL NOTE */}

        <section className="mt-8 border-t border-[#0A0A0A]/10 pt-6">

          <div className="grid gap-4 md:grid-cols-3">

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#F22B2B]">
                Standard Article
              </p>

              <p className="mt-2 text-sm leading-6 text-[#666]">
                Use when the story primarily needs written
                reporting, context or analysis.
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#F22B2B]">
                Photo Story
              </p>

              <p className="mt-2 text-sm leading-6 text-[#666]">
                Use when photographs are the main storytelling
                element and each frame adds context.
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#F22B2B]">
                Visual Story
              </p>

              <p className="mt-2 text-sm leading-6 text-[#666]">
                Use when information is best understood through
                a sequence of visual slides.
              </p>
            </div>

          </div>

        </section>

      </div>
    </main>
  );
}