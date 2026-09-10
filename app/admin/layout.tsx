"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import AdminShell from "./AdminShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  /*
   * Normalize pathname so both:
   * /admin/login
   * /admin/login/
   *
   * are treated the same.
   */
  const normalizedPathname =
    pathname?.replace(/\/+$/, "") || "/";

  /*
   * Login page is intentionally outside
   * the AdminShell.
   *
   * This means:
   * - No AdminSidebar
   * - No AdminHeader
   */
  const isLoginPage =
    normalizedPathname === "/admin/login";

  /*
   * Optional admin root handling.
   *
   * If someone visits:
   * /admin
   *
   * send them to the dashboard.
   */
  useEffect(() => {
    if (normalizedPathname === "/admin") {
      router.replace("/admin/dashboard");
    }
  }, [normalizedPathname, router]);

  /*
   * Render login independently.
   */
  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-[#F7F5F0]">
        {children}
      </div>
    );
  }

  /*
   * All other admin pages use the
   * complete admin interface.
   */
  return (
    <AdminShell>
      {children}
    </AdminShell>
  );
}