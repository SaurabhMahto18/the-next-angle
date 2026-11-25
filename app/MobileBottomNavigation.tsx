"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutGrid,
  Newspaper,
  UserRound,
  TrendingUp,
} from "lucide-react";

const items = [
  { label: "Home", href: "/", icon: Home },
  { label: "Category", href: "/categories", icon: LayoutGrid },
  { label: "E-Paper", href: "/epaper", icon: Newspaper },
  { label: "Trending", href: "/trending", icon: TrendingUp },
  { label: "Profile", href: "/profile", icon: UserRound },
];

export default function MobileBottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile app navigation"
      className="fixed inset-x-0 bottom-0 z-[1000] border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_rgba(0,0,0,0.12)] xl:hidden"
    >
      <div className="mx-auto grid h-[66px] max-w-[720px] grid-cols-5">
        {items.map(({ label, href, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={label}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-1 transition-colors duration-200 ${active
                  ? "bg-[#D52B2B] text-white"
                  : "bg-white text-[#555] hover:bg-[#F7F5F0] hover:text-[#D52B2B]"
                }`}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
              <span className="text-[9px] font-bold leading-none">{label}</span>
              {active && (
                <span className="absolute inset-x-2 top-0 h-[2px] bg-white/90" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
