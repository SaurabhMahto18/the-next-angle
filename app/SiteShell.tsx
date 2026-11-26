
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
  const [mounted, setMounted] = useState(false);

  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  const isProfileRoute =
    pathname === "/profile" || pathname.startsWith("/profile/");

  const isAuthRoute = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ].includes(pathname);

  const showPublicShell =
    mounted && !isAdminRoute && !isProfileRoute && !isAuthRoute;

  // Profile has its own bottom navigation.
  // Admin and authentication pages do not need public bottom spacing.
  const needsBottomSpacing = !isAdminRoute && !isAuthRoute;

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      {showPublicShell && <SiteHeader />}

      <div
        className={
          needsBottomSpacing
            ? "pb-[calc(66px+env(safe-area-inset-bottom))] xl:pb-0"
            : ""
        }
      >
        {children}
      </div>

      {showPublicShell && (
        <>
          <Footer />
          <NewsletterPopup />
        </>
      )}
    </>
  );
}
