"use client";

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

  const showPublicShell = !isAdminRoute && !isProfileRoute && !isAuthRoute;

  // Profile has its own bottom navigation.
  // Admin and authentication pages do not need public bottom spacing.
  const needsBottomSpacing = !isAdminRoute && !isAuthRoute;

  return (
    <>
      {showPublicShell && <SiteHeader />}

      <div
        className={
          needsBottomSpacing
            ? "min-w-0 flex-1 pb-[calc(54px+env(safe-area-inset-bottom))] xl:pb-0"
            : "min-w-0 flex-1"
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