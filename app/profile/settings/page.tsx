
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LogOut, ShieldCheck, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ProfileSettingsPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email ?? "");
      setLoading(false);
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen animate-pulse bg-white p-8">
        <div className="mx-auto h-32 max-w-3xl bg-gray-100" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-black">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/profile"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold uppercase hover:text-red-600"
        >
          <ArrowLeft size={17} />
          Back to Profile
        </Link>

        <header className="mb-8 border-b-4 border-black pb-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-red-600">
            The Next Angle / Account
          </p>
          <h1 className="text-3xl font-black uppercase sm:text-4xl">
            Account Settings
          </h1>
        </header>

        <section className="border border-gray-300 p-5">
          <div className="flex items-center gap-3">
            <User size={22} />
            <h2 className="font-black uppercase">Account Information</h2>
          </div>

          <p className="mt-5 text-xs font-bold uppercase text-gray-500">
            Email Address
          </p>
          <p className="mt-1 break-all text-sm">{email}</p>
        </section>

        <section className="mt-5 border border-gray-300 p-5">
          <div className="flex items-center gap-3">
            <ShieldCheck size={22} />
            <h2 className="font-black uppercase">Privacy & Security</h2>
          </div>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Your account information and saved articles are protected
            by your account permissions and database security policies.
          </p>
        </section>

        {error && (
          <p role="alert" className="mt-5 border border-red-600 p-3 text-sm">
            {error}
          </p>
        )}

        <section className="mt-8 border-t border-gray-300 pt-6">
          <h2 className="font-black uppercase text-red-600">
            Sign Out
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign out of your Next Angle reader account on this device.
          </p>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-5 inline-flex items-center gap-2 bg-red-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-black disabled:opacity-50"
          >
            <LogOut size={16} />
            {loggingOut ? "Signing Out..." : "Logout"}
          </button>
        </section>
      </div>
    </main>
  );
}
