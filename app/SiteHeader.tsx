"use client";

import Image from "next/image";
import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ChevronRight,
  Menu,
  Search,
  X,
} from "lucide-react";

/* =========================================================
   CATEGORIES
========================================================= */

const categories = [
  "AI & Technology",
  "Business & Economy",
  "Career",
  "Geopolitics",
  "Culture",
  "History",
  "Ideas",
];

/* =========================================================
   SECONDARY LINKS
========================================================= */

const secondaryLinks = [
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
   HEADER
========================================================= */

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [searchQuery, setSearchQuery] =
    useState("");

  const searchInputRef =
    useRef<HTMLInputElement>(null);

  /* =======================================================
     BODY SCROLL LOCK

     Only runs when mobile menu changes.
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

     Close mobile menu and search when navigating.
  ======================================================= */

  useEffect(() => {
    setMobileMenuOpen(false);

    if (!pathname.startsWith("/search")) {
      setSearchOpen(false);
      setSearchQuery("");
    }
  }, [pathname]);

  /* =======================================================
     SEARCH FOCUS + ESCAPE

     One effect instead of multiple listeners/effects.
  ======================================================= */

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key === "Escape" &&
        searchOpen
      ) {
        setSearchOpen(false);
        setSearchQuery("");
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
  }, [searchOpen]);

  /* =======================================================
     MOBILE MENU
  ======================================================= */

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function toggleMobileMenu() {
    setMobileMenuOpen((current) => {
      const next = !current;

      if (next) {
        setSearchOpen(false);
        setSearchQuery("");
      }

      return next;
    });
  }

  /* =======================================================
     SEARCH
  ======================================================= */

  function openSearch() {
    setMobileMenuOpen(false);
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

  return (
    <>
      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="relative z-40 w-full bg-[#F7F5F0] text-[#0A0A0A]">

        {/* ===================================================
            TOP UTILITY BAR
        =================================================== */}

        <div className="hidden border-b border-white/10 bg-[#0A0A0A] text-white sm:block">
          <div className="mx-auto flex min-h-[28px] w-full max-w-[1440px] items-center justify-between gap-4 px-5 text-[9px] font-semibold uppercase tracking-[0.15em] lg:px-8 xl:px-10">
            <span className="truncate">
              Independent ideas. Different perspectives.
            </span>

            <span className="shrink-0 text-white/65">
              The Next Angle
            </span>
          </div>
        </div>

        {/* ===================================================
            MAIN HEADER
        =================================================== */}

        <div className="border-b border-black/15 bg-white">

          <div className="mx-auto flex min-h-[76px] w-full max-w-[1440px] items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8 xl:px-10">

            {/* =================================================
                LOGO
            ================================================= */}

            <Link
              href="/"
              aria-label="The Next Angle Home"
              onClick={closeMobileMenu}
              className="shrink-0"
            >
              <Image
                src="/logo/logo.svg"
                alt="The Next Angle"
                width={130}
                height={42}
                priority
                className="h-auto w-[105px] sm:w-[120px] lg:w-[132px]"
              />
            </Link>

            {/* =================================================
                DESKTOP CATEGORIES
            ================================================= */}

            <nav
              aria-label="Primary navigation"
              className="hidden min-w-0 flex-1 items-center justify-center gap-5 xl:flex"
            >
              {categories.map((category) => {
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
                    className={`relative whitespace-nowrap py-2 text-[14px] font-semibold tracking-[-0.02em] transition-colors duration-200 ${
                      active
                        ? "text-[#F22B2B]"
                        : "text-black/75 hover:text-[#F22B2B]"
                    }`}
                  >
                    {category}

                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 h-[2px] bg-[#F22B2B] transition-all duration-300 ${
                        active
                          ? "w-full"
                          : "w-0"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* =================================================
                RIGHT CONTROLS
            ================================================= */}

            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">

              {/* =================================================
                  SEARCH
              ================================================= */}

              <form
                onSubmit={
                  handleSearchSubmit
                }
                role="search"
                className={`flex h-9 items-center overflow-hidden border bg-white transition-[width,border-color] duration-200 sm:h-10 ${
                  searchOpen
                    ? "w-[185px] border-[#F22B2B] sm:w-[260px] lg:w-[300px]"
                    : "w-9 border-black/20 sm:w-10"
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
                  className="flex h-full w-9 shrink-0 items-center justify-center text-black transition-colors duration-150 hover:text-[#F22B2B] sm:w-10"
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
                    searchOpen ? 0 : -1
                  }
                  aria-label="Search stories"
                  className={`h-full min-w-0 flex-1 bg-transparent pr-2 text-[11px] font-medium text-black outline-none placeholder:text-black/35 sm:pr-3 sm:text-[12px] ${
                    searchOpen
                      ? "opacity-100"
                      : "pointer-events-none opacity-0"
                  }`}
                />

                {searchOpen && (
                  <button
                    type="button"
                    aria-label="Close search"
                    onClick={closeSearch}
                    className="flex h-full w-8 shrink-0 items-center justify-center text-black/45 transition-colors duration-150 hover:text-[#F22B2B]"
                  >
                    <X
                      size={15}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </form>

              {/* =================================================
                  SUBSCRIBE
              ================================================= */}

              <Link
                href="/newsletter"
                className="hidden items-center justify-center bg-[#F22B2B] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.08em] text-white transition-colors duration-150 hover:bg-black sm:inline-flex lg:px-5"
              >
                Subscribe
              </Link>

              {/* =================================================
                  MOBILE MENU BUTTON
              ================================================= */}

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
                aria-controls="mobile-navigation"
                onClick={
                  toggleMobileMenu
                }
                className={`flex h-9 w-9 items-center justify-center border transition-colors duration-150 sm:h-10 sm:w-10 xl:hidden ${
                  mobileMenuOpen
                    ? "border-black bg-black text-white"
                    : "border-black/20 bg-white text-black hover:border-black hover:bg-black hover:text-white"
                }`}
              >
                {mobileMenuOpen ? (
                  <X
                    size={19}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                ) : (
                  <Menu
                    size={19}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                )}
              </button>

            </div>
          </div>

          {/* ===================================================
              MOBILE CATEGORY SCROLLER
          =================================================== */}

          <div className="border-t border-black/10 xl:hidden">
            <nav
              aria-label="Mobile categories"
              className="mx-auto flex w-full max-w-[1440px] gap-5 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((category) => {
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
                    className={`shrink-0 whitespace-nowrap text-[12px] font-semibold tracking-[-0.01em] transition-colors duration-150 ${
                      active
                        ? "text-[#F22B2B]"
                        : "text-black/70 hover:text-[#F22B2B]"
                    }`}
                  >
                    {category}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* =====================================================
            SECONDARY NAVIGATION
        ====================================================== */}

        <div className="hidden border-b border-black/10 bg-white/70 md:block">
          <div className="mx-auto flex min-h-[42px] w-full max-w-[1440px] items-center justify-between gap-5 px-5 lg:px-8 xl:px-10">

            <nav
              aria-label="Secondary navigation"
              className="flex items-center gap-6"
            >
              {secondaryLinks.map(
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
                      className={`relative py-3 text-[10px] font-bold uppercase tracking-[0.13em] transition-colors duration-150 ${
                        active
                          ? "text-[#F22B2B]"
                          : "text-black/65 hover:text-[#F22B2B]"
                      }`}
                    >
                      {item.label}

                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 h-[2px] bg-[#F22B2B] transition-all duration-200 ${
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
              className={`flex items-center gap-1 py-3 text-[10px] font-bold uppercase tracking-[0.13em] transition-colors duration-150 ${
                isActivePath(
                  pathname,
                  "/about",
                )
                  ? "text-[#F22B2B]"
                  : "text-black/65 hover:text-[#F22B2B]"
              }`}
            >
              About Us

              <ChevronRight
                size={13}
                aria-hidden="true"
              />
            </Link>

          </div>
        </div>

        {/* =====================================================
            TRENDING BAR
        ====================================================== */}

        <div className="overflow-hidden border-b border-black/10 bg-[#0A0A0A] text-white">
          <div className="mx-auto flex min-h-[34px] w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8 xl:px-10">

            <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F22B2B]">
              Trending
            </span>

            <span
              aria-hidden="true"
              className="h-3 w-px shrink-0 bg-white/30"
            />

            <Link
              href="/trending"
              className="truncate text-[11px] font-medium text-white/75 transition-colors duration-150 hover:text-white"
            >
              Stories, ideas and perspectives shaping the
              conversation
            </Link>

          </div>
        </div>

      </header>

      {/* =======================================================
          MOBILE FULL SCREEN MENU

          Important:
          Logo priority removed because this section is
          hidden until user opens the menu.
      ======================================================= */}

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#F7F5F0] xl:hidden"
        >
          <div className="min-h-full">

            {/* =================================================
                MOBILE MENU HEADER
            ================================================= */}

            <div className="flex min-h-[76px] items-center justify-between border-b border-black/15 bg-white px-4 sm:px-6">

              <Link
                href="/"
                aria-label="The Next Angle Home"
                onClick={
                  closeMobileMenu
                }
              >
                <Image
                  src="/logo/logo.svg"
                  alt="The Next Angle"
                  width={130}
                  height={42}
                  className="h-auto w-[112px] sm:w-[125px]"
                />
              </Link>

              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={
                  closeMobileMenu
                }
                className="flex h-10 w-10 items-center justify-center border border-black/20 bg-white transition-colors duration-150 hover:border-black hover:bg-black hover:text-white"
              >
                <X
                  size={20}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>

            </div>

            {/* =================================================
                MOBILE MENU CONTENT
            ================================================= */}

            <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8">

              <div className="mb-6">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Explore
                </p>

                <h2 className="text-3xl font-bold leading-none tracking-[-0.05em] sm:text-4xl">
                  The Next Angle
                </h2>
              </div>

              {/* =================================================
                  CATEGORIES
              ================================================= */}

              <nav
                aria-label="Mobile menu categories"
                className="grid grid-cols-1 gap-0 sm:grid-cols-2 sm:gap-x-8"
              >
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
                        className={`flex items-center justify-between border-b border-black/15 py-4 text-[18px] font-semibold tracking-[-0.025em] transition-colors duration-150 ${
                          active
                            ? "text-[#F22B2B]"
                            : "hover:text-[#F22B2B]"
                        }`}
                      >
                        {category}

                        <ChevronRight
                          size={18}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  },
                )}
              </nav>

              {/* =================================================
                  QUICK LINKS
              ================================================= */}

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">

                <Link
                  href="/latest"
                  onClick={
                    closeMobileMenu
                  }
                  className="flex items-center justify-between border border-black/20 bg-white px-5 py-4 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors duration-150 hover:border-black hover:bg-black hover:text-white"
                >
                  Latest Stories
                  <ArrowIcon />
                </Link>

                <Link
                  href="/newsletter"
                  onClick={
                    closeMobileMenu
                  }
                  className="flex items-center justify-between bg-[#F22B2B] px-5 py-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors duration-150 hover:bg-black"
                >
                  Subscribe
                  <ArrowIcon />
                </Link>

              </div>

              {/* =================================================
                  SECONDARY LINKS
              ================================================= */}

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-4 border-t border-black/15 pt-6">

                {secondaryLinks.map(
                  (item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={
                        closeMobileMenu
                      }
                      className={`text-[11px] font-bold uppercase tracking-[0.12em] transition-colors duration-150 ${
                        isActivePath(
                          pathname,
                          item.href,
                        )
                          ? "text-[#F22B2B]"
                          : "text-black/65 hover:text-[#F22B2B]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ),
                )}

                <Link
                  href="/about"
                  onClick={
                    closeMobileMenu
                  }
                  className={`text-[11px] font-bold uppercase tracking-[0.12em] transition-colors duration-150 ${
                    isActivePath(
                      pathname,
                      "/about",
                    )
                      ? "text-[#F22B2B]"
                      : "text-black/65 hover:text-[#F22B2B]"
                  }`}
                >
                  About Us
                </Link>

              </div>

              {/* =================================================
                  FOOTER NOTE
              ================================================= */}

              <div className="mt-12 border-t border-black/15 pt-5">
                <p className="max-w-sm text-sm leading-6 text-black/55">
                  Independent ideas, thoughtful journalism and
                  stories from a different angle.
                </p>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* =========================================================
   SIMPLE ARROW

   No extra icon package required.
========================================================= */

function ArrowIcon() {
  return (
    <span
      aria-hidden="true"
      className="text-base leading-none"
    >
      ↗
    </span>
  );
}