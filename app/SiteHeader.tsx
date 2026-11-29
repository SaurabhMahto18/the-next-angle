"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Home,
  Mail,
  Menu,
  Newspaper,
  Search,
  UserRound,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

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

type NavItem = {
  label: string;
  href: string;
};

const primaryNav: NavItem[] = [
  { label: "India", href: "/category/india" },
  { label: "World", href: "/category/world" },
  { label: "Politics", href: "/category/politics" },
  { label: "Economy", href: "/category/business-economy" },
  { label: "Business", href: "/category/business" },
  { label: "Tech", href: "/category/ai-and-technology" },
  { label: "Science", href: "/category/science" },
  { label: "Health", href: "/category/health-wellness" },
  { label: "Environment", href: "/category/environment" },
  { label: "Education", href: "/category/education" },
  { label: "Culture", href: "/category/culture" },
  { label: "Opinion", href: "/category/opinion" },
  { label: "Explainers", href: "/daily-angle" },
];

const quickEditorialLinks: NavItem[] = [
  { label: "Latest", href: "/latest" },
  { label: "Trending", href: "/trending" },
  { label: "Photo Stories", href: "/photo-stories" },
  { label: "Visual Stories", href: "/visual-stories" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function formatDayAndTime(date: Date) {
  const day = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    timeZone: "Asia/Kolkata",
  })
    .format(date)
    .toUpperCase();

  const time = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })
    .format(date)
    .toUpperCase();

  return `${day} · ${time}`;
}

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const [dayTimeLabel, setDayTimeLabel] = useState<string>("SUN · IST");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = useMemo(() => createClient(), []);

  const loadTaxonomy = useCallback(async () => {
    try {
      const [catRes, subRes] = await Promise.all([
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

      if (!catRes.error && catRes.data) {
        setCategories(catRes.data as Category[]);
      }
      if (!subRes.error && subRes.data) {
        setSubcategories(subRes.data as Subcategory[]);
      }
    } catch (error) {
      console.error("Header taxonomy load failed:", error);
    }
  }, [supabase]);

  useEffect(() => {
    void loadTaxonomy();
  }, [loadTaxonomy]);

  useEffect(() => {
    setDayTimeLabel(formatDayAndTime(new Date()));
    const timer = window.setInterval(() => {
      setDayTimeLabel(formatDayAndTime(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    setExpandedCatId(null);
    setSearchQuery("");
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => searchInputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [searchOpen]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (pathname === "/epaper" || pathname.startsWith("/epaper/")) {
    return null;
  }

  const categoryById = new Map<string, Category>(
    categories.map((c) => [c.id, c])
  );

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      searchInputRef.current?.focus();
      return;
    }
    setSearchOpen(false);
    setMobileMenuOpen(false);
    setSearchQuery("");
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-[1000] w-full rounded-none bg-[#FAF9F6] text-[#171717]">
      {/* =====================================================
          1. MASTHEAD: LEFT (DAY + TIME) | CENTER (LOGO) | RIGHT (E-PAPER + NEWSLETTER + ACCOUNT)
      ===================================================== */}
      <div className="border-b border-black/15 bg-[#FAF9F6]">
        <div className="relative mx-auto grid h-[62px] max-w-[1340px] grid-cols-[40px_minmax(0,1fr)_40px] items-center gap-2 px-3 sm:h-[70px] sm:grid-cols-[1fr_auto_1fr] sm:px-5 lg:px-8">
          {/* LEFT: MOBILE MENU + LIVE IST CLOCK */}
          <div className="flex min-w-0 items-center justify-start gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setSearchOpen(false);
                setDropdownOpen(false);
              }}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-black/15 bg-white text-[#171717] transition-colors hover:border-[#181A1F] hover:bg-[#181A1F] hover:text-white lg:hidden"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
            <span className="hidden h-6 items-center gap-1.5 bg-[#C9232C] px-2 text-[9px] font-extrabold tracking-wide text-white sm:inline-flex sm:px-2.5">
              <span className="h-1.5 w-1.5 animate-pulse bg-white" />
              LIVE
            </span>
            <span className="hidden truncate font-mono text-[9px] font-bold tabular-nums tracking-[0.02em] text-[#171717]/85 sm:inline sm:text-[11px] lg:text-[12px]">
              {dayTimeLabel}
            </span>
          </div>

          {/* CENTER: BRAND LOGO */}
          <div className="flex min-w-0 items-center justify-center sm:static">
            <Link
              href="/"
              aria-label="The Next Angle homepage"
              className="flex items-center justify-center"
            >
              <Image
                src="/logo/logo.webp"
                alt="The Next Angle"
                width={1278}
                height={148}
                priority
                className="block h-auto w-[225px] max-w-full object-contain object-center sm:w-[260px] sm:max-w-none lg:w-[315px] xl:w-[380px]"
              />
            </Link>
          </div>

          {/* RIGHT: E-PAPER + NEWSLETTER + ACCOUNT */}
          <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2.5 lg:gap-3.5">
            <Link
              href="/epaper"
              aria-label="Read the latest E-Paper"
              className="hidden h-8 items-center gap-1.5 rounded-none px-2 text-[11px] font-semibold text-[#171717] transition-colors hover:bg-[#181A1F] hover:text-white md:inline-flex lg:text-[12px]"
            >
              <Newspaper size={14} className="shrink-0" />
              <span>E-Paper</span>
            </Link>
            <span className="hidden h-4 w-px bg-black/15 md:inline" />
            <Link
              href="/newsletter"
              className="hidden h-8 items-center gap-1.5 rounded-none border border-[#C9232C] bg-[#C9232C] px-3 text-[11px] font-bold text-white transition-colors hover:bg-[#181A1F] hover:border-[#181A1F] sm:inline-flex sm:text-[11px] lg:px-3.5 lg:text-[12px]"
            >
              <Mail size={13} className="shrink-0" />
              <span>Newsletter</span>
            </Link>
            <Link
              href="/profile"
              aria-label="Account profile"
              className="inline-flex h-8 w-9 shrink-0 items-center justify-center gap-1.5 rounded-none border border-black/20 bg-white px-2 text-[11px] font-bold text-[#171717] transition-colors hover:border-[#181A1F] hover:bg-[#181A1F] hover:text-white sm:h-8 sm:w-auto sm:justify-start sm:px-3.5 sm:text-[11px] lg:text-[12px]"
            >
              <UserRound size={13} className="shrink-0" />
              <span className="hidden sm:inline">Account</span>
            </Link>
          </div>
        </div>
      </div>

      {/* =====================================================
          2. DARK NAV BAR: TEXT-PROPORTIONAL UNIFORM SECTIONS + SEARCH
      ===================================================== */}
      <nav
        aria-label="Primary navigation"
        className="relative block w-full rounded-none border-b border-black/20 bg-[#171717] text-white"
      >
        <div className="mx-auto flex h-[42px] w-full max-w-[1340px] justify-center lg:px-8">
          <div className="flex min-w-0 flex-1 items-stretch justify-between overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible">
            {/* RED HOME SQUARE */}
            <Link
              href="/"
              aria-label="Home"
              aria-current={isActivePath(pathname, "/") ? "page" : undefined}
              className={`flex w-[52px] shrink-0 items-center justify-center rounded-none transition-colors sm:w-[48px] ${
                isActivePath(pathname, "/")
                  ? "bg-[#C9232C] text-white"
                  : "bg-[#C9232C]/90 text-white hover:bg-[#C9232C]"
              }`}
            >
              <Home size={17} strokeWidth={2.2} />
            </Link>

            {/* UNIFORM TEXT-PROPORTIONAL SECTION LINKS */}
            {primaryNav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-full shrink-0 items-center justify-center whitespace-nowrap rounded-none px-3 text-[12px] font-semibold tracking-[0.01em] transition-colors lg:min-w-0 lg:flex-1 lg:px-1.5 lg:text-[12px] xl:text-[13px] ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-white/90 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3 bottom-0 h-[2px] bg-[#C9232C] sm:inset-x-3.5" />
                  )}
                </Link>
              );
            })}

            {/* DROPDOWN TRIGGER (DESKTOP) */}
            <div
              ref={dropdownRef}
              className="relative hidden h-full shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen((prev) => !prev);
                  setSearchOpen(false);
                }}
                aria-expanded={dropdownOpen}
                className={`flex h-full shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-none px-2.5 text-[12px] font-semibold transition-colors sm:text-[13px] lg:text-[14px] xl:px-3 ${
                  dropdownOpen
                    ? "bg-white/10 text-white"
                    : "text-white/90 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span>More</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-150 ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* DROPDOWN WITH SEPARATED CATEGORIES & SUBCATEGORIES */}
              {dropdownOpen && (
                <div className="fixed inset-x-0 top-[108px] z-[1100] rounded-none border-b-4 border-[#C9232C] bg-[#FAF9F6] text-[#171717] shadow-2xl">
                  <div className="mx-auto max-h-[72vh] max-w-[1340px] overflow-y-auto px-8 py-5">
                    {/* BLOCK A: CATEGORIES */}
                    <div>
                      <div className="mb-3 flex items-center justify-between border-b border-black/15 pb-2">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#C9232C]">
                            Primary Sections
                          </p>
                          <h2 className="font-serif text-base font-black text-[#171717]">
                            Categories
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDropdownOpen(false)}
                          aria-label="Close dropdown"
                          className="flex h-7 w-7 items-center justify-center rounded-none border border-black/15 bg-white text-black/70 hover:bg-[#171717] hover:text-white"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {categories.map((cat) => {
                          const subCount = subcategories.filter(
                            (s) => s.category_id === cat.id
                          ).length;
                          return (
                            <Link
                              key={cat.id}
                              href={`/category/${cat.slug}`}
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center justify-between rounded-none border border-black/15 bg-white px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#171717] transition-colors hover:border-[#C9232C] hover:text-[#C9232C]"
                            >
                              <span className="truncate">{cat.name}</span>
                              <span className="ml-2 shrink-0 rounded-none bg-[#F4F3EE] px-1.5 py-0.5 text-[10px] font-bold text-black/60">
                                {subCount > 0 ? subCount : "Desk"}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* BLOCK B: SUBCATEGORIES */}
                    {subcategories.length > 0 && (
                      <div className="mt-5 border-t-2 border-black/15 pt-4">
                        <div className="mb-3">
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#171717]">
                            Focused Beats
                          </p>
                          <h3 className="font-serif text-base font-black text-[#171717]">
                            Subcategories
                          </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {categories
                            .filter((cat) =>
                              subcategories.some((s) => s.category_id === cat.id)
                            )
                            .map((cat) => {
                              const subs = subcategories.filter(
                                (s) => s.category_id === cat.id
                              );
                              return (
                                <div
                                  key={`sub-${cat.id}`}
                                  className="rounded-none border border-black/10 bg-[#F4F3EE] p-3"
                                >
                                  <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#C9232C]">
                                    {cat.name}
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {subs.map((sub) => (
                                      <Link
                                        key={sub.id}
                                        href={`/category/${cat.slug}/${sub.slug}`}
                                        onClick={() => setDropdownOpen(false)}
                                        className="rounded-none border border-black/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#171717] transition-colors hover:border-[#C9232C] hover:text-[#C9232C]"
                                      >
                                        {sub.name}
                                      </Link>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {/* FOOTER ROW INSIDE DROPDOWN */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {quickEditorialLinks.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setDropdownOpen(false)}
                            className="inline-flex h-7 items-center gap-1 rounded-none border border-black/15 bg-white px-2.5 text-[10px] font-bold uppercase tracking-[0.06em] text-black/75 hover:border-[#171717] hover:bg-[#171717] hover:text-white"
                          >
                            {item.label}
                            <ArrowUpRight size={10} />
                          </Link>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href="/epaper"
                          onClick={() => setDropdownOpen(false)}
                          className="inline-flex h-7 items-center gap-1 rounded-none border border-black/15 bg-white px-2.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-[#171717] transition-colors hover:border-emerald-700 hover:bg-emerald-700 hover:text-white"
                        >
                          E-Paper
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="inline-flex h-7 items-center gap-1 rounded-none border border-black/15 bg-white px-2.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#171717] hover:text-white"
                        >
                          Account
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SEARCH TOGGLE / INPUT */}
          <div className="flex shrink-0 items-center rounded-none border-l border-white/10 px-2.5 sm:px-3">
            {searchOpen ? (
              <form
                onSubmit={handleSearch}
                className="flex h-7 w-[160px] items-center rounded-none border border-white/25 bg-[#22252C] px-2 sm:w-[215px]"
              >
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search The Next Angle"
                  className="min-w-0 flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-white/50"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="ml-1 text-white/80 hover:text-white"
                >
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  aria-label="Close search"
                  className="ml-1 text-white/60 hover:text-white"
                >
                  <X size={13} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true);
                  setDropdownOpen(false);
                }}
                aria-label="Open search"
                className="flex h-9 w-9 items-center justify-center rounded-none text-white/90 transition-colors hover:text-white"
              >
                <Search size={17} strokeWidth={2.2} />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* =====================================================
          3. SHARP MOBILE DRAWER (SEPARATED CATEGORIES & SUBCATEGORIES)
      ===================================================== */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[89px] z-[2000] rounded-none bg-black/55 sm:top-[108px] lg:hidden">
          <button
            type="button"
            aria-label="Close mobile menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default rounded-none"
          />

          <aside className="relative flex max-h-full w-full flex-col overflow-hidden rounded-none border-b-4 border-[#C9232C] bg-[#FAF9F6] text-[#171717] shadow-2xl">
            <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain p-3.5">
              {/* SEARCH BAR */}
              <form
                onSubmit={handleSearch}
                className="flex h-9 items-center rounded-none border border-black/15 border-b-2 border-b-[#C9232C] bg-white px-2.5"
              >
                <Search size={14} className="mr-2 shrink-0 text-black/45" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stories..."
                  aria-label="Search stories"
                  className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-black/40"
                />
                <button
                  type="submit"
                  className="ml-2 h-6 rounded-none bg-[#C9232C] px-2.5 text-[10px] font-extrabold uppercase text-white"
                >
                  Go
                </button>
              </form>

              {/* PRIMARY SECTION LINKS */}
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex h-8 items-center justify-center rounded-none border px-2 text-[11px] font-bold ${
                    isActivePath(pathname, "/")
                      ? "border-[#C9232C] bg-[#C9232C] text-white"
                      : "border-black/15 bg-white text-[#171717]"
                  }`}
                >
                  Home
                </Link>
                {primaryNav.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex h-8 items-center justify-center rounded-none border px-2 text-[11px] font-bold ${
                        active
                          ? "border-[#C9232C] bg-[#C9232C] text-white"
                          : "border-black/15 bg-white text-[#171717]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              {/* CATEGORIES BLOCK */}
              {categories.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C9232C]">
                    Categories
                  </p>
                  <div className="space-y-1">
                    {categories.map((cat) => {
                      const subs = subcategories.filter(
                        (s) => s.category_id === cat.id
                      );
                      const open = expandedCatId === cat.id;

                      return (
                        <div
                          key={cat.id}
                          className="rounded-none border border-black/10 bg-white"
                        >
                          <div className="flex items-center justify-between">
                            <Link
                              href={`/category/${cat.slug}`}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex-1 px-3 py-2 text-[11px] font-bold text-[#171717] hover:text-[#C9232C]"
                            >
                              {cat.name}
                            </Link>
                            {subs.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedCatId(open ? null : cat.id)
                                }
                                aria-label={`Toggle ${cat.name} subcategories`}
                                className="flex h-8 w-8 items-center justify-center rounded-none border-l border-black/10 text-black/60"
                              >
                                <ChevronDown
                                  size={13}
                                  className={`transition-transform ${
                                    open ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            )}
                          </div>

                          {open && subs.length > 0 && (
                            <div className="rounded-none border-t border-black/10 bg-[#F4F3EE] p-2">
                              <p className="mb-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-black/55">
                                Subcategories
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {subs.map((sub) => (
                                  <Link
                                    key={sub.id}
                                    href={`/category/${cat.slug}/${sub.slug}`}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-none border border-black/10 bg-white px-2 py-0.5 text-[10px] text-black/75 hover:text-[#C9232C]"
                                  >
                                    {sub.name}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ALL SUBCATEGORIES QUICK LIST ON MOBILE */}
              {subcategories.length > 0 && (
                <div className="border-t border-black/10 pt-2.5">
                  <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#171717]">
                    All Subcategories
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {subcategories.map((sub) => {
                      const parent = categoryById.get(sub.category_id);
                      const href = parent
                        ? `/category/${parent.slug}/${sub.slug}`
                        : `/search?q=${encodeURIComponent(sub.name)}`;
                      return (
                        <Link
                          key={`all-${sub.id}`}
                          href={href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-none border border-black/10 bg-white px-2 py-1 text-[10px] font-medium text-black/75 hover:border-[#C9232C] hover:text-[#C9232C]"
                        >
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* BOTTOM ACTIONS: E-PAPER + NEWSLETTER + ACCOUNT */}
              <div className="grid grid-cols-3 gap-1.5 border-t border-black/15 pt-2.5">
                <Link
                  href="/epaper"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-8 items-center justify-center gap-1 rounded-none border border-black/15 bg-white text-[11px] font-bold text-[#171717] transition-colors hover:border-emerald-700 hover:bg-emerald-700 hover:text-white"
                >
                  <Newspaper size={12} />
                  <span>E-Paper</span>
                </Link>
                <Link
                  href="/newsletter"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-8 items-center justify-center rounded-none bg-[#C9232C] text-[11px] font-bold text-white"
                >
                  Newsletter
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-8 items-center justify-center gap-1 rounded-none border border-black/15 bg-white text-[11px] font-bold text-[#171717]"
                >
                  <UserRound size={12} />
                  <span>Account</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}