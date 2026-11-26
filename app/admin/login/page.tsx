"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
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
      const { error: signInError } = await supabase.auth.signInWithPassword({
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
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#F7F6F2] px-4 py-8 text-[#24262B] sm:px-6">
      

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[410px]"
      >
        <div className="border border-[#24262B]/10 bg-white shadow-[0_18px_55px_rgba(36,38,43,0.09)]">
          <div className="h-[3px] w-full bg-[#D52B2B]" />

          <div className="px-5 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-col items-center text-center">
              <div className="relative h-9 w-48">
                <Image
                  src="/logo/logo.png"
                  alt="The Next Angle"
                  fill
                  priority
                  sizes="192px"
                  className="object-contain"
                />
              </div>

              <span className="mt-4 inline-flex items-center gap-2 border border-[#24262B]/10 bg-[#F7F6F2] px-3 py-1.5">
                <span className="h-1.5 w-1.5 bg-[#D52B2B]" />
                <span className="text-[9px] font-black uppercase tracking-[0.17em] text-[#555B61]">
                  Editorial workspace
                </span>
              </span>
            </div>

            <div className="mb-6 mt-7 text-center">
              <h1 className="text-[27px] font-black leading-tight tracking-[-0.05em] text-[#24262B]">
                Welcome back<span className="text-[#D52B2B]">.</span>
              </h1>
              <p className="mt-2 text-xs leading-5 text-[#85898E]">
                Sign in to access your newsroom.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#555B61]"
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
                  className="mt-2 h-12 w-full border border-[#DCDAD3] bg-white px-3 text-sm text-[#24262B] outline-none transition-colors placeholder:text-[#A5A7A9] focus:border-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#555B61]"
                >
                  Password
                </label>
                <div className="relative mt-2">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    disabled={loading}
                    className="h-12 w-full border border-[#DCDAD3] bg-white px-3 pr-12 text-sm text-[#24262B] outline-none transition-colors placeholder:text-[#A5A7A9] focus:border-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    disabled={loading}
                    className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-[#85898E] transition-colors hover:text-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="border-l-[3px] border-[#D52B2B] bg-[#D52B2B]/[0.06] px-3 py-2.5"
                >
                  <p className="text-xs leading-5 text-[#A92323]">{error}</p>
                </motion.div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex h-12 w-full items-center justify-center gap-2 bg-[#D52B2B] px-5 text-xs font-black uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#B92323] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in
                  </>
                ) : (
                  <>
                    Sign in to dashboard
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 border-t border-[#24262B]/10 pt-4 text-center">
              <p className="text-[11px] leading-5 text-[#92959A]">
                Forgot password?{" "}
                <span className="font-semibold text-[#D52B2B]">
                  Contact the administrator
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[#92959A]">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span className="text-[8px] font-bold uppercase tracking-[0.17em]">
            Secure access · The Next Angle
          </span>
        </div>
      </motion.section>
    </main>
  );
}
