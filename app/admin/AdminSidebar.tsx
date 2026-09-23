"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
} from "lucide-react";
import Image from "next/image";

const navigation = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Articles",
    href: "/admin/articles",
    icon: FileText,
  },
  {
    label: "Authors",
    href: "/admin/authors",
    icon: Users,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderOpen,
  },
  {
    label: "Newsletter",
    href: "/admin/newsletter",
    icon: Mail,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

const editorialNavigation = [
  {
    label: "Daily Angle",
    href: "/admin/editorial/daily-angle",
    icon: Target,
  },
  {
    label: "Featured",
    href: "/admin/editorial/featured",
    icon: Star,
  },
  {
    label: "Trending",
    href: "/admin/editorial/trending",
    icon: Flame,
  },
  {
    label: "Photo Stories",
    href: "/admin/photo-stories",
    icon: Images,
  },
  {
    label: "Visual Stories",
    href: "/admin/visual-stories",
    icon: Layers3,
  },
  {
    label: "Editorial Queue",
    href: "/admin/editorial/queue",
    icon: ListChecks,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-[#0A0A0A] text-white lg:flex">
      {/* Logo */}
      <div className="border-b border-white/10 px-6 py-7">
        <Link href="/admin/dashboard">
          <div className="relative h-10 w-48">
            <Image
              src="/logo/logo-white.svg"
              alt="the next angle."
              fill
              priority
              className="object-contain object-left"
            />
          </div>

          <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-white/40">
            Editorial CMS
          </p>
        </Link>
      </div>

      {/* New Article */}
      <div className="px-4 py-6">
        <Link
          href="/admin/articles/new"
          className="flex items-center justify-center gap-2 bg-[#F22B2B] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#0A0A0A]"
        >
          <Plus className="h-4 w-4" />
          New Article
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3">
        <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
          Workspace
        </p>

        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-white text-[#0A0A0A]"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-[17px] w-[17px]" />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Editorial */}
        <div className="mt-8">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
            Editorial
          </p>

          <div className="space-y-1">
            {editorialNavigation.map((item) => {
              const Icon = item.icon;

              const isActive = pathname.startsWith(
                item.href
              );

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-white text-[#0A0A0A]"
                      : "text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-[17px] w-[17px]" />

                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Website */}
      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-3 text-sm font-medium text-white/50 transition-colors hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          View Website
        </Link>
      </div>
    </aside>
  );
}