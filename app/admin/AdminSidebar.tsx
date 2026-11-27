
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Users,
  FolderOpen,
  Settings,
  Plus,
  ExternalLink,
  Mail,
  Target,
  Star,
  Flame,
  ListChecks,
  Images,
  Layers3,
  ChevronRight,
  Newspaper,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Articles", href: "/admin/articles", icon: FileText },
  { label: "Authors", href: "/admin/authors", icon: Users },
  { label: "Categories", href: "/admin/categories", icon: FolderOpen },
  { label: "Newsletter", href: "/admin/newsletter", icon: Mail },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "E-Paper", href: "/admin/epaper", icon: Newspaper },
];

const editorialNavigation = [
  { label: "Daily Angle", href: "/admin/editorial/daily-angle", icon: Target },
  { label: "Featured", href: "/admin/editorial/featured", icon: Star },
  { label: "Trending", href: "/admin/editorial/trending", icon: Flame },
  { label: "Photo Stories", href: "/admin/photo-stories", icon: Images },
  { label: "Visual Stories", href: "/admin/visual-stories", icon: Layers3 },
  { label: "Editorial Queue", href: "/admin/editorial/queue", icon: ListChecks },
];

type NavigationItem = {
  label: string;
  href: string;
  icon: React.ElementType;
};

function NavigationLink({
  item,
  active,
}: {
  item: NavigationItem;
  active: boolean;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`group relative flex min-h-11 items-center gap-3 border-l-[3px] px-3.5 text-[13px] font-semibold transition-colors ${
        active
          ? "border-[#D52B2B] bg-white text-[#101114]"
          : "border-transparent text-white/60 hover:border-white/20 hover:bg-white/10 hover:text-white"
      }`}
    >
      <Icon
        className={`h-[17px] w-[17px] shrink-0 ${
          active
            ? "text-[#D52B2B]"
            : "text-white/40 group-hover:text-white"
        }`}
        strokeWidth={1.8}
      />

      <span className="flex-1">{item.label}</span>

      {active && (
        <ChevronRight className="h-3.5 w-3.5 text-[#D52B2B]" />
      )}
    </Link>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = (href: string) => {
    if (!mounted || !pathname) return false;

    if (href === "/admin/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-white/10 bg-black text-white lg:flex">
      {/* Brand */}
      <div className="border-b border-white/10 px-6 pb-2 pt-4">
        <Link href="/admin/dashboard" className="block">
          <div className="relative h-[60px] w-[214px]">
            <Image
              src="/logo/logo-white.png"
              alt="The Next Angle"
              fill
              priority
              sizes="214px"
              className="object-contain object-left"
            />
          </div>

          <div className="mt-0 flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/35">
              Newsroom workspace
            </span>

            <span className="bg-white/10 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F07878]">
              Admin
            </span>
          </div>
        </Link>
      </div>

      {/* Create */}
      <div className="px-5 py-5">
        <Link
          href="/admin/articles/new"
          className="group flex h-11 items-center justify-between bg-[#D52B2B] px-4 text-[13px] font-bold text-white transition-colors hover:bg-white hover:text-[#101114]"
        >
          <span className="flex items-center gap-2.5">
            <Plus className="h-4 w-4" strokeWidth={2.3} />
            Create new article
          </span>

          <ChevronRight className="h-4 w-4 opacity-70 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className="min-h-0 flex-1 overflow-y-auto px-3 pb-5"
      >
        <div className="mb-3 flex items-center justify-between px-3">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/30">
            Manage
          </p>
          <span className="text-[9px] font-semibold tabular-nums text-white/25">
            01
          </span>
        </div>

        <div className="space-y-1">
          {navigation.map((item) => (
            <NavigationLink
              key={item.href}
              item={item}
              active={isActive(item.href)}
            />
          ))}
        </div>

        <div className="mb-3 mt-8 flex items-center justify-between px-3">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/30">
            Editorial desk
          </p>
          <span className="text-[9px] font-semibold tabular-nums text-white/25">
            02
          </span>
        </div>

        <div className="space-y-1">
          {editorialNavigation.map((item) => (
            <NavigationLink
              key={item.href}
              item={item}
              active={isActive(item.href)}
            />
          ))}
        </div>

        <div className="mx-3 mt-8 border-t border-white/10 pt-4">
          <div className="flex items-start gap-2.5">
            <Newspaper className="mt-0.5 h-4 w-4 shrink-0 text-[#D52B2B]" />

            <div>
              <p className="text-[11px] font-bold text-white/80">
                The newsroom
              </p>

              <p className="mt-1 text-[10px] leading-4 text-white/40">
                Every story deserves another angle.
              </p>
            </div>
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 bg-[#101114] p-4">
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex h-10 items-center gap-3 px-3 text-[12px] font-semibold text-white/55 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          View live website
          <ChevronRight className="ml-auto h-3.5 w-3.5" />
        </Link>

        <div className="mt-3 flex items-center justify-between px-3">
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/30">
            The Next Angle
          </span>

          <span className="text-[9px] tabular-nums text-white/30">
            CMS / 01
          </span>
        </div>
      </div>
    </aside>
  );
}
