import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  FileText,
} from "lucide-react";

import Reveal from "@/app/Reveal";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* --------------------------------
   SEO
--------------------------------- */

export const metadata: Metadata = {
  title: "News Categories | India News, Ideas & Explainers | The Next Angle",

  description:
    "Explore The Next Angle's news categories covering India news, technology, business, careers, culture, science, geopolitics, lifestyle, travel, history and more.",

  keywords: [
    "India news categories",
    "latest news",
    "India news",
    "news and explainers",
    "technology news",
    "business news",
    "career news",
    "culture news",
    "science news",
    "geopolitics",
    "lifestyle news",
    "The Next Angle",
  ],

  alternates: {
    canonical: "/categories",
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/categories",
    siteName: "The Next Angle India News",
    title:
      "News Categories | The Next Angle India News",
    description:
      "Explore stories, explainers and ideas across every section of The Next Angle.",
  },

  twitter: {
    card: "summary_large_image",
    title:
      "News Categories | The Next Angle India News",
    description:
      "Explore stories, explainers and ideas across every section of The Next Angle.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

/* --------------------------------
   CATEGORY TYPE
--------------------------------- */

type Category = {
  id: string;
  name: string;
  slug: string;
};

/* --------------------------------
   DATABASE CATEGORIES
--------------------------------- */

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name", { ascending: true });

  if (error) {
    console.error("Categories page: failed to load categories", error);
    return [];
  }

  return (data ?? []).filter(
    (category): category is Category =>
      Boolean(category.id && category.name && category.slug)
  );
}

/* --------------------------------
   PAGE
--------------------------------- */

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <main className="min-h-screen bg-[#F3F3F1] text-[#111318]">
      {/* EDITORIAL INTRO */}
      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-[1340px] px-4 py-7 sm:px-7 sm:py-10 lg:px-10 lg:py-12">
          <Reveal>
            <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-8">
              <div className="min-w-0">
                <p className="mb-3 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B] sm:text-[10px]">
                  <span className="h-[2px] w-5 bg-[#D52B2B]" />
                  The Next Angle / Directory
                </p>
                <h1 className="font-serif text-[34px] font-bold leading-[0.98] tracking-[-0.045em] sm:text-[48px] lg:text-[60px]">
                  Find your <span className="text-[#D52B2B]">angle.</span>
                </h1>
                <p className="mt-3 max-w-xl text-[12px] leading-[1.65] text-[#5F636B] sm:mt-4 sm:text-[14px] sm:leading-6">
                  Browse every desk, topic and perspective covered by The Next Angle.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-black/10 pt-3 sm:min-w-[150px] sm:justify-end sm:gap-3 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/45 sm:max-w-[70px] sm:leading-4">
                  Independent desks
                </span>
                <span className="font-serif text-[34px] font-bold leading-none tabular-nums sm:text-[46px]">
                  {String(categories.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CATEGORY DIRECTORY */}
      <section aria-labelledby="category-directory-heading">
        <div className="mx-auto max-w-[1340px] px-4 py-6 sm:px-7 sm:py-9 lg:px-10 lg:py-11">
          <Reveal>
            <div className="mb-4 flex items-end justify-between gap-3 border-b border-black/70 pb-3 sm:mb-6 sm:pb-4">
              <div>
                <p className="mb-1 text-[8px] font-extrabold uppercase tracking-[0.2em] text-[#D52B2B] sm:text-[9px]">
                  Browse by topic
                </p>
                <h2
                  id="category-directory-heading"
                  className="font-serif text-[21px] font-bold leading-tight tracking-[-0.02em] sm:text-[28px]"
                >
                  Explore every section
                </h2>
              </div>
              <Link
                href="/latest"
                className="mb-0.5 inline-flex shrink-0 items-center gap-1.5 text-[8px] font-extrabold uppercase tracking-[0.1em] text-[#555B64] transition-colors hover:text-[#D52B2B] sm:text-[10px] sm:tracking-[0.13em]"
              >
                Latest <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </Reveal>

          {categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 min-[520px]:gap-3 lg:grid-cols-3 xl:grid-cols-4">
              {categories.map((category, index) => (
              <Reveal key={category.slug} delay={Math.min(index * 0.012, 0.16)}>
                <Link
                  href={`/category/${category.slug}`}
                  aria-label={`Explore ${category.name} stories`}
                  className="group relative flex min-h-[118px] h-full flex-col justify-between overflow-hidden border border-black/10 bg-white p-3 transition-all duration-200 hover:border-[#D52B2B] hover:shadow-[0_8px_22px_rgba(0,0,0,0.06)] active:bg-[#FAF0F0] sm:min-h-[166px] sm:p-5 lg:min-h-[178px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-serif text-[20px] font-bold leading-none text-[#D7D8DA] transition-colors group-hover:text-[#D52B2B] sm:text-[28px]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-black/10 text-[#555B64] transition-colors group-hover:border-[#D52B2B] group-hover:bg-[#D52B2B] group-hover:text-white sm:h-8 sm:w-8">
                      <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </span>
                  </div>

                  <div className="mt-4 sm:mt-7">
                    <h3 className="font-serif text-[14px] font-bold leading-[1.12] tracking-[-0.015em] text-[#17191E] transition-colors group-hover:text-[#D52B2B] min-[420px]:text-[15px] sm:text-[20px]">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 hidden line-clamp-2 text-[11px] leading-[1.55] text-[#70747B] sm:block sm:text-[12px]">
                      Explore the latest {category.name} stories and perspectives.
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 border-t border-black/10 pt-2 text-[7px] font-extrabold uppercase tracking-[0.12em] text-[#777C84] transition-colors group-hover:text-[#D52B2B] sm:mt-4 sm:pt-3 sm:text-[9px] sm:tracking-[0.15em]">
                      <span className="h-1 w-1 bg-[#D52B2B]" />
                      Explore desk
                    </div>
                  </div>
                </Link>
              </Reveal>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-black/20 bg-white px-5 py-10 text-center sm:py-14">
              <p className="font-serif text-xl font-bold text-[#17191E]">
                Categories are currently unavailable.
              </p>
              <p className="mt-2 text-[11px] leading-5 text-[#70747B] sm:text-[12px]">
                Please try again shortly.
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-4 sm:mt-9 sm:pt-5">
            <p className="max-w-[28ch] text-[9px] leading-4 text-[#777C84] sm:text-[11px]">
              One publication. Multiple perspectives. Explore what matters to you.
            </p>
            <Link
              href="/latest"
              className="inline-flex shrink-0 items-center gap-1.5 bg-[#D52B2B] px-3 py-2.5 text-[8px] font-extrabold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black sm:px-4 sm:text-[9px]"
            >
              Read latest <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
