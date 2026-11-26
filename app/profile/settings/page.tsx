"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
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
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        router.replace("/login?next=%2Fprofile%2Fsettings");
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
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-[calc(100svh-4rem)] bg-[#f4f1e9] px-5 py-10 text-[#171717]">
        <div className="mx-auto max-w-5xl animate-pulse">
          <div className="mb-8 h-4 w-36 bg-[#dedbd3]" />
          <div className="mb-8 h-28 border-y-4 border-[#171717] bg-[#e9e6de]" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-44 border border-[#d5d0c6] bg-[#e9e6de]" />
            <div className="h-44 border border-[#d5d0c6] bg-[#e9e6de]" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100svh-4rem)] bg-[#f4f1e9] px-4 py-7 pb-12 text-[#171717] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/profile"
          className="mb-7 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] transition-colors hover:text-[#c82026]"
        >
          <ArrowLeft size={15} strokeWidth={2.5} />
          Back to Profile
        </Link>

        <header className="relative mb-7 overflow-hidden border-y-[5px] border-[#171717] py-6 sm:py-8">
          <div className="absolute right-0 top-0 hidden h-full w-1/3 border-l border-[#d8d3c9] md:block" />
          <div className="relative z-10 max-w-2xl">
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.24em] text-[#c82026]">
              The Next Angle <span className="px-1 text-[#aaa49a]">/</span> Reader Account
            </p>
            <h1 className="text-4xl font-black uppercase leading-[0.92] tracking-[-0.055em] sm:text-6xl">
              Account
              <span className="block text-[#c82026]">Settings.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#625f58]">
              Manage your account details, review your security information and sign out from this device.
            </p>
          </div>
          <p className="absolute bottom-5 right-0 hidden text-right text-[9px] font-bold uppercase leading-5 tracking-[0.2em] text-[#8a857c] md:block">
            Your account
            <br />
            Your reading space
          </p>
        </header>

        <div className="mb-3 flex items-center justify-between border-b border-[#c9c4ba] pb-2">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#777168]">
            Account overview
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#777168]">
            TNA / 01
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="border border-[#c9c4ba] bg-[#fbfaf6] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center bg-[#171717] text-white">
                  <UserRound size={19} />
                </span>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#c82026]">
                    Personal details
                  </p>
                  <h3 className="mt-1 text-base font-black uppercase">Account information</h3>
                </div>
              </div>
              <span className="text-[10px] font-black text-[#a49e94]">01</span>
            </div>

            <div className="mt-7 border-t border-[#e1ddd5] pt-4">
              <div className="flex items-center gap-2 text-[#777168]">
                <Mail size={14} />
                <p className="text-[10px] font-black uppercase tracking-[0.15em]">
                  Email address
                </p>
              </div>
              <p className="mt-2 break-all text-sm font-semibold text-[#171717]">{email}</p>
              <p className="mt-3 text-xs leading-5 text-[#777168]">
                This email is associated with your Next Angle reader account.
              </p>
            </div>
          </section>

          <section className="border border-[#c9c4ba] bg-[#fbfaf6] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center bg-[#171717] text-white">
                  <ShieldCheck size={19} />
                </span>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#c82026]">
                    Account protection
                  </p>
                  <h3 className="mt-1 text-base font-black uppercase">Privacy & security</h3>
                </div>
              </div>
              <span className="text-[10px] font-black text-[#a49e94]">02</span>
            </div>

            <div className="mt-7 border-t border-[#e1ddd5] pt-4">
              <div className="flex items-center gap-2 text-[#187447]">
                <CheckCircle2 size={15} />
                <p className="text-[10px] font-black uppercase tracking-[0.15em]">
                  Protected account
                </p>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#625f58]">
                Your account information and saved articles are protected by your account permissions and database security policies.
              </p>
            </div>
          </section>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-5 border-l-4 border-[#c82026] bg-[#fff4f2] px-4 py-3 text-sm font-medium text-[#a51d22]"
          >
            {error}
          </p>
        )}

        <section className="mt-8 border-t-[3px] border-[#171717] pt-5">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#c82026]">
                Session controls
              </p>
              <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.035em]">
                Sign out of your account
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#625f58]">
                End your current Next Angle reader session on this device. You can sign in again at any time.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 bg-[#c82026] px-6 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={16} />
              {loggingOut ? "Signing out..." : "Logout"}
              {!loggingOut && <ArrowUpRight size={14} />}
            </button>
          </div>
        </section>

        <footer className="mt-10 flex flex-col gap-2 border-t border-[#c9c4ba] pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a857c] sm:flex-row sm:items-center sm:justify-between">
          <span>The Next Angle / Reader Account</span>
          <span>See the story differently.</span>
        </footer>
      </div>
    </main>
  );
}
