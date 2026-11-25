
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
  Newspaper,
  Search,
  UserRound,
  X,
} from "lucide-react";

/* NAVIGATION DATA */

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
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = window.setInterval(() => setCurrentTime(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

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
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSectionsOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
  }, [pathname]);

  useEffect(() => {
    const lockScroll = mobileMenuOpen || (searchOpen && window.matchMedia("(max-width: 1023px)").matches);
    document.body.style.overflow = lockScroll ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 100);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setSectionsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isEpaperRoute =
    pathname === "/epaper" || pathname.startsWith("/epaper/");

  if (isEpaperRoute) return null;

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

  return (
    <>
      {/* EDITORIAL MASTHEAD */}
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
                  searchOpen ? "w-[min(25vw,292px)] opacity-100" : "w-0 opacity-0"
                }`}
                aria-hidden={!searchOpen}
              >
                {searchOpen && (
                  <form
                    onSubmit={handleSearch}
                    className="flex h-full w-full min-w-[250px] items-center border border-black/15 border-b-2 border-b-[#D52B2B] bg-[#F8F7F4] px-3"
                  >
                    <Search size={16} className="mr-2 shrink-0 text-black/40" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search stories..."
                      aria-label="Search The Next Angle"
                      className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-black/35"
                    />
                    <button type="submit" aria-label="Submit search" className="ml-2 shrink-0 text-[#D52B2B] hover:text-black">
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
                style={{ display: searchOpen ? "none" : undefined }}
              >
                <Search size={19} />
              </button>
              <div className="hidden min-w-0 xl:block">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  Independent Journalism
                </p>
                <p className="mt-1 whitespace-nowrap text-[10px] font-medium text-black/60">
                  {currentTime ? formatDate(currentTime) : "India Edition"}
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
                className="hidden h-10 items-center bg-black/10 gap-2 border border-black/20 px-3 text-[10px] font-extrabold uppercase tracking-[0.08em] transition-colors hover:bg-black hover:text-white sm:flex"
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
                <Search size={18} className="mr-3 shrink-0 text-black/45" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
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

      {/* REDESIGNED STICKY NAVIGATION + CATEGORY RAIL */}
      <nav
        aria-label="Main navigation"
        className="relative z-[999] w-full border-b border-black/10 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] lg:sticky lg:top-0"
      >
        <div className="mx-auto w-full max-w-[1340px] px-0 sm:px-4 lg:px-8">
          <div className="overflow-hidden bg-[#080808] text-white">
            {/* PRIMARY ROW */}
            <div className="flex h-[55px] items-stretch bg-[#080808]">
              <Link
                href="/"
                aria-label="The Next Angle homepage"
                tabIndex={isScrolled ? 0 : -1}
                className={`flex shrink-0 items-center overflow-hidden border-r border-white/10 transition-[width,opacity,padding,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${
                  isScrolled
                    ? "w-[190px] translate-x-0 px-3 opacity-100 sm:w-[290px] sm:px-5"
                    : "w-0 -translate-x-3 px-0 opacity-0"
                }`}
              >
                <span className="block w-[168px] shrink-0 sm:w-[250px]">
                  <BrandLogo white compact />
                </span>
              </Link>

              <div className="flex min-w-0 flex-1 items-stretch justify-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {mainNavigation.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex h-full shrink-0 items-center px-4 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors sm:px-6 lg:px-7 sm:text-[11px] ${
                        active
                          ? "bg-white/[0.08] text-white"
                          : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {item.label === "Home" ? "Top News" : item.label}
                      <span
                        className={`absolute bottom-0 left-3 right-3 h-[2px] origin-left bg-[#E12B32] transition-transform duration-300 ${
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={toggleSections}
                aria-expanded={sectionsOpen}
                className={`flex shrink-0 items-center gap-2 border-l border-white/10 px-3 text-[9px] font-extrabold uppercase tracking-[0.12em] transition-colors sm:px-5 sm:text-[10px] ${
                  sectionsOpen
                    ? "bg-[#D52B2B] text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="hidden sm:inline">All Sections</span>
                <span className="sm:hidden">Topics</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-300 ${sectionsOpen ? "rotate-180" : ""}`}
                />
              </button>
            </div>

            {/* CATEGORY RAIL */}
            <div className="relative flex h-[34px] items-center border-b border-black/10 bg-white text-[#171717] shadow-[0_5px_14px_rgba(0,0,0,0.10)]">
              <span className="hidden h-full shrink-0 items-center border-r border-black/10 px-4 text-[8px] font-black uppercase tracking-[0.2em] text-[#D52B2B] sm:flex">
                Explore
              </span>
              <div className="tna-category-marquee group flex min-w-0 flex-1 overflow-hidden">
                <div className="tna-category-track flex w-max shrink-0 items-center">
                  {[0, 1].map((copy) => (
                    <div
                      key={copy}
                      className="flex shrink-0 items-center"
                      aria-hidden={copy === 1}
                    >
                      {categories.map((category) => {
                        const href = `/category/${categorySlug(category)}`;
                        const active = isActivePath(pathname, href);
                        return (
                          <Link
                            key={`${copy}-${category}`}
                            href={href}
                            tabIndex={copy === 1 ? -1 : undefined}
                            className={`flex h-[44px] shrink-0 items-center border-r border-black/[0.06] px-3 text-[9px] font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-[10px] ${
                              active
                                ? "bg-[#D52B2B] text-white"
                                : "text-black/60 hover:bg-[#F5F3EF] hover:text-[#D52B2B]"
                            }`}
                          >
                            {category}
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={toggleSections}
                aria-label="Browse all categories"
                className="flex h-full shrink-0 items-center gap-1 border-l border-black/10 bg-[#D52B2B] px-3 text-[9px] font-extrabold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black sm:px-4"
              >
                All <ArrowUpRight size={12} />
              </button>
            </div>
          </div>

          {/* REDESIGNED CATEGORY MEGA MENU */}
          {sectionsOpen && (
            <div className="absolute left-1/2 top-full z-[120] w-[min(calc(100vw-24px),1280px)] max-h-[min(78vh,760px)] -translate-x-1/2 overflow-y-auto border-t-4 border-[#D52B2B] bg-[#F8F7F4] text-[#171717] shadow-[0_28px_70px_rgba(0,0,0,0.24)]">
              <div className="grid grid-cols-1">
                {/* Minimal spacer panel — no heading or promotional copy */}
                <div className="relative hidden min-h-full overflow-hidden bg-[#171717] lg:block">
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-white/[0.025]" />
                  <div className="absolute right-0 top-0 h-1 w-full bg-[#D52B2B]" />
                </div>

                {/* Category directory */}
                <div className="min-w-0 p-3 sm:p-4 lg:p-6">
                  <div className="mb-3 flex items-center justify-between gap-3 border-b border-black/10 pb-2">
                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
                        Choose a desk
                      </p>
                      <h3 className="mt-1 text-lg font-black tracking-[-0.04em] sm:text-xl">
                        All categories
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSectionsOpen(false)}
                      aria-label="Close categories"
                      className="hidden h-9 w-9 items-center justify-center border border-black/15 text-black/55 transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white lg:flex"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols- gap-2 min-[480px]:grid-cols-2 xl:grid-cols-3">
                    {categories.map((category, index) => (
                      <Link
                        key={category}
                        href={`/category/${categorySlug(category)}`}
                        onClick={() => setSectionsOpen(false)}
                        className="group relative flex min-h-[58px] min-w-0 items-center gap-3 overflow-hidden border border-black/[0.08] bg-white px-3 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D52B2B]/50 hover:shadow-[0_8px_20px_rgba(0,0,0,0.07)] sm:px-4"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#F3F1ED] font-mono text-[9px] font-bold text-[#D52B2B] transition-colors group-hover:bg-[#D52B2B] group-hover:text-white">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] font-bold tracking-[-0.01em] text-black/75 transition-colors group-hover:text-black sm:text-xs">
                            {category}
                          </span>
                          <span className="mt-1 block text-[7px] font-semibold uppercase tracking-[0.15em] text-black/30">
                            Explore stories
                          </span>
                        </span>
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 text-black/25 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#D52B2B]"
                        />
                        <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#D52B2B] transition-all duration-300 group-hover:w-full" />
                      </Link>
                    ))}
                  </div>

                  <div className="mt-6 border-t border-black/10 pt-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-[8px] font-black uppercase tracking-[0.2em] text-black/40">
                        More from The Next Angle
                      </p>
                      <span className="hidden text-[8px] font-semibold uppercase tracking-[0.15em] text-black/30 sm:block">
                        Special coverage
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {editorialNavigation.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setSectionsOpen(false)}
                          className="inline-flex min-h-9 items-center gap-2 border border-black/15 bg-transparent px-3 py-2 text-[8px] font-extrabold uppercase tracking-[0.1em] text-black/65 transition-colors hover:border-black hover:bg-black hover:text-white"
                        >
                          {item.label}
                          <ArrowUpRight size={11} />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      <style jsx>{`
        .tna-category-track {
          animation: tna-category-marquee 90s linear infinite;
          will-change: transform;
        }

        .tna-category-marquee:hover .tna-category-track,
        .tna-category-marquee:focus-within .tna-category-track {
          animation-play-state: paused;
        }

        @keyframes tna-category-marquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .tna-category-track {
            animation: none;
            transform: none;
          }
        }
      `}</style>

      {/* COMPACT MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[2000] bg-black/45 backdrop-blur-[2px] lg:hidden">
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={closeMobileMenu}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <aside className="relative flex max-h-[min(82dvh,680px)] w-full flex-col overflow-hidden border-b-[3px] border-[#D52B2B] bg-white text-[#171717] shadow-[0_18px_50px_rgba(0,0,0,0.22)]">
            <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-black/10 px-4">
              <Link href="/" onClick={closeMobileMenu} className="w-[205px]">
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
              <div className="mb-3 grid grid-cols-3 gap-2">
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

              <div className="mb-3 flex items-center justify-between border-b border-black/10 pb-2">
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#D52B2B]">
                  Browse categories
                </p>
                <span className="text-[9px] font-medium text-black/35">
                  {categories.length} desks
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                {categories.map((category) => {
                  const href = `/category/${categorySlug(category)}`;
                  const active = isActivePath(pathname, href);
                  return (
                    <Link
                      key={category}
                      href={href}
                      onClick={closeMobileMenu}
                      className={`flex min-h-9 items-center justify-between border-b px-2 text-[10px] font-semibold transition-colors ${
                        active
                          ? "border-[#D52B2B] bg-[#D52B2B]/[0.06] text-[#D52B2B]"
                          : "border-black/[0.07] text-black/70 hover:text-[#D52B2B]"
                      }`}
                    >
                      <span className="truncate">{category}</span>
                      <ArrowUpRight size={11} className="ml-1 shrink-0 text-black/25" />
                    </Link>
                  );
                })}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-black/10 pt-3">
                {[...editorialNavigation, { label: "E-Paper", href: "/epaper" }].map((item) => (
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
          </aside>
        </div>
      )}
    </>
  );
}
