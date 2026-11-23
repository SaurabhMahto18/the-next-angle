import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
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
    <main className="min-h-screen bg-[#F1F2F4] text-[#171717]">
      {/* PAGE INTRO */}
      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-[1340px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-3 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#D52B2B]">
                  <span className="h-[2px] w-6 bg-[#D52B2B]" />
                  Explore The Next Angle
                </p>
                <h1 className="font-serif text-[38px] font-bold leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-[58px]">
                  All Categories
                </h1>
                <p className="mt-4 max-w-2xl text-[13px] leading-6 text-black/55 sm:text-[15px] sm:leading-7">
                  Explore reporting, ideas and perspectives across the subjects
                  shaping India and the world.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 border-t border-black/10 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <span className="font-serif text-4xl font-bold tabular-nums sm:text-5xl">
                  {String(categories.length).padStart(2, "0")}
                </span>
                <span className="max-w-[90px] text-[9px] font-bold uppercase leading-4 tracking-[0.16em] text-black/45">
                  Topics to explore
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CATEGORY DIRECTORY */}
      <section aria-labelledby="category-directory-heading">
        <div className="mx-auto max-w-[1340px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <Reveal>
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-black/70 pb-3 sm:mb-8">
              <div>
                <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Browse by topic
                </p>
                <h2
                  id="category-directory-heading"
                  className="font-serif text-[23px] font-bold sm:text-[28px]"
                >
                  Explore Every Section
                </h2>
              </div>
              <Link
                href="/latest"
                className="shrink-0 pb-1 text-[9px] font-bold uppercase tracking-[0.13em] text-black/55 transition-colors hover:text-[#D52B2B] sm:text-[10px]"
              >
                Latest stories <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category, index) => (
              <Reveal key={category.slug} delay={Math.min(index * 0.015, 0.18)}>
                <Link
                  href={`/category/${category.slug}`}
                  aria-label={`Explore ${category.name} stories`}
                  className="group relative flex h-full min-h-[190px] flex-col overflow-hidden border border-black/10 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D52B2B]/50 hover:shadow-[0_12px_30px_rgba(0,0,0,0.07)] sm:min-h-[205px] sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-[30px] font-bold leading-none text-black/10 transition-colors group-hover:text-[#D52B2B]/25">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all group-hover:border-[#D52B2B] group-hover:bg-[#D52B2B] group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>

                  <div className="mt-auto pt-8">
                    <h3 className="font-serif text-[21px] font-bold leading-[1.12] tracking-[-0.02em] transition-colors group-hover:text-[#D52B2B] sm:text-[23px]">
                      {category.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 max-w-[34ch] text-[11px] leading-[1.65] text-black/55 sm:text-[12px]">
                      {category.description}
                    </p>
                    <div className="mt-4 flex items-center gap-2 border-t border-black/10 pt-3 text-[9px] font-extrabold uppercase tracking-[0.15em] text-black/45 transition-colors group-hover:text-[#D52B2B]">
                      <FileText className="h-3 w-3" />
                      Explore section
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}
