
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import AdminShell from "./AdminShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const normalizedPathname =
    pathname?.replace(/\/+$/, "") || "/";

  const isLoginPage = normalizedPathname === "/admin/login";
  const isAdminRoot = normalizedPathname === "/admin";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && isAdminRoot) {
      router.replace("/admin/dashboard");
    }
  }, [mounted, isAdminRoot, router]);

  // Keep server and initial client markup identical.
  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F7F5F0]">
        {children}
      </div>
    );
  }

  // Login page without admin navigation.
  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-[#F7F5F0]">
        {children}
      </div>
    );
  }

  // Normal admin pages.
  return <AdminShell>{children}</AdminShell>;
}
