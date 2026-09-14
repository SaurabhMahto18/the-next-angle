import Link from "next/link";
import {
  ArrowUpRight,
  Folder,
  FileText,
} from "lucide-react";

import Reveal from "@/app/Reveal";

export const dynamic = "force-static";

type Category = {
  name: string;
  slug: string;
  description: string;
};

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

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-14">
          <Reveal>
            <div className="border-b border-white/15 pb-8 sm:pb-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                Explore The Next Angle
              </p>

              <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h1 className="max-w-4xl text-5xl font-black leading-[0.9] tracking-[-0.06em] sm:text-6xl lg:text-[5rem]">
                    All Categories
                  </h1>

                  <p className="mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg lg:text-xl">
                    Explore stories, explainers and ideas across
                    every section of The Next Angle.
                  </p>
                </div>

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                  {categories.length} categories
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================
          CATEGORIES GRID
      ========================================================= */}

      <section>
        <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 sm:py-10 lg:px-10 lg:py-14">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category, index) => (
              <Reveal
                key={category.slug}
                delay={index * 0.03}
              >
                <Link
                  href={`/category/${category.slug}`}
                  className="group flex h-full min-w-0 flex-col border border-[#0A0A0A]/15 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#F22B2B]/50 sm:p-6"
                >
                  {/* TOP ROW */}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center bg-[#F7F5F0] sm:h-14 sm:w-14">
                      <Folder className="h-6 w-6 text-[#F22B2B] sm:h-7 sm:w-7" />
                    </div>

                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0A0A0A]/35 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#F22B2B] sm:h-5 sm:w-5" />
                  </div>

                  {/* CATEGORY NUMBER */}

                  <p className="mt-5 text-[10px] font-black tracking-[0.15em] text-[#0A0A0A]/25 sm:mt-7 sm:text-xs">
                    {String(index + 1).padStart(2, "0")}
                  </p>

                  {/* CATEGORY NAME */}

                  <h2 className="mt-2 break-words text-lg font-black leading-[1.05] tracking-[-0.04em] transition-colors duration-200 group-hover:text-[#F22B2B] sm:text-2xl">
                    {category.name}
                  </h2>

                  {/* DESCRIPTION */}

                  <p className="mt-3 line-clamp-3 text-xs leading-5 text-[#777] sm:text-sm sm:leading-6">
                    {category.description}
                  </p>

                  {/* FOOTER */}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-6">
                    <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#888] sm:text-[10px]">
                      <FileText className="h-3 w-3" />
                      Explore
                    </span>

                    <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#F22B2B] sm:text-[10px]">
                      View →
                    </span>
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