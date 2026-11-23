
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Menu,
  Search,
  X,
} from "lucide-react";

/* =========================================================
   NAVIGATION DATA
========================================================= */

const categories = [
  "AI & Technology",
  "Business & Economy",
  "Career & Jobs",
  "Culture",
  "Education",
  "Entertainment",
  "Environment",
  "Explainers",
  "Food",
  "Geopolitics",
  "Health & Wellness",
  "History",
  "Ideas",
  "Innovation",
  "Lifestyle",
  "News & Trends",
  "Science",
  "Society",
  "Startups",
  "Travel",
  "Village and Rural",
];

const mainNavigation = [
  { label: "Home", href: "/" },
  { label: "India", href: "/category/india" },
  { label: "World", href: "/category/world" },
  { label: "Business", href: "/category/business-economy" },
  { label: "Technology", href: "/category/ai-and-technology" },
  { label: "Geopolitics", href: "/category/geopolitics" },
  { label: "Culture", href: "/category/culture" },
];

const editorialNavigation = [
  { label: "Latest", href: "/latest" },
  { label: "Trending", href: "/trending" },
  { label: "Daily Angle", href: "/daily-angle" },
  { label: "Photo Stories", href: "/photo-stories" },
  { label: "Visual Stories", href: "/visual-stories" },
];

const slugOverrides: Record<string, string> = {
  "AI & Technology": "ai-and-technology",
  "Business & Economy": "business-economy",
  "Health & Wellness": "health-wellness",
  "Village and Rural": "village-and-rural",
};

/* =========================================================
   HELPERS
========================================================= */

function categorySlug(category: string) {
  return (
    slugOverrides[category] ??
    category
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .trim()
  );
}

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";

  return pathname === href || pathname.startsWith(`${href}/`);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/* =========================================================
   LOGO
========================================================= */


function BrandLogo({
  white = false,
  compact = false,
  mobileCompact = false,
}: {
  white?: boolean;
  compact?: boolean;
  mobileCompact?: boolean;
}) {
  return (
    <Image
      src={
        white
          ? "/logo/logo-white.png"
          : "/logo/logo.png"
      }
      alt="The Next Angle"
      width={340}
      height={120}
      priority
      unoptimized
      className={
        compact
          ? mobileCompact
            ? "!block !h-[79px] !w-auto max-w-[112px] object-contain object-left"
            : "!block !h-[79px] !w-auto max-w-[112px] object-contain object-left"
          : "block h-auto w-[150px] object-contain object-left sm:w-[175px] lg:w-[190px]"
      }
    />
  );
}


/* =========================================================
   SITE HEADER
========================================================= */

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [sectionsOpen, setSectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  /* =======================================================
     CLOCK
  ======================================================= */

  useEffect(() => {
    setCurrentTime(new Date());

    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    return () => window.clearInterval(timer);
  }, []);

  /* =======================================================
     SCROLL DETECTION

     This state only controls when sticky logo appears.
     Sticky positioning itself is handled by CSS.
  ======================================================= */

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 100);
        ticking = false;
      });
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* =======================================================
     ROUTE CHANGE
  ======================================================= */

  useEffect(() => {
    setMobileMenuOpen(false);
    setSectionsOpen(false);

    if (!pathname.startsWith("/search")) {
      setSearchOpen(false);
      setSearchQuery("");
    }
  }, [pathname]);

  /* =======================================================
     BODY SCROLL LOCK
  ======================================================= */

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  /* =======================================================
     SEARCH AUTO FOCUS
  ======================================================= */

  useEffect(() => {
    if (!searchOpen) return;

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);

    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  /* =======================================================
     ESCAPE KEY
  ======================================================= */

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setSectionsOpen(false);
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  /* =======================================================
     SEARCH HANDLERS
  ======================================================= */

  function openSearch() {
    setSearchOpen(true);
    setSectionsOpen(false);
    setMobileMenuOpen(false);
  }

  function closeSearch() {
    setSearchOpen(false);
    setSearchQuery("");
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      searchInputRef.current?.focus();
      return;
    }

    setSearchOpen(false);
    setSearchQuery("");
    setMobileMenuOpen(false);

    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  /* =======================================================
     MOBILE MENU HANDLERS
  ======================================================= */

  function openMobileMenu() {
    setMobileMenuOpen(true);
    setSearchOpen(false);
    setSectionsOpen(false);
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  /* =======================================================
     SECTIONS HANDLER
  ======================================================= */

  function toggleSections() {
    setSectionsOpen((current) => !current);
    setSearchOpen(false);
  }

  /* =======================================================
     SECTIONS DROPDOWN
  ======================================================= */

  const sectionsPanel = sectionsOpen ? (
    <div className="absolute left-0 right-0 top-full z-[150] border-b border-white/10 bg-[#171717] text-white shadow-2xl">
      <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">

        <div className="mb-5 flex items-center justify-between border-b border-white/15 pb-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F05A5A]">
              Explore The Next Angle
            </p>

            <h2 className="mt-1 font-serif text-2xl font-bold">
              All Sections
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setSectionsOpen(false)}
            aria-label="Close sections"
            className="flex h-9 w-9 items-center justify-center border border-white/20 hover:bg-white hover:text-black"
          >
            <X size={17} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Link
              key={category}
              href={`/category/${categorySlug(category)}`}
              onClick={() => setSectionsOpen(false)}
              className="group flex items-center justify-between border-b border-white/10 py-3 transition-colors hover:text-[#FF7777]"
            >
              <span className="flex items-center gap-3">
                <span className="text-[9px] text-white/30">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="text-[11px] font-semibold sm:text-xs">
                  {category}
                </span>
              </span>

              <ArrowUpRight
                size={13}
                className="text-white/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-4">
          {editorialNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSectionsOpen(false)}
              className="text-[10px] font-bold uppercase tracking-wider text-white/65 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  ) : null;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      {/* ===================================================
          SECTION 1 — TOP INFORMATION BAR
          Normal document flow. Not sticky.
      =================================================== */}

      <header className="w-full bg-[#F7F6F2] text-[#171717]">

        <div className="h-[28px] border-b border-black/10 bg-[#EDEBE4]">
          <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

            <div className="flex min-w-0 items-center gap-2 text-[8px] font-bold uppercase tracking-[0.12em] sm:gap-5 sm:text-[10px] sm:tracking-[0.15em]">
              <span className="shrink-0 text-[#D52B2B]">
                Independent Journalism
              </span>

              <span className="hidden h-3 w-px bg-black/20 sm:block" />

              <span className="truncate text-black/55">
                {currentTime
                  ? formatDate(currentTime)
                  : "The Next Angle"}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 text-[8px] font-bold uppercase tracking-[0.1em] sm:gap-5 sm:text-[10px]">
              <span className="hidden text-black/45 sm:inline">
                India Edition
              </span>

              <span className="tabular-nums text-black/70">
                {currentTime
                  ? `${formatTime(currentTime)} IST`
                  : "--"}
              </span>

              <Link
                href="/newsletter"
                className="hidden text-[#D52B2B] hover:text-black sm:inline"
              >
                Newsletter ↗
              </Link>
            </div>
          </div>
        </div>

        {/* =================================================
            SECTION 2 — MASTHEAD
            Normal document flow. Not sticky.
        ================================================= */}

        <div className="border-b border-black/10 bg-[#F7F6F2]">
          <div className="mx-auto flex h-[62px] max-w-[1320px] items-center justify-between gap-4 px-1 sm:h-[72px] sm:px-2 lg:px-2">

            <Link
              href="/"
              aria-label="The Next Angle homepage"
              className="block shrink-0"
            >
              <BrandLogo />
            </Link>

            <div className="hidden flex-1 border-l border-black/15 pl-2 md:block lg:pl-5">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                Beyond the Headlines
              </p>

              <p className="mt-1 text-[11px] leading-[1.5] text-black/55">
                Stories. Context. Perspectives.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={openSearch}
                aria-label="Open search"
                className="flex h-9 w-9 items-center justify-center border border-black/20 transition-colors hover:bg-black hover:text-white sm:h-10 sm:w-10"
              >
                <Search size={17} />
              </button>

              <Link
                href="/newsletter"
                className="flex h-9 items-center gap-2 bg-[#D52B2B] px-3 text-[9px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black sm:h-10 sm:gap-3 sm:px-5 sm:text-[10px]"
              >
                Subscribe
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ===================================================
          SECTION 3 — STICKY CATEGORY NAVIGATION

          IMPORTANT:
          This is OUTSIDE the header element.

          CSS sticky controls positioning.
          No conditional fixed positioning.
      =================================================== */}

      <nav
        aria-label="Main navigation"
        className="sticky top-0 z-[999] h-[50px] w-full bg-[#171717] text-white shadow-sm"
      >
        <div className="mx-auto flex h-full max-w-[1320px] items-center gap-2 overflow-hidden px-3 sm:gap-3 sm:px-6 lg:px-4">

          {/* DESKTOP STICKY LOGO */}

          <Link
            href="/"
            aria-label="The Next Angle homepage"
            className={`hidden shrink-0 items-center overflow-hidden transition-all duration-200 lg:flex ${
              isScrolled
                ? "mr-0 ml-2 w-[102px] opacity-100"
                : "mr-0 w-0 opacity-0"
            }`}
          >
            <BrandLogo white compact />
          </Link>

          {/* DESKTOP CATEGORY LINKS */}

          <div className="hidden min-w-0 flex-1 items-center overflow-x-auto lg:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {mainNavigation.map((item) => {
              const active = isActivePath(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex h-[50px] shrink-0 items-center px-3 text-[9px] font-bold uppercase tracking-[0.08em] transition-colors xl:px-4 ${
                    active
                      ? "bg-[#D52B2B] text-white"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={toggleSections}
              aria-expanded={sectionsOpen}
              className={`flex h-[50px] shrink-0 items-center gap-2 px-3 text-[9px] font-bold uppercase tracking-[0.08em] transition-colors xl:px-4 ${
                sectionsOpen
                  ? "bg-white text-black"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              Sections

              <ChevronDown
                size={12}
                className={`transition-transform ${
                  sectionsOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {/* DESKTOP RIGHT ACTIONS */}

          <div className="ml-auto hidden shrink-0 items-center gap-4 lg:flex">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              className="text-white/65 transition-colors hover:text-white"
            >
              <Search size={16} />
            </button>

            <Link
              href="/latest"
              className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white/65 transition-colors hover:text-white"
            >
              Latest Updates
              <ArrowUpRight size={12} />
            </Link>
          </div>

          {/* MOBILE STICKY NAV */}

          <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">

            <Link
              href="/"
              aria-label="The Next Angle homepage"
              className={`flex h-full shrink-0 items-center overflow-hidden transition-all duration-200 ${
                isScrolled
                  ? "w-[112px] opacity-100"
                  : "w-0 opacity-0"
              }`}
            >
              <BrandLogo white compact mobileCompact />
            </Link>

            <div className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {mainNavigation.slice(1, 6).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 py-0 text-[9px] font-bold uppercase tracking-[0.08em] ${
                    isActivePath(pathname, item.href)
                      ? "text-[#FF7777]"
                      : "text-white/70"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/20"
            >
              <Search size={15} />
            </button>

            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/20"
            >
              <Menu size={17} />
            </button>
          </div>
        </div>

        {sectionsPanel}
      </nav>

      {/* ===================================================
          SEARCH PANEL
      =================================================== */}

      {searchOpen && (
        <div className="relative z-[130] border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[900px] px-4 py-5 sm:px-6">

            <form onSubmit={handleSearch}>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="site-search"
                  className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]"
                >
                  Search The Publication
                </label>

                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="text-black/40 hover:text-black"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="flex items-center border-b-2 border-black">
                <Search
                  size={19}
                  className="mr-3 shrink-0 text-black/40"
                />

                <input
                  ref={searchInputRef}
                  id="site-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder="Search stories, topics and ideas..."
                  className="min-w-0 flex-1 bg-transparent py-3 text-lg outline-none placeholder:text-black/30 sm:text-xl"
                />

                <button
                  type="submit"
                  className="ml-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#D52B2B] hover:text-black"
                >
                  Search
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================
          MOBILE MENU
      =================================================== */}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[2000] bg-black/55 lg:hidden">

          <div className="relative ml-auto flex h-full w-full max-w-[400px] flex-col overflow-y-auto bg-[#F7F6F2] shadow-2xl">

            {/* DRAWER HEADER */}

            <div className="flex min-h-[66px] items-center justify-between border-b border-black/10 px-5">
              <Link href="/" onClick={closeMobileMenu}>
                <BrandLogo />
              </Link>

              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center border border-black/15 hover:bg-black hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5">

              {/* DRAWER SEARCH */}

              <form
                onSubmit={handleSearch}
                className="mb-6 flex h-10 items-center border border-black/15 bg-white px-3"
              >
                <Search
                  size={15}
                  className="shrink-0 text-black/40"
                />

                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder="Search stories..."
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                />

                <button
                  type="submit"
                  aria-label="Submit search"
                  className="text-[#D52B2B]"
                >
                  <ArrowRight size={17} />
                </button>
              </form>

              {/* MAIN NAVIGATION */}

              <div className="mb-6">
                <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Main Navigation
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {mainNavigation.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobileMenu}
                      className={`border p-3 text-[10px] font-bold uppercase tracking-[0.08em] ${
                        isActivePath(pathname, item.href)
                          ? "border-black bg-black text-white"
                          : "border-black/10 bg-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* EDITORIAL LINKS */}

              <div className="mb-6 border-t border-black/15 pt-5">
                <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Editorial
                </p>

                {editorialNavigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="flex items-center justify-between border-b border-black/10 py-3 text-[12px] font-semibold"
                  >
                    {item.label}

                    <ArrowUpRight
                      size={14}
                      className="text-black/40"
                    />
                  </Link>
                ))}
              </div>

              {/* ALL CATEGORIES */}

              <div className="border-t border-black/15 pt-5">
                <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Browse Topics
                </p>

                <div className="grid grid-cols-2 gap-x-4">
                  {categories.map((category) => (
                    <Link
                      key={category}
                      href={`/category/${categorySlug(category)}`}
                      onClick={closeMobileMenu}
                      className="border-b border-black/10 py-3 text-[11px] font-medium text-black/70 hover:text-[#D52B2B]"
                    >
                      {category}
                    </Link>
                  ))}
                </div>
              </div>

              {/* NEWSLETTER */}

              <Link
                href="/newsletter"
                onClick={closeMobileMenu}
                className="mt-6 flex min-h-[44px] items-center justify-between bg-[#D52B2B] px-4 text-[9px] font-bold uppercase tracking-[0.14em] text-white"
              >
                Subscribe to Newsletter
                <ArrowUpRight size={15} />
              </Link>

              <p className="mt-5 text-[9px] uppercase tracking-[0.15em] text-black/35">
                © {new Date().getFullYear()} The Next Angle
              </p>
            </div>
          </div>

          {/* BACKDROP */}

          <button
            type="button"
            aria-label="Close navigation"
            onClick={closeMobileMenu}
            className="absolute inset-0 -z-10 cursor-default"
          />
        </div>
      )}
    </>
  );
}
