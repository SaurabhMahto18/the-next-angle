
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import SiteHeader from "./SiteHeader";
import Footer from "./Footer";
import NewsletterPopup from "./NewsletterPopup";

export default function SiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  // Keep server render and first browser render identical.
  if (!hydrated) {
    return <>{children}</>;
  }

  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  const isProfileRoute =
    pathname === "/profile" || pathname.startsWith("/profile/");

  const isAuthRoute =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  // Admin pages use their own layout/navigation.
  if (isAdminRoute) {
    return <>{children}</>;
  }

  // Authentication pages display without public site navigation.
  if (isAuthRoute) {
    return <>{children}</>;
  }

  // Profile pages use dedicated profile navigation only.
  if (isProfileRoute) {
    return (
      <div className="pb-[calc(66px+env(safe-area-inset-bottom))] xl:pb-0">
        {children}
      </div>
    );
  }

  // Regular public pages.
  return (
    <>
      <SiteHeader />

      <div className="pb-[calc(66px+env(safe-area-inset-bottom))] xl:pb-0">
        {children}
      </div>

      <Footer />
      <NewsletterPopup />
    </>
  );
}
