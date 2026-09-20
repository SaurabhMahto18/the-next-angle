"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

      if (signInError) {
        console.error("Admin login failed:", signInError);

        setError(
          signInError.message ||
            "Unable to sign in. Please check your email and password."
        );

        setLoading(false);
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch (loginError) {
      console.error("Unexpected admin login error:", loginError);

      setError(
        loginError instanceof Error
          ? loginError.message
          : "Something went wrong while signing in."
      );

      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#F7F5F0] text-[#0A0A0A]">
      {/* =====================================
          LEFT EDITORIAL PANEL
      ====================================== */}

      <section className="relative hidden w-[46%] overflow-hidden bg-[#0A0A0A] lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        {/* Editorial grid */}
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute left-[15%] top-0 h-full w-px bg-white/15" />
          <div className="absolute left-[45%] top-0 h-full w-px bg-white/10" />
          <div className="absolute left-[75%] top-0 h-full w-px bg-white/10" />

          <div className="absolute left-0 top-[25%] h-px w-full bg-white/10" />
          <div className="absolute left-0 top-[70%] h-px w-full bg-white/10" />
        </div>

        {/* Red vertical accent */}
        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{
            duration: 0.8,
            ease: "easeOut",
          }}
          className="absolute left-0 top-0 h-40 w-1 origin-top bg-[#F22B2B]"
        />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <div className="relative h-12 w-56">
            <Image
              src="/logo/logo-white.svg"
              alt="the next angle."
              fill
              priority
              className="object-contain object-left"
            />
          </div>

          <p className="mt-2 text-[9px] font-medium uppercase tracking-[0.4em] text-white/40">
            Editorial CMS
          </p>
        </motion.div>

        {/* Main statement */}
        <motion.div
          initial={{
            opacity: 0,
            y: 18,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.7,
            delay: 0.15,
          }}
          className="relative z-10 max-w-xl"
        >
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
            See the story differently
          </p>

          <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.04em] text-white xl:text-6xl">
            Stories have
            <br />
            more than
            <br />
            <span className="text-white/30">one angle.</span>
          </h1>

          <p className="mt-7 max-w-md text-sm leading-7 text-white/45">
            Write, edit and publish stories from one
            focused editorial workspace.
          </p>
        </motion.div>

        {/* Bottom branding */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.7,
            delay: 0.3,
          }}
          className="relative z-10 flex items-center gap-3"
        >
          <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
            The Next Angle · Admin
          </span>
        </motion.div>
      </section>

      {/* =====================================
          LOGIN AREA
      ====================================== */}

      <section className="flex min-h-screen flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <motion.div
          initial={{
            opacity: 0,
            y: 14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.55,
            ease: "easeOut",
          }}
          className="w-full max-w-md"
        >
          {/* =====================================
              MOBILE LOGO
          ====================================== */}

          <div className="mb-12 lg:hidden">
            <div className="relative h-10 w-48">
              <Image
                src="/logo/logo.svg"
                alt="the next angle."
                fill
                priority
                className="object-contain object-left"
              />
            </div>

            <div className="mt-3 flex items-center gap-2">
              <span className="h-px w-6 bg-[#F22B2B]" />

              <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#888888]">
                Editorial CMS
              </p>
            </div>
          </div>

          {/* =====================================
              HEADING
          ====================================== */}

          <div className="mb-9">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-[#F22B2B]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                Admin access
              </span>
            </div>

            <h2 className="text-4xl font-bold tracking-[-0.035em] text-[#0A0A0A] sm:text-5xl">
              Welcome back.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-[#666666]">
              Sign in to continue to your editorial
              workspace.
            </p>
          </div>

          {/* =====================================
              LOGIN CARD
          ====================================== */}

          <div className="border border-[#0A0A0A]/15 bg-white p-6 shadow-[0_12px_40px_rgba(10,10,10,0.04)] sm:p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#444444]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  autoFocus
                  disabled={loading}
                  className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm font-medium text-[#0A0A0A] outline-none transition-all placeholder:text-[#999999] focus:border-[#F22B2B] focus:bg-white focus:ring-1 focus:ring-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#444444]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    disabled={loading}
                    className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 pr-12 text-sm font-medium text-[#0A0A0A] outline-none transition-all placeholder:text-[#999999] focus:border-[#F22B2B] focus:bg-white focus:ring-1 focus:ring-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    disabled={loading}
                    className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-[#777777] transition-colors hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* ERROR */}

              {error && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -5,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="border-l-2 border-[#F22B2B] bg-[#F22B2B]/5 px-4 py-3"
                >
                  <p className="text-sm font-medium leading-6 text-[#B51E1E]">
                    {error}
                  </p>
                </motion.div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="group flex h-12 w-full items-center justify-center gap-3 bg-[#0A0A0A] px-5 text-sm font-bold text-white transition-all duration-300 hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* =====================================
              SECURITY FOOTER
          ====================================== */}

          <div className="mt-7 flex items-center justify-between border-t border-[#0A0A0A]/10 pt-5">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-3.5 w-3.5 text-[#777777]"
                strokeWidth={1.5}
              />

              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#999999]">
                Private workspace
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#999999]">
                Secure access
              </span>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}