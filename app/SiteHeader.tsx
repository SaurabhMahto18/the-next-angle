
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Menu,
  Newspaper,
  Search,
  UserRound,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

/* TYPES */

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
};

type NavigationItem = {
  label: string;
  href: string;
};

/* STATIC NAVIGATION */

const mainNavigation: NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "India", href: "/category/india" },
  { label: "World", href: "/category/world" },
  { label: "Business", href: "/category/business-economy" },
  { label: "Technology", href: "/category/ai-and-technology" },
  { label: "Geopolitics", href: "/category/geopolitics" },
  { label: "Culture", href: "/category/culture" },
];

const editorialNavigation: NavigationItem[] = [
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

/* HELPERS */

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

/* BRAND LOGO */

function BrandLogo({
  white = false,
  compact = false,
}: {
  white?: boolean;
  compact?: boolean;
}) {
  return (
    <Image
      src={white ? "/logo/logo-white.png" : "/logo/logo.png"}
      alt="The Next Angle"
      width={1278}
      height={148}
      priority
      unoptimized
      className={
        compact
          ? "block h-auto w-full max-w-[274px] object-contain object-left"
          : "block h-auto w-full max-w-[360px] object-contain object-center sm:max-w-[490px]"
      }
    />
  );
}

/* SITE HEADER */

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [sectionsOpen, setSectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [mobileExpandedCategory, setMobileExpandedCategory] = useState<
    string | null
  >(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const supabase = createClient();

  /* LOAD CATEGORIES FROM SUPABASE */

  const loadNavigationCategories = useCallback(async () => {
    setCategoriesLoading(true);

    try {
      const [categoryResult, subcategoryResult] = await Promise.all([
        supabase
          .from("categories")
          .select("id,name,slug")
          .is("parent_id", null)
          .order("name", { ascending: true }),

        supabase
          .from("subcategories")
          .select("id,category_id,name,slug")
          .order("name", { ascending: true }),
      ]);

      if (categoryResult.error) {
        console.error(
          "Navigation categories error:",
          categoryResult.error
        );
      } else {
        setCategories((categoryResult.data ?? []) as Category[]);
      }

      if (subcategoryResult.error) {
        console.error(
          "Navigation subcategories error:",
          subcategoryResult.error
        );
      } else {
        setSubcategories(
          (subcategoryResult.data ?? []) as Subcategory[]
        );
      }
    } catch (error) {
      console.error("Navigation loading error:", error);
    } finally {
      setCategoriesLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadNavigationCategories();
  }, [loadNavigationCategories]);

  /* CURRENT CATEGORY */

  const activeCategory = categories.find(
    (category) =>
      pathname === `/category/${category.slug}` ||
      pathname.startsWith(`/category/${category.slug}/`)
  );

  const activeSubcategories = activeCategory
    ? subcategories.filter(
        (subcategory) =>
          subcategory.category_id === activeCategory.id
      )
    : [];

  /* DATE */

  useEffect(() => {
    setCurrentTime(new Date());

    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    return () => window.clearInterval(timer);
  }, []);

  /* SCROLL STATE */

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 90);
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

  /* CLOSE MENUS ON ROUTE CHANGE */

  useEffect(() => {
    setMobileMenuOpen(false);
    setSectionsOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
    setMobileExpandedCategory(null);
  }, [pathname]);

  /* BODY SCROLL LOCK */

  useEffect(() => {
    const isMobileSearch =
      searchOpen &&
      window.matchMedia("(max-width: 1023px)").matches;

    const lockScroll = mobileMenuOpen || isMobileSearch;

    document.body.style.overflow = lockScroll ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, searchOpen]);

  /* SEARCH FOCUS */

  useEffect(() => {
    if (!searchOpen) return;

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);

    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  /* ESCAPE KEY */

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

  const isEpaperRoute =
    pathname === "/epaper" || pathname.startsWith("/epaper/");

  if (isEpaperRoute) return null;

  /* ACTIONS */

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

  function toggleSections() {
    setSectionsOpen((value) => !value);
    setSearchOpen(false);
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function toggleMobileCategory(categoryId: string) {
    setMobileExpandedCategory((current) =>
      current === categoryId ? null : categoryId
    );
  }

  /* CATEGORY LINK */

  function categoryHref(category: Category) {
    return `/category/${category.slug || categorySlug(category.name)}`;
  }

  function subcategoryHref(subcategory: Subcategory) {
    return `/category/${activeCategory?.slug ?? ""}/${subcategory.slug}`;
  }

  /* RENDER */

  return (
    <>
      {/* =====================================================
          EDITORIAL MASTHEAD
          TOP SECTION PRESERVED
      ===================================================== */}

      <header className="sticky top-0 z-[1000] w-full bg-white text-[#171717] shadow-[0_2px_10px_rgba(0,0,0,0.06)] lg:relative lg:z-[80] lg:shadow-none">
        <div className="mx-auto w-full max-w-[1340px] px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-[76px] grid-cols-[1fr_auto_1fr] items-center gap-3 sm:min-h-[92px]">
            <div className="flex min-w-0 items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={openSearch}
                aria-label="Open search"
                aria-expanded={searchOpen}
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-black/15 transition-colors hover:bg-black hover:text-white lg:hidden"
              >
                <Search size={19} />
              </button>

              <div
                className={`hidden h-[50px] min-w-0 items-center overflow-hidden transition-[width,opacity] duration-300 ease-out lg:flex ${
                  searchOpen
                    ? "w-[min(25vw,292px)] opacity-100"
                    : "w-0 opacity-0"
                }`}
                aria-hidden={!searchOpen}
              >
                {searchOpen && (
                  <form
                    onSubmit={handleSearch}
                    className="flex h-full w-full min-w-[250px] items-center border border-black/15 border-b-2 border-b-[#D52B2B] bg-[#F8F7F4] px-3"
                  >
                    <Search
                      size={16}
                      className="mr-2 shrink-0 text-black/40"
                    />

                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(event) =>
                        setSearchQuery(event.target.value)
                      }
                      placeholder="Search stories..."
                      aria-label="Search The Next Angle"
                      className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-black/35"
                    />

                    <button
                      type="submit"
                      aria-label="Submit search"
                      className="ml-2 shrink-0 text-[#D52B2B] hover:text-black"
                    >
                      <ArrowRight size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={closeSearch}
                      aria-label="Close search"
                      className="ml-2 shrink-0 text-black/40 hover:text-black"
                    >
                      <X size={15} />
                    </button>
                  </form>
                )}
              </div>

              <button
                type="button"
                onClick={openSearch}
                aria-label="Open search"
                className="hidden h-10 w-10 shrink-0 items-center justify-center border border-black/15 transition-colors hover:bg-black hover:text-white lg:flex"
                style={{
                  display: searchOpen ? "none" : undefined,
                }}
              >
                <Search size={19} />
              </button>

              <div className="hidden min-w-0 xl:block">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  Independent Journalism
                </p>

                <p className="mt-1 whitespace-nowrap text-[10px] font-medium text-black/60">
                  {currentTime
                    ? formatDate(currentTime)
                    : "India Edition"}
                </p>
              </div>
            </div>

            <Link
              href="/"
              aria-label="The Next Angle homepage"
              className="flex w-[min(48vw,330px)] items-center justify-center sm:w-[min(42vw,440px)] lg:w-[min(40vw,500px)]"
            >
              <BrandLogo />
            </Link>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-black/15 transition-colors hover:bg-black hover:text-white lg:hidden"
              >
                <Menu size={20} />
              </button>

              <Link
                href="/epaper"
                aria-label="Read the latest E-Paper"
                className="hidden h-10 shrink-0 items-center gap-2 border border-[#D52B2B] px-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#D52B2B] transition-colors hover:bg-[#D52B2B] hover:text-white sm:flex"
              >
                <Newspaper size={15} />
                E-Paper
              </Link>

              <Link
                href="/newsletter"
                className="hidden h-10 items-center gap-2 bg-[#D52B2B] px-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors hover:bg-black md:flex"
              >
                Newsletter <ArrowUpRight size={13} />
              </Link>

              <Link
                href="/profile"
                aria-label="Profile"
                title="Profile"
                className="hidden h-10 w-10 items-center justify-center border border-black/20 text-black transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white md:flex"
              >
                <UserRound size={18} strokeWidth={1.8} />
              </Link>
            </div>
          </div>
        </div>

        {/* MASTHEAD SEARCH OVERLAY */}

        {searchOpen && (
          <div className="fixed inset-0 z-[2200] flex items-start justify-center bg-black/55 px-3 pt-[12vh] backdrop-blur-[2px] lg:hidden">
            <button
              type="button"
              aria-label="Close search"
              onClick={closeSearch}
              className="absolute inset-0 h-full w-full cursor-default"
            />

            <div className="relative z-[1] w-full max-w-[560px] border-t-4 border-[#D52B2B] bg-white p-4 shadow-[0_24px_70px_rgba(0,0,0,0.3)] sm:p-6">
              <form
                onSubmit={handleSearch}
                className="flex min-h-[50px] items-center border-b-2 border-[#D52B2B] bg-[#F8F7F4] px-3 sm:px-4"
              >
                <Search
                  size={18}
                  className="mr-3 shrink-0 text-black/45"
                />

                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder="Search stories, topics and ideas..."
                  aria-label="Search The Next Angle"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-black/35 sm:text-base"
                />

                <button
                  type="submit"
                  className="ml-2 flex h-9 items-center gap-2 bg-[#D52B2B] px-4 text-[10px] font-extrabold uppercase tracking-wider text-white hover:bg-black"
                >
                  Search <ArrowRight size={14} />
                </button>

                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="ml-2 flex h-9 w-9 items-center justify-center text-black/50 hover:bg-black/5 hover:text-black"
                >
                  <X size={17} />
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================
          PRIMARY NAVIGATION
      ===================================================== */}

      <nav
        aria-label="Main navigation"
        className="relative z-[999] w-full border-b border-black/10 bg-white lg:sticky lg:top-0"
      >
        <div className="mx-auto w-full max-w-[1340px] px-0 sm:px-4 lg:px-8">
          <div className="relative bg-[#080808] text-white">
            <div className="flex h-[48px] items-stretch sm:h-[52px]">
              {/* SCROLL LOGO */}

              <Link
                href="/"
                aria-label="The Next Angle homepage"
                tabIndex={isScrolled ? 0 : -1}
                className={`flex shrink-0 items-center overflow-hidden border-r border-white/10 transition-all duration-500 ${
                  isScrolled
                    ? "w-[145px] px-3 opacity-100 sm:w-[220px] sm:px-5"
                    : "w-0 px-0 opacity-0"
                }`}
              >
                <span className="block w-[125px] shrink-0 sm:w-[190px]">
                  <BrandLogo white compact />
                </span>
              </Link>

              {/* MAIN LINKS */}

              <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {mainNavigation.map((item) => {
                  const active = isActivePath(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex h-full shrink-0 items-center px-3 text-[9px] font-bold uppercase tracking-[0.07em] transition-colors sm:px-5 sm:text-[10px] lg:px-6 ${
                        active
                          ? "bg-white/[0.08] text-white"
                          : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {item.label === "Home" ? "Top News" : item.label}

                      <span
                        className={`absolute bottom-0 left-3 right-3 h-[2px] origin-left bg-[#E12B32] transition-transform duration-300 ${
                          active
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-100"
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* ALL SECTIONS */}

              <button
                type="button"
                onClick={toggleSections}
                aria-expanded={sectionsOpen}
                className={`flex shrink-0 items-center gap-2 border-l border-white/10 px-3 text-[9px] font-extrabold uppercase tracking-[0.1em] transition-colors sm:px-5 sm:text-[10px] ${
                  sectionsOpen
                    ? "bg-[#D52B2B] text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="hidden sm:inline">All Sections</span>
                <span className="sm:hidden">Topics</span>

                <ChevronDown
                  size={14}
                  className={`transition-transform duration-300 ${
                    sectionsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {/* =====================================================
              CATEGORY / SUBCATEGORY RAIL
          ===================================================== */}

          <div className="relative flex h-[42px] items-center border-b border-black/10 bg-[#F7F5F0] text-[#171717]">
            <span className="hidden h-full shrink-0 items-center border-r border-black/10 px-4 text-[8px] font-black uppercase tracking-[0.18em] text-[#D52B2B] sm:flex">
              Sections
            </span>

            <div className="flex min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categoriesLoading ? (
                <div className="flex items-center gap-2 px-4">
                  <span className="h-1.5 w-1.5 animate-pulse bg-[#D52B2B]" />
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-black/35">
                    Loading sections
                  </span>
                </div>
              ) : activeCategory && activeSubcategories.length > 0 ? (
                <>
                  <Link
                    href={categoryHref(activeCategory)}
                    className={`flex h-[42px] shrink-0 items-center border-r border-black/[0.07] px-4 text-[9px] font-extrabold uppercase tracking-[0.06em] ${
                      pathname === categoryHref(activeCategory)
                        ? "bg-[#D52B2B] text-white"
                        : "text-[#D52B2B] hover:bg-white"
                    }`}
                  >
                    {activeCategory.name}
                  </Link>

                  {activeSubcategories.map((subcategory) => {
                    const href = `/category/${activeCategory.slug}/${subcategory.slug}`;
                    const active = pathname === href;

                    return (
                      <Link
                        key={subcategory.id}
                        href={href}
                        className={`flex h-[42px] shrink-0 items-center border-r border-black/[0.06] px-3 text-[9px] font-semibold whitespace-nowrap transition-colors sm:px-4 ${
                          active
                            ? "bg-black text-white"
                            : "text-black/60 hover:bg-white hover:text-[#D52B2B]"
                        }`}
                      >
                        {subcategory.name}
                      </Link>
                    );
                  })}
                </>
              ) : (
                categories.map((category) => {
                  const href = categoryHref(category);
                  const active = pathname === href;

                  return (
                    <Link
                      key={category.id}
                      href={href}
                      className={`flex h-[42px] shrink-0 items-center border-r border-black/[0.06] px-3 text-[9px] font-semibold whitespace-nowrap transition-colors sm:px-4 ${
                        active
                          ? "bg-[#D52B2B] text-white"
                          : "text-black/60 hover:bg-white hover:text-[#D52B2B]"
                      }`}
                    >
                      {category.name}
                    </Link>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={toggleSections}
              aria-label="Browse all categories"
              className="flex h-full shrink-0 items-center gap-1 border-l border-black/10 bg-[#D52B2B] px-3 text-[8px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors hover:bg-black sm:px-4 sm:text-[9px]"
            >
              All <ArrowUpRight size={12} />
            </button>
          </div>

          {/* =====================================================
              ALL SECTIONS MEGA MENU
          ===================================================== */}

          {sectionsOpen && (
            <>
              <button
                type="button"
                aria-label="Close sections menu"
                onClick={() => setSectionsOpen(false)}
                className="fixed inset-0 z-[100] cursor-default bg-black/20"
              />

              <div className="absolute left-1/2 top-full z-[120] w-[min(calc(100vw-24px),1280px)] max-h-[min(78vh,760px)] -translate-x-1/2 overflow-y-auto border-t-[3px] border-[#D52B2B] bg-[#F8F7F4] text-[#171717] shadow-[0_28px_70px_rgba(0,0,0,0.24)]">
                <div className="p-4 sm:p-6">
                  <div className="mb-5 flex items-center justify-between border-b border-black/10 pb-3">
                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
                        The Next Angle
                      </p>

                      <h3 className="mt-1 text-xl font-black tracking-[-0.04em] sm:text-2xl">
                        Explore all sections
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSectionsOpen(false)}
                      aria-label="Close categories"
                      className="flex h-9 w-9 items-center justify-center border border-black/15 text-black/55 transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {categoriesLoading ? (
                    <p className="py-8 text-center text-xs text-black/45">
                      Loading categories...
                    </p>
                  ) : categories.length === 0 ? (
                    <p className="py-8 text-center text-xs text-black/45">
                      No categories available.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                      {categories.map((category) => {
                        const children = subcategories.filter(
                          (subcategory) =>
                            subcategory.category_id === category.id
                        );

                        return (
                          <section
                            key={category.id}
                            className="min-w-0 border-b border-black/10 pb-4"
                          >
                            <Link
                              href={categoryHref(category)}
                              onClick={() => setSectionsOpen(false)}
                              className="group flex items-center justify-between gap-2"
                            >
                              <span className="text-[12px] font-black uppercase tracking-[0.04em] text-[#171717] transition-colors group-hover:text-[#D52B2B]">
                                {category.name}
                              </span>

                              <ArrowUpRight
                                size={14}
                                className="shrink-0 text-[#D52B2B]"
                              />
                            </Link>

                            {children.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2">
                                {children.map((subcategory) => (
                                  <Link
                                    key={subcategory.id}
                                    href={`/category/${category.slug}/${subcategory.slug}`}
                                    onClick={() => setSectionsOpen(false)}
                                    className="text-[10px] font-medium text-black/50 transition-colors hover:text-[#D52B2B]"
                                  >
                                    {subcategory.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </section>
                        );
                      })}
                    </div>
                  )}

                  {/* EDITORIAL LINKS */}

                  <div className="mt-6 border-t border-black/10 pt-5">
                    <p className="mb-3 text-[8px] font-black uppercase tracking-[0.2em] text-black/40">
                      More from The Next Angle
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {editorialNavigation.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setSectionsOpen(false)}
                          className="inline-flex min-h-9 items-center gap-2 border border-black/15 px-3 py-2 text-[8px] font-extrabold uppercase tracking-[0.1em] text-black/65 transition-colors hover:border-black hover:bg-black hover:text-white"
                        >
                          {item.label}
                          <ArrowUpRight size={11} />
                        </Link>
                      ))}

                      <Link
                        href="/epaper"
                        onClick={() => setSectionsOpen(false)}
                        className="inline-flex min-h-9 items-center gap-2 border border-[#D52B2B] px-3 py-2 text-[8px] font-extrabold uppercase tracking-[0.1em] text-[#D52B2B] transition-colors hover:bg-[#D52B2B] hover:text-white"
                      >
                        E-Paper
                        <ArrowUpRight size={11} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </nav>

      {/* =====================================================
          MOBILE NAVIGATION DRAWER
      ===================================================== */}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[2000] bg-black/45 backdrop-blur-[2px] lg:hidden">
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={closeMobileMenu}
            className="absolute inset-0 h-full w-full cursor-default"
          />

          <aside className="relative flex max-h-[min(88dvh,760px)] w-full flex-col overflow-hidden border-b-[3px] border-[#D52B2B] bg-white text-[#171717] shadow-[0_18px_50px_rgba(0,0,0,0.22)]">
            {/* MOBILE HEADER */}

            <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-black/10 px-4">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="w-[205px]"
              >
                <BrandLogo compact />
              </Link>

              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center border border-black/15 transition-colors hover:bg-black hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
              {/* MAIN NAVIGATION */}

              <div className="mb-5 grid grid-cols-3 gap-2">
                {mainNavigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={`flex min-h-9 items-center justify-center border px-2 text-center text-[9px] font-extrabold uppercase tracking-[0.06em] ${
                      isActivePath(pathname, item.href)
                        ? "border-black bg-black text-white"
                        : "border-black/10 bg-[#F7F7F5] text-black/70"
                    }`}
                  >
                    {item.label === "Home" ? "Top News" : item.label}
                  </Link>
                ))}
              </div>

              {/* CATEGORIES */}

              <div className="mb-3 flex items-center justify-between border-b border-black/10 pb-2">
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#D52B2B]">
                  Browse categories
                </p>

                <span className="text-[9px] font-medium text-black/35">
                  {categories.length} sections
                </span>
              </div>

              {categoriesLoading ? (
                <p className="py-5 text-center text-xs text-black/40">
                  Loading categories...
                </p>
              ) : (
                <div className="space-y-1">
                  {categories.map((category) => {
                    const children = subcategories.filter(
                      (subcategory) =>
                        subcategory.category_id === category.id
                    );

                    const expanded =
                      mobileExpandedCategory === category.id;

                    const active = isActivePath(
                      pathname,
                      categoryHref(category)
                    );

                    return (
                      <div
                        key={category.id}
                        className="border-b border-black/[0.07]"
                      >
                        <div className="flex min-h-10 items-center">
                          <Link
                            href={categoryHref(category)}
                            onClick={closeMobileMenu}
                            className={`min-w-0 flex-1 px-2 py-2 text-[10px] font-semibold ${
                              active
                                ? "text-[#D52B2B]"
                                : "text-black/70"
                            }`}
                          >
                            {category.name}
                          </Link>

                          {children.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                toggleMobileCategory(category.id)
                              }
                              aria-label={`Show ${category.name} subcategories`}
                              aria-expanded={expanded}
                              className="flex h-9 w-10 shrink-0 items-center justify-center text-black/45 hover:text-[#D52B2B]"
                            >
                              <ChevronDown
                                size={15}
                                className={`transition-transform ${
                                  expanded ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          )}

                          {children.length === 0 && (
                            <Link
                              href={categoryHref(category)}
                              onClick={closeMobileMenu}
                              aria-label={`Open ${category.name}`}
                              className="flex h-9 w-10 shrink-0 items-center justify-center text-black/25"
                            >
                              <ArrowUpRight size={13} />
                            </Link>
                          )}
                        </div>

                        {expanded && children.length > 0 && (
                          <div className="mb-2 ml-3 border-l-2 border-[#D52B2B]/25 pl-3">
                            {children.map((subcategory) => (
                              <Link
                                key={subcategory.id}
                                href={`/category/${category.slug}/${subcategory.slug}`}
                                onClick={closeMobileMenu}
                                className="flex min-h-8 items-center text-[10px] font-medium text-black/55 transition-colors hover:text-[#D52B2B]"
                              >
                                <ChevronRight
                                  size={11}
                                  className="mr-1.5 text-[#D52B2B]/60"
                                />
                                {subcategory.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* EDITORIAL LINKS */}

              <div className="mt-5 border-t border-black/10 pt-4">
                <p className="mb-3 text-[9px] font-black uppercase tracking-[0.16em] text-[#D52B2B]">
                  More from TNA
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    ...editorialNavigation,
                    { label: "E-Paper", href: "/epaper" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobileMenu}
                      className="flex min-h-9 items-center justify-center border border-black/10 bg-[#F7F7F5] px-2 text-center text-[8px] font-extrabold uppercase tracking-[0.06em] text-black/65"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
