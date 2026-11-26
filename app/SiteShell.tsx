"use client";

import { usePathname } from "next/navigation";
import SiteHeader from "./SiteHeader";
import Footer from "./Footer";
import NewsletterPopup from "./NewsletterPopup";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) return <>{children}</>;

  return (
    <>
      <SiteHeader />
      <div className="pb-[calc(66px+env(safe-area-inset-bottom))] xl:pb-0">{children}</div>
      <Footer />
      <NewsletterPopup />
    </>
  );
}
