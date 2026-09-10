"use client";

import { LogOut, Menu } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type AdminHeaderProps = {
  email?: string | null;
};

export default function AdminHeader({ email }: AdminHeaderProps) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();

    await supabase.auth.signOut();

    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="flex h-20 items-center justify-between border-b border-black/10 bg-[#F7F5F0] px-5 sm:px-8">
      <button
        type="button"
        className="flex h-10 w-10 items-center justify-center border border-black/10 bg-white lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5 text-[#0A0A0A]" />
      </button>

      <div className="hidden lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#555555]">
          Editorial workspace
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#888888]">
            Signed in as
          </p>

          <p className="mt-1 max-w-[260px] truncate text-sm font-semibold text-[#0A0A0A]">
            {email || "Admin"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="group flex items-center gap-2 border border-[#0A0A0A]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#0A0A0A] transition-all duration-200 hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
        >
          <LogOut className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />

          <span className="hidden sm:inline">
            Logout
          </span>
        </button>
      </div>
    </header>
  );
}