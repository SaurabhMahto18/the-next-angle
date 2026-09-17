import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Folder,
  FileText,
} from "lucide-react";

import Reveal from "@/app/Reveal";

export const dynamic = "force-static";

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
  name: string;
  slug: string;
  description: string;
};

/* --------------------------------
   CATEGORIES
--------------------------------- */

const categories: Category[] = [
  {
    name: "AI & Technology",
    slug: "ai-and-technology",
    description:
      "Artificial intelligence, technology, digital tools and the future.",
  },
  {
    name: "Business & Economy",
    slug: "business-economy",
    description:
      "Business, economy, companies, markets and changing industries.",
  },
  {
    name: "Career & Jobs",
    slug: "career-jobs",
    description:
      "Jobs, internships, skills, interviews and career opportunities.",
  },
  {
    name: "Culture",
    slug: "culture",
    description:
      "Culture, traditions, art, identity and changing lifestyles.",
  },
  {
    name: "Education",
    slug: "education",
    description:
      "Education, exams, colleges, learning and student life.",
  },
  {
    name: "Entertainment",
    slug: "entertainment",
    description:
      "Movies, music, web series, celebrities and entertainment trends.",
  },
  {
    name: "Environment",
    slug: "environment",
    description:
      "Climate change, pollution, sustainability and the natural world.",
  },
  {
    name: "Explainers",
    slug: "explainers",
    description:
      "Complex topics and important news explained in simple language.",
  },
  {
    name: "Food",
    slug: "food",
    description:
      "Food stories, regional cuisine, traditions and food culture.",
  },
  {
    name: "Geopolitics",
    slug: "geopolitics",
    description:
      "Global power, diplomacy, international relations and conflicts.",
  },
  {
    name: "Health & Wellness",
    slug: "health-wellness",
    description:
      "Health, wellness, lifestyle habits and public health explainers.",
  },
  {
    name: "History",
    slug: "history",
    description:
      "Historical events, forgotten stories and lessons from the past.",
  },
  {
    name: "Ideas",
    slug: "ideas",
    description:
      "Thought-provoking perspectives, big questions and original ideas.",
  },
  {
    name: "Innovation",
    slug: "innovation",
    description:
      "New inventions, creative solutions and ideas shaping tomorrow.",
  },
  {
    name: "Lifestyle",
    slug: "lifestyle",
    description:
      "Daily life, habits, relationships, trends and modern living.",
  },
  {
    name: "News & Trends",
    slug: "news-trends",
    description:
      "Important current stories, viral topics and public-interest trends.",
  },
  {
    name: "Science",
    slug: "science",
    description:
      "Scientific discoveries, space, research and the world of science.",
  },
  {
    name: "Society",
    slug: "society",
    description:
      "People, communities, social change and important social issues.",
  },
  {
    name: "Startups",
    slug: "startups",
    description:
      "Startups, founders, funding, business models and entrepreneurship.",
  },
  {
    name: "Travel",
    slug: "travel",
    description:
      "Destinations, travel ideas, experiences and travel guides.",
  },
  {
    name: "Village and Rural",
    slug: "village-and-rural",
    description:
      "Rural India, villages, agriculture, traditions and grassroots stories.",
  },
];

/* --------------------------------
   PAGE
--------------------------------- */

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
          <Reveal>
            <div className="border-b border-white/15 pb-7 sm:pb-10">

              <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-[#F22B2B] sm:text-[10px] sm:tracking-[0.3em]">
                Explore The Next Angle
              </p>

              <div className="mt-5 flex flex-col gap-6 lg:mt-6 lg:flex-row lg:items-end lg:justify-between">

                <div className="min-w-0">

                  <h1 className="max-w-4xl text-[2.7rem] font-black leading-[0.9] tracking-[-0.06em] sm:text-6xl lg:text-[5rem]">
                    All Categories
                  </h1>

                  <p className="mt-5 max-w-2xl text-sm leading-6 text-white/55 sm:mt-6 sm:text-lg sm:leading-7 lg:text-xl">
                    Explore stories, explainers and ideas across
                    every section of The Next Angle.
                  </p>

                </div>

                <p className="shrink-0 text-[9px] font-bold uppercase tracking-[0.18em] text-white/40 sm:text-[10px] sm:tracking-[0.2em]">
                  {categories.length} categories
                </p>

              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================
          CATEGORY DIRECTORY
      ========================================================= */}

      <section
        aria-labelledby="category-directory-heading"
      >
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-10 lg:px-10 lg:py-14">

          <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B] sm:text-[10px]">
                Browse by topic
              </p>

              <h2
                id="category-directory-heading"
                className="mt-2 text-xl font-black tracking-[-0.035em] sm:text-2xl lg:text-3xl"
              >
                Explore Every Section
              </h2>
            </div>

            <Link
              href="/latest"
              className="shrink-0 text-[9px] font-bold uppercase tracking-[0.14em] text-black/50 transition-colors hover:text-[#F22B2B] sm:text-[10px]"
            >
              Latest →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category, index) => (
              <Reveal
                key={category.slug}
                delay={index * 0.03}
              >
                <Link
                  href={`/category/${category.slug}`}
                  aria-label={`Explore ${category.name} stories`}
                  className="group flex min-h-[220px] h-full min-w-0 flex-col border border-[#0A0A0A]/15 bg-white p-4 transition-colors duration-300 hover:border-[#F22B2B]/50 hover:bg-[#0A0A0A] hover:text-white sm:min-h-[240px] sm:p-6"
                >

                  {/* TOP ROW */}

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F7F5F0] transition-colors duration-300 group-hover:bg-white/10 sm:h-14 sm:w-14">
                      <Folder
                        aria-hidden="true"
                        className="h-5 w-5 text-[#F22B2B] sm:h-7 sm:w-7"
                      />
                    </div>

                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#0A0A0A]/35 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#F22B2B] sm:h-5 sm:w-5"
                    />

                  </div>

                  {/* NUMBER */}

                  <p className="mt-5 text-[9px] font-black tracking-[0.15em] text-[#0A0A0A]/25 transition-colors duration-300 group-hover:text-white/30 sm:mt-7 sm:text-xs">
                    {String(index + 1).padStart(2, "0")}
                  </p>

                  {/* NAME */}

                  <h3 className="mt-2 break-words text-xl font-black leading-[1.05] tracking-[-0.04em] transition-colors duration-300 group-hover:text-white sm:text-2xl">
                    {category.name}
                  </h3>

                  {/* DESCRIPTION */}

                  <p className="mt-3 line-clamp-3 text-xs leading-5 text-[#777] transition-colors duration-300 group-hover:text-white/60 sm:text-sm sm:leading-6">
                    {category.description}
                  </p>

                  {/* FOOTER */}

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/10 pt-5 transition-colors duration-300 group-hover:border-white/15 sm:pt-6">

                    <span className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#888] transition-colors duration-300 group-hover:text-white/50 sm:text-[10px]">
                      <FileText
                        aria-hidden="true"
                        className="h-3 w-3"
                      />
                      Explore
                    </span>

                    <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#F22B2B] sm:text-[10px]">
                      View →
                    </span>

                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          EDITORIAL CTA
      ========================================================= */}

      <section className="border-t border-black/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">

          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

            <div className="max-w-2xl">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F22B2B] sm:text-[10px]">
                The Next Angle
              </p>

              <h2 className="mt-3 text-3xl font-black leading-[1] tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                The headline is only the beginning.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-6 text-white/55 sm:text-base sm:leading-7">
                Explore the latest stories and discover another way
                to understand what is happening around you.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 min-[480px]:flex-row">

              <Link
                href="/latest"
                className="border border-white/25 px-5 py-3 text-center text-[9px] font-bold uppercase tracking-[0.15em] transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0A] sm:px-6 sm:text-[10px]"
              >
                Latest Stories
              </Link>

              <Link
                href="/trending"
                className="border border-[#F22B2B] bg-[#F22B2B] px-5 py-3 text-center text-[9px] font-bold uppercase tracking-[0.15em] text-white transition-colors hover:bg-white hover:text-[#0A0A0A] sm:px-6 sm:text-[10px]"
              >
                Trending →
              </Link>

            </div>

          </div>
        </div>
      </section>
    </main>
  );
}