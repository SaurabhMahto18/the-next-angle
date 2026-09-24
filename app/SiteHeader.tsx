"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Menu,
  Search,
  X,
} from "lucide-react";

/* =========================================================
   ALL MAIN CATEGORIES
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

/* =========================================================
   DESKTOP IMPORTANT CATEGORIES
========================================================= */

const desktopCategories = [
  "AI & Technology",
  "Business & Economy",
  "Career & Jobs",
  "Culture",
  "Food",
  "Health & Wellness",
  "News & Trends",
  "Geopolitics",
];

/* =========================================================
   TABLET IMPORTANT CATEGORIES
========================================================= */

const tabletCategories = [
  "AI & Technology",
  "Business & Economy",
  "Career & Jobs",
  "Culture",
  "Food",
  "News & Trends",
];

/* =========================================================
   SMALL TABLET CATEGORIES
========================================================= */

const smallTabletCategories = [
  "AI & Technology",
  "Business & Economy",
  "Career & Jobs",
  "Culture",
];

/* =========================================================
   EDITORIAL LINKS
========================================================= */

const editorialLinks = [
  {
    label: "Latest",
    href: "/latest",
  },
  {
    label: "Trending",
    href: "/trending",
  },
  {
    label: "The Daily Angle",
    href: "/daily-angle",
  },
  {
    label: "Photo Stories",
    href: "/photo-stories",
  },
  {
    label: "Visual Stories",
    href: "/visual-stories",
  },
];

/* =========================================================
   HELPERS
========================================================= */

function categorySlug(category: string) {
  return category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .trim();
}

function isActivePath(
  pathname: string,
  href: string,
) {
  if (href === "/") {
    return pathname === "/";
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(date: Date) {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    },
  ).format(date);
}

/* =========================================================
   TIME FORMAT
========================================================= */

function formatTime(date: Date) {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    },
  ).format(date);
}

/* =========================================================
   HEADER
========================================================= */

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  /* =======================================================
     LIVE CLOCK
  ======================================================= */

  const [currentTime, setCurrentTime] =
    useState<Date | null>(null);

  /* =======================================================
     STICKY STATE
  ======================================================= */

  const [isScrolled, setIsScrolled] =
    useState(false);

  /* =======================================================
     MOBILE MENU
  ======================================================= */

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  /* =======================================================
     SEARCH
  ======================================================= */

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [searchQuery, setSearchQuery] =
    useState("");

  const searchInputRef =
    useRef<HTMLInputElement>(null);

  /* =======================================================
     VIEW ALL CATEGORIES
  ======================================================= */

  const [allCategoriesOpen, setAllCategoriesOpen] =
    useState(false);

  /* =======================================================
     LIVE CLOCK
  ======================================================= */

  useEffect(() => {
    setCurrentTime(new Date());

    const interval =
      window.setInterval(() => {
        setCurrentTime(new Date());
      }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  /* =======================================================
     SCROLL / STICKY HEADER
  ======================================================= */

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 20);
    }

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      {
        passive: true,
      },
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll,
      );
    };
  }, []);

  /* =======================================================
     BODY SCROLL LOCK
  ======================================================= */

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  /* =======================================================
     ROUTE CHANGE
  ======================================================= */

  useEffect(() => {
    setMobileMenuOpen(false);
    setAllCategoriesOpen(false);

    if (!pathname.startsWith("/search")) {
      setSearchOpen(false);
      setSearchQuery("");
    }
  }, [pathname]);

  /* =======================================================
     SEARCH FOCUS
  ======================================================= */

  useEffect(() => {
    if (searchOpen) {
      const timer =
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 100);

      return () => {
        window.clearTimeout(timer);
      };
    }
  }, [searchOpen]);

  /* =======================================================
     ESCAPE KEY
  ======================================================= */

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key !== "Escape") {
        return;
      }

      setAllCategoriesOpen(false);

      if (searchOpen) {
        setSearchOpen(false);
        setSearchQuery("");
      }

      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [
    searchOpen,
    mobileMenuOpen,
  ]);

  /* =======================================================
     MOBILE MENU
  ======================================================= */

  function toggleMobileMenu() {
    setMobileMenuOpen((current) => {
      const next = !current;

      if (next) {
        setSearchOpen(false);
        setSearchQuery("");
        setAllCategoriesOpen(false);
      }

      return next;
    });
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  /* =======================================================
     SEARCH
  ======================================================= */

  function openSearch() {
    setMobileMenuOpen(false);
    setAllCategoriesOpen(false);
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    setSearchQuery("");
  }

  function handleSearchSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const cleanQuery =
      searchQuery.trim();

    if (!cleanQuery) {
      searchInputRef.current?.focus();
      return;
    }

    router.push(
      `/search?q=${encodeURIComponent(
        cleanQuery,
      )}`,
    );

    setSearchOpen(false);
    setSearchQuery("");
  }

  /* =======================================================
     VIEW ALL CATEGORIES
  ======================================================= */

  function toggleAllCategories() {
    setAllCategoriesOpen((current) => !current);
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }

  function closeAllCategories() {
    setAllCategoriesOpen(false);
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      {/* =====================================================
          COMPLETE STICKY HEADER WRAPPER
      ====================================================== */}

      <div
        className={`sticky top-0 z-[100] w-full bg-white/95 backdrop-blur-[8px] transition-[box-shadow,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled
            ? "shadow-[0_4px_18px_rgba(0,0,0,0.12)]"
            : "shadow-none"
        }`}
      >
        {/* ===================================================
            TOP LIVE DATE / TIME BAR
        ==================================================== */}

        <div
          className={`w-full bg-[#0A0A0A] text-white transition-[min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? "min-h-[30px]"
              : "min-h-[34px]"
          }`}
        >
          <div
            className={`mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-3 transition-[min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-4 sm:px-6 lg:px-8 xl:px-10 ${
              isScrolled
                ? "min-h-[30px]"
                : "min-h-[34px]"
            }`}
          >
            {/* DATE */}

            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.18em] text-white/35 sm:inline">
                Today
              </span>

              <span className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-[0.06em] text-white/75 sm:text-[11px] sm:tracking-[0.08em]">
                {currentTime
                  ? formatDate(currentTime)
                  : "—"}
              </span>
            </div>

            {/* LIVE TIME */}

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping bg-[#F22B2B] opacity-60" />

                <span className="relative inline-flex h-1.5 w-1.5 bg-[#F22B2B]" />
              </span>

              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#F22B2B]">
                Live
              </span>

              <span className="text-[10px] font-medium tabular-nums text-white/70 sm:text-[11px]">
                {currentTime
                  ? formatTime(currentTime)
                  : "—"}
              </span>

              <span className="text-[9px] font-medium text-white/35 sm:text-[10px]">
                IST
              </span>
            </div>
          </div>
        </div>

        {/* ===================================================
            MAIN HEADER
        ==================================================== */}

        <header className="w-full bg-[#F7F5F0] text-[#0A0A0A]">
          <div className="border-b border-black/15 bg-white">
            <div
              className={`mx-auto grid w-full max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 transition-[min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 lg:px-8 xl:px-10 ${
                isScrolled
                  ? "min-h-[58px]"
                  : "min-h-[78px]"
              }`}
            >
              {/* =============================================
                  LOGO
              ============================================== */}

              <div className="flex shrink-0 items-center">
                <Link
                  href="/"
                  aria-label="The Next Angle homepage"
                  onClick={() => {
                    closeMobileMenu();
                    closeAllCategories();
                  }}
                  className="group block"
                >
                  <Image
                    src="/logo/logo.svg"
                    alt="The Next Angle"
                    width={150}
                    height={48}
                    priority
                    className={`h-auto object-contain transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isScrolled
                        ? "w-[105px] sm:w-[115px]"
                        : "w-[115px] sm:w-[125px] lg:w-[135px]"
                    }`}
                  />
                </Link>
              </div>

              {/* =============================================
                  CENTER CATEGORIES
              ============================================== */}

              <nav
                aria-label="Main categories"
                className="hidden min-w-0 items-center justify-center md:flex"
              >
                <div className="flex min-w-0 max-w-full items-center justify-center">
                  {/* -----------------------------------------
                      SMALL TABLET
                  ------------------------------------------ */}

                  <div className="flex min-w-0 items-center justify-center lg:hidden">
                    <div className="flex min-w-0 items-center justify-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {smallTabletCategories.map(
                        (category) => {
                          const href =
                            `/category/${categorySlug(
                              category,
                            )}`;

                          const active =
                            isActivePath(
                              pathname,
                              href,
                            );

                          return (
                            <CategoryLink
                              key={category}
                              category={category}
                              href={href}
                              active={active}
                              compact
                            />
                          );
                        },
                      )}
                    </div>
                  </div>

                  {/* -----------------------------------------
                      TABLET
                  ------------------------------------------ */}

                  <div className="hidden min-w-0 items-center justify-center lg:flex xl:hidden">
                    <div className="flex min-w-0 items-center justify-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {tabletCategories.map(
                        (category) => {
                          const href =
                            `/category/${categorySlug(
                              category,
                            )}`;

                          const active =
                            isActivePath(
                              pathname,
                              href,
                            );

                          return (
                            <CategoryLink
                              key={category}
                              category={category}
                              href={href}
                              active={active}
                              compact
                            />
                          );
                        },
                      )}
                    </div>
                  </div>

                  {/* -----------------------------------------
                      DESKTOP
                  ------------------------------------------ */}

                  <div className="hidden min-w-0 items-center justify-center xl:flex">
                    <div className="flex min-w-0 items-center justify-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden 2xl:gap-5">
                      {desktopCategories.map(
                        (category) => {
                          const href =
                            `/category/${categorySlug(
                              category,
                            )}`;

                          const active =
                            isActivePath(
                              pathname,
                              href,
                            );

                          return (
                            <CategoryLink
                              key={category}
                              category={category}
                              href={href}
                              active={active}
                              compact={isScrolled}
                            />
                          );
                        },
                      )}
                    </div>
                  </div>

                  {/* -----------------------------------------
                      VIEW ALL CATEGORIES
                  ------------------------------------------ */}

                  <div className="ml-3 hidden shrink-0 border-l border-black/15 pl-3 md:flex lg:ml-4 lg:pl-4">
                    <button
                      type="button"
                      onClick={
                        toggleAllCategories
                      }
                      aria-expanded={
                        allCategoriesOpen
                      }
                      aria-controls="all-categories-panel"
                      className={`group flex items-center gap-1.5 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.1em] transition-colors duration-300 ${
                        allCategoriesOpen
                          ? "text-[#F22B2B]"
                          : "text-black/65 hover:text-[#F22B2B]"
                      }`}
                    >
                      <span>
                        View All
                      </span>

                      <ChevronRight
                        size={13}
                        strokeWidth={2}
                        className={`transition-transform duration-300 ease-out ${
                          allCategoriesOpen
                            ? "rotate-90"
                            : "group-hover:translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </nav>

              {/* =============================================
                  RIGHT CONTROLS
              ============================================== */}

              <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
                {/* SEARCH */}

                <form
                  onSubmit={
                    handleSearchSubmit
                  }
                  role="search"
                  className={`flex items-center overflow-hidden border bg-white transition-[width,height,border-color,box-shadow] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    searchOpen
                      ? "w-[165px] border-[#F22B2B] shadow-[0_3px_12px_rgba(242,43,43,0.08)] sm:w-[215px] lg:w-[240px]"
                      : "w-9 border-black/20 shadow-none sm:w-10"
                  } ${
                    isScrolled
                      ? "h-9"
                      : "h-10"
                  }`}
                >
                  <button
                    type={
                      searchOpen
                        ? "submit"
                        : "button"
                    }
                    aria-label={
                      searchOpen
                        ? "Search stories"
                        : "Open search"
                    }
                    aria-expanded={
                      searchOpen
                    }
                    onClick={() => {
                      if (!searchOpen) {
                        openSearch();
                      }
                    }}
                    className="flex h-full w-9 shrink-0 items-center justify-center text-black transition-colors duration-200 hover:text-[#F22B2B] sm:w-10"
                  >
                    <Search
                      size={17}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>

                  <input
                    ref={searchInputRef}
                    type="search"
                    name="q"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(
                        event.target.value,
                      )
                    }
                    placeholder="Search stories..."
                    autoComplete="off"
                    tabIndex={
                      searchOpen
                        ? 0
                        : -1
                    }
                    aria-label="Search stories"
                    className={`h-full min-w-0 flex-1 bg-transparent pr-1 text-[11px] font-medium text-black outline-none placeholder:text-black/35 transition-opacity duration-200 sm:text-[12px] ${
                      searchOpen
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  />

                  {searchOpen && (
                    <button
                      type="button"
                      aria-label="Close search"
                      onClick={
                        closeSearch
                      }
                      className="flex h-full w-7 shrink-0 items-center justify-center text-black/35 transition-colors duration-200 hover:text-[#F22B2B]"
                    >
                      <X
                        size={14}
                        strokeWidth={2}
                      />
                    </button>
                  )}
                </form>

                {/* SUBSCRIBE */}

                <Link
                  href="/newsletter"
                  className={`hidden items-center justify-center bg-[#F22B2B] px-4 text-[10px] font-bold uppercase tracking-[0.1em] text-white transition-[height,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-black lg:inline-flex ${
                    isScrolled
                      ? "h-9"
                      : "h-10"
                  }`}
                >
                  Subscribe
                </Link>

                {/* MOBILE MENU */}

                <button
                  type="button"
                  aria-label={
                    mobileMenuOpen
                      ? "Close navigation menu"
                      : "Open navigation menu"
                  }
                  aria-expanded={
                    mobileMenuOpen
                  }
                  onClick={
                    toggleMobileMenu
                  }
                  className={`flex h-9 w-9 items-center justify-center border transition-[background-color,border-color,color,transform] duration-300 sm:h-10 sm:w-10 lg:hidden ${
                    mobileMenuOpen
                      ? "border-black bg-black text-white"
                      : "border-black/20 bg-white text-black hover:border-black hover:bg-black hover:text-white"
                  }`}
                >
                  {mobileMenuOpen ? (
                    <X
                      size={19}
                      strokeWidth={2}
                    />
                  ) : (
                    <Menu
                      size={19}
                      strokeWidth={2}
                    />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* =================================================
              ALL CATEGORIES DESKTOP PANEL
          ================================================== */}

          {allCategoriesOpen && (
            <div
              id="all-categories-panel"
              className="border-b border-black/15 bg-[#F7F5F0] shadow-[0_18px_45px_rgba(0,0,0,0.10)]"
            >
              <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 xl:px-10">
                <div className="mx-auto max-w-[1250px]">
                  {/* PANEL HEADER */}

                  <div className="mb-6 flex items-end justify-between gap-5 border-b border-black/15 pb-4">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                        Explore The Next Angle
                      </p>

                      <h2 className="mt-1 text-xl font-bold tracking-[-0.03em] text-black sm:text-2xl">
                        All Categories
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={
                        closeAllCategories
                      }
                      aria-label="Close all categories"
                      className="flex h-8 w-8 shrink-0 items-center justify-center border border-black/15 text-black transition-[background-color,color] duration-300 hover:bg-black hover:text-white"
                    >
                      <X
                        size={15}
                        strokeWidth={2}
                      />
                    </button>
                  </div>

                  {/* CATEGORY GRID */}

                  <div className="grid grid-cols-2 gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
                    {categories.map(
                      (
                        category,
                        index,
                      ) => {
                        const href =
                          `/category/${categorySlug(
                            category,
                          )}`;

                        const active =
                          isActivePath(
                            pathname,
                            href,
                          );

                        return (
                          <Link
                            key={category}
                            href={href}
                            onClick={
                              closeAllCategories
                            }
                            className={`group flex min-h-[48px] items-center gap-3 border-b border-black/10 px-2 py-3 transition-[background-color,color] duration-300 ${
                              active
                                ? "bg-black text-white"
                                : "hover:bg-black"
                            }`}
                          >
                            <span
                              className={`w-5 shrink-0 text-[8px] font-bold tracking-[0.1em] transition-colors duration-300 ${
                                active
                                  ? "text-[#F22B2B]"
                                  : "text-black/25 group-hover:text-[#F22B2B]"
                              }`}
                            >
                              {String(
                                index + 1,
                              ).padStart(
                                2,
                                "0",
                              )}
                            </span>

                            <span
                              className={`min-w-0 truncate text-[12px] font-semibold transition-colors duration-300 sm:text-[13px] ${
                                active
                                  ? "text-white"
                                  : "text-black/70 group-hover:text-white"
                              }`}
                            >
                              {category}
                            </span>

                            <ChevronRight
                              size={13}
                              strokeWidth={1.8}
                              className={`ml-auto shrink-0 transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-[#F22B2B] ${
                                active
                                  ? "text-[#F22B2B]"
                                  : "text-black/20"
                              }`}
                            />
                          </Link>
                        );
                      },
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* ===================================================
            EDITORIAL BLACK NAV
        ==================================================== */}

        <div className="border-b border-white/10 bg-[#0A0A0A] text-white">
          <div
            className={`mx-auto flex w-full max-w-[1440px] items-center justify-between gap-5 px-4 transition-[min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 lg:px-8 xl:px-10 ${
              isScrolled
                ? "min-h-[38px]"
                : "min-h-[42px]"
            }`}
          >
            <nav
              aria-label="Editorial navigation"
              className="flex min-w-0 items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {editorialLinks.map(
                (item) => {
                  const active =
                    isActivePath(
                      pathname,
                      item.href,
                    );

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`relative shrink-0 py-3 text-[9px] font-bold uppercase tracking-[0.14em] transition-colors duration-300 ${
                        active
                          ? "text-[#F22B2B]"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      {item.label}

                      <span
                        className={`absolute bottom-0 left-0 h-[2px] bg-[#F22B2B] transition-[width] duration-300 ease-out ${
                          active
                            ? "w-full"
                            : "w-0"
                        }`}
                      />
                    </Link>
                  );
                },
              )}
            </nav>

            <Link
              href="/about"
              className={`hidden shrink-0 items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] transition-colors duration-300 sm:flex ${
                isActivePath(
                  pathname,
                  "/about",
                )
                  ? "text-[#F22B2B]"
                  : "text-white/50 hover:text-white"
              }`}
            >
              About Us

              <ChevronRight
                size={12}
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>
      </div>

      {/* =====================================================
          MOBILE FULL SCREEN MENU
      ====================================================== */}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[110] overflow-y-auto bg-[#F7F5F0] lg:hidden"
          id="mobile-navigation"
        >
          <div className="min-h-full">
            {/* MOBILE MENU HEADER */}

            <div className="sticky top-0 z-10 flex min-h-[70px] items-center justify-between border-b border-black/15 bg-white px-4 sm:px-6">
              <Link
                href="/"
                onClick={
                  closeMobileMenu
                }
              >
                <Image
                  src="/logo/logo.svg"
                  alt="The Next Angle"
                  width={140}
                  height={45}
                  className="h-auto w-[110px] sm:w-[125px]"
                />
              </Link>

              <button
                type="button"
                onClick={
                  closeMobileMenu
                }
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center border border-black/20 transition-[background-color,border-color,color] duration-300 hover:border-black hover:bg-black hover:text-white"
              >
                <X
                  size={20}
                  strokeWidth={2}
                />
              </button>
            </div>

            <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8">
              {/* =============================================
                  LIVE DATE / TIME
              ============================================== */}

              <div className="mb-8 flex items-center justify-between border-b border-black/15 pb-4">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/35">
                    Today
                  </p>

                  <p className="mt-1 truncate text-[12px] font-semibold uppercase tracking-[0.06em]">
                    {currentTime
                      ? formatDate(currentTime)
                      : "—"}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#F22B2B]">
                      Live
                    </span>
                  </div>

                  <p className="mt-1 text-[12px] font-semibold tabular-nums">
                    {currentTime
                      ? formatTime(currentTime)
                      : "—"}{" "}
                    <span className="text-[9px] text-black/35">
                      IST
                    </span>
                  </p>
                </div>
              </div>

              {/* =============================================
                  EDITORIAL LINKS
              ============================================== */}

              <section>
                <div className="mb-4">
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                    Editorial
                  </p>

                  <h2 className="mt-1 text-2xl font-bold tracking-[-0.04em]">
                    Explore The Next Angle
                  </h2>
                </div>

                <nav className="border-t border-black/15">
                  {editorialLinks.map(
                    (item) => {
                      const active =
                        isActivePath(
                          pathname,
                          item.href,
                        );

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={
                            closeMobileMenu
                          }
                          className={`group flex items-center justify-between border-b border-black/15 py-4 text-[15px] font-semibold transition-colors duration-300 ${
                            active
                              ? "text-[#F22B2B]"
                              : "text-black hover:text-[#F22B2B]"
                          }`}
                        >
                          {item.label}

                          <ChevronRight
                            size={18}
                            strokeWidth={1.8}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          />
                        </Link>
                      );
                    },
                  )}
                </nav>
              </section>

              {/* =============================================
                  ALL CATEGORIES
              ============================================== */}

              <section className="mt-9">
                <div className="mb-4 flex items-end justify-between border-b border-black/15 pb-3">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                      Sections
                    </p>

                    <h2 className="mt-1 text-xl font-bold tracking-[-0.03em]">
                      All Categories
                    </h2>
                  </div>

                  <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-black/35">
                    {categories.length} Sections
                  </span>
                </div>

                <nav className="grid grid-cols-1 sm:grid-cols-2">
                  {categories.map(
                    (category) => {
                      const href =
                        `/category/${categorySlug(
                          category,
                        )}`;

                      const active =
                        isActivePath(
                          pathname,
                          href,
                        );

                      return (
                        <Link
                          key={category}
                          href={href}
                          onClick={
                            closeMobileMenu
                          }
                          className={`group flex min-h-[50px] items-center justify-between border-b border-black/10 px-1 py-3 text-[14px] font-semibold transition-colors duration-300 ${
                            active
                              ? "text-[#F22B2B]"
                              : "text-black/70 hover:text-[#F22B2B]"
                          }`}
                        >
                          <span>
                            {category}
                          </span>

                          <ChevronRight
                            size={16}
                            strokeWidth={1.7}
                            className="opacity-35 transition-[transform,opacity] duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                          />
                        </Link>
                      );
                    },
                  )}
                </nav>
              </section>

              {/* =============================================
                  MOBILE SEARCH + SUBSCRIBE
              ============================================== */}

              <div className="mt-9 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    openSearch();
                  }}
                  className="flex items-center justify-between border border-black/20 bg-white px-5 py-4 text-[10px] font-bold uppercase tracking-[0.14em] transition-[background-color,border-color,color] duration-300 hover:border-black hover:bg-black hover:text-white"
                >
                  Search Stories

                  <Search
                    size={16}
                    strokeWidth={2}
                  />
                </button>

                <Link
                  href="/newsletter"
                  onClick={
                    closeMobileMenu
                  }
                  className="flex items-center justify-between bg-[#F22B2B] px-5 py-4 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:bg-black"
                >
                  Subscribe

                  <span
                    aria-hidden="true"
                    className="text-base"
                  >
                    ↗
                  </span>
                </Link>
              </div>

              {/* =============================================
                  ABOUT
              ============================================== */}

              <div className="mt-9 border-t border-black/15 pt-6">
                <Link
                  href="/about"
                  onClick={
                    closeMobileMenu
                  }
                  className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-black/55 transition-colors duration-300 hover:text-[#F22B2B]"
                >
                  About The Next Angle

                  <ChevronRight
                    size={14}
                    strokeWidth={1.8}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* =========================================================
   CATEGORY LINK
========================================================= */

function CategoryLink({
  category,
  href,
  active,
  compact = false,
}: {
  category: string;
  href: string;
  active: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative shrink-0 whitespace-nowrap font-semibold tracking-[-0.015em] transition-all duration-300 ease-out ${
        compact
          ? "py-2 text-[13px]"
          : "py-3 text-[14px]"
      } ${
        active
          ? "text-[#F22B2B]"
          : "text-black/70 hover:text-[#F22B2B]"
      }`}
    >
      {category}

      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-0 h-[2px] bg-[#F22B2B] transition-[width] duration-300 ease-out ${
          active
            ? "w-full"
            : "w-0 group-hover:w-full"
        }`}
      />
    </Link>
  );
}