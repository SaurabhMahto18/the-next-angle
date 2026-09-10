"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { useState } from "react";

const categories = [
  {
    label: "AI & Technology",
    href: "/category/ai-technology",
  },
  {
    label: "Business",
    href: "/category/business",
  },
  {
    label: "Career",
    href: "/category/career",
  },
  {
    label: "Science",
    href: "/category/science",
  },
  {
    label: "Culture",
    href: "/category/culture",
  },
  {
    label: "History",
    href: "/category/history",
  },
  {
    label: "Ideas",
    href: "/category/ideas",
  },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#0A0A0A]/15 bg-white backdrop-blur-sm">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-10">
          {/* LOGO */}
          <Link
            href="/"
            className="relative block h-9 w-[175px] sm:h-12 sm:w-[235px]"
            aria-label="the next angle. home"
          >
            <Image
              src="/logo/logo.svg"
              alt="the next angle."
              fill
              priority
              sizes="(max-width: 740px) 175px, 205px"
              className="object-contain object-left"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden items-center gap-7 xl:flex">
            {categories.slice(0, 5).map((category) => (
              <Link
                key={category.href}
                href={category.href}
                className="group relative text-[11px] font-bold uppercase tracking-[0.14em] text-[#555555] transition-colors duration-200 hover:text-[#0A0A0A]"
              >
                {category.label}

                <span className="absolute -bottom-2 left-0 h-[2px] w-0 bg-[#F22B2B] transition-all duration-200 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          {/* ACTIONS */}
          <div className="flex items-center gap-1">
            <Link
              href="/search"
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center text-[#0A0A0A] transition-colors duration-200 hover:text-[#F22B2B]"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={2} />
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((current) => !current)}
              className="flex h-10 w-10 items-center justify-center text-[#0A0A0A] transition-colors duration-200 hover:text-[#F22B2B] xl:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* DESKTOP CATEGORY STRIP */}
        <div className="hidden border-t border-[#0A0A0A]/10 xl:block">
          <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-10">
            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#888888]">
              See the story differently
            </p>

            <div className="flex items-center gap-6">
              <Link
                href="/latest"
                className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#777777] transition-colors hover:text-[#F22B2B]"
              >
                Latest
              </Link>

              <Link
                href="/trending"
                className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#777777] transition-colors hover:text-[#F22B2B]"
              >
                Trending
              </Link>

              <Link
                href="/daily-angle"
                className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#777777] transition-colors hover:text-[#F22B2B]"
              >
                Daily Angle
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="fixed inset-x-0 top-[76px] z-40 border-b-2 border-[#0A0A0A] bg-[#F7F5F0] xl:hidden">
          <nav className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8">
            <div className="mb-5 border-b border-[#0A0A0A]/15 pb-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                Explore
              </p>
            </div>

            <div className="grid gap-1 sm:grid-cols-2">
              {categories.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-[#0A0A0A]/10 py-4 text-sm font-bold text-[#0A0A0A] transition-colors hover:text-[#F22B2B]"
                >
                  {category.label}

                  <span className="text-[#F22B2B]">→</span>
                </Link>
              ))}

              <Link
                href="/latest"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#0A0A0A]/10 py-4 text-sm font-bold text-[#0A0A0A] hover:text-[#F22B2B]"
              >
                Latest
                <span className="text-[#F22B2B]">→</span>
              </Link>

              <Link
                href="/trending"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#0A0A0A]/10 py-4 text-sm font-bold text-[#0A0A0A] hover:text-[#F22B2B]"
              >
                Trending
                <span className="text-[#F22B2B]">→</span>
              </Link>

              <Link
                href="/daily-angle"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-[#0A0A0A]/10 py-4 text-sm font-bold text-[#0A0A0A] hover:text-[#F22B2B]"
              >
                Daily Angle
                <span className="text-[#F22B2B]">→</span>
              </Link>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#888888]">
                See the story differently
              </p>

              <Link
                href="/about"
                onClick={() => setMenuOpen(false)}
                className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#0A0A0A] hover:text-[#F22B2B]"
              >
                About →
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}