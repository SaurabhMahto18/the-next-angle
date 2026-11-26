
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Eye,
  EyeOff,
  ArrowRight,
  X,
  LockKeyhole,
  Mail,
} from "lucide-react";

function getSafeReturnUrl(nextValue: string | null): URL | null {
  if (
    !nextValue ||
    !nextValue.startsWith("/") ||
    nextValue.startsWith("//") ||
    nextValue.includes("\\")
  ) {
    return null;
  }

  try {
    return new URL(nextValue, window.location.origin);
  } catch {
    return null;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (loginError) throw loginError;

      const user = data.user;
      const params = new URLSearchParams(window.location.search);
      const returnUrl = getSafeReturnUrl(params.get("next"));

      if (returnUrl && params.get("next")) {
        const action = returnUrl.searchParams.get("action");
        const articleId = returnUrl.searchParams.get("articleId");

        // Complete bookmark action after successful login.
        if (action === "bookmark" && articleId && user) {
          const { data: existingBookmark, error: lookupError } =
            await supabase
              .from("bookmarks")
              .select("id")
              .eq("user_id", user.id)
              .eq("article_id", articleId)
              .maybeSingle();

          if (lookupError) throw lookupError;

          if (!existingBookmark) {
            const { error: bookmarkError } = await supabase
              .from("bookmarks")
              .insert({
                user_id: user.id,
                article_id: articleId,
              });

            if (bookmarkError) throw bookmarkError;
          }

          returnUrl.searchParams.delete("action");
          returnUrl.searchParams.delete("articleId");
        }

        const destination =
          returnUrl.pathname + returnUrl.search + returnUrl.hash;

        router.replace(destination || "/");
      } else {
        router.replace("/profile");
      }

      router.refresh();
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function closeLogin() {
    const params = new URLSearchParams(window.location.search);
    const returnUrl = getSafeReturnUrl(params.get("next"));

    if (returnUrl) {
      router.replace(
        returnUrl.pathname + returnUrl.search + returnUrl.hash
      );
    } else {
      router.replace("/");
    }
  }

  return (
    <main className="fixed inset-0 z-[2000] flex min-h-[100svh] items-center justify-center overflow-y-auto bg-black/65 px-4 py-5 backdrop-blur-md sm:px-6">

      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close login"
        onClick={closeLogin}
        className="absolute inset-0 cursor-default"
      />

      {/* Login popup */}
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-heading"
        className="relative z-10 my-auto w-full max-w-[470px] border-t-[5px] border-[#c82026] bg-[#f8f6ef] text-[#171717] shadow-[0_25px_90px_rgba(0,0,0,0.35)]"
      >

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#d8d3c9] px-5 py-4 sm:px-7">
          <Link
            href="/"
            className="text-[19px] font-black uppercase tracking-[-0.07em] sm:text-[22px]"
          >
            THE NEXT ANGLE<span className="text-[#c82026]">.</span>
          </Link>

          <button
            type="button"
            onClick={closeLogin}
            aria-label="Close login popup"
            className="flex h-9 w-9 items-center justify-center border border-[#d8d3c9] transition-colors hover:bg-[#c82026] hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        {/* Form content */}
        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <div className="mb-6">
            <p className="mb-3 flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#c82026]">
              <span className="h-[2px] w-5 bg-[#c82026]" />
              Reader Account / Sign In
            </p>

            <h1
              id="login-heading"
              className="text-4xl font-black uppercase leading-[0.95] tracking-[-0.055em] sm:text-[46px]"
            >
              Welcome
              <span className="block text-[#c82026]">Back.</span>
            </h1>

            <p className="mt-3 max-w-sm text-xs leading-5 text-[#625f58]">
              Sign in to access your saved stories, reading history and
              personal library.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[9px] font-black uppercase tracking-[0.16em]"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8a857c]"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full border border-[#d8d3c9] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#c82026]"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="text-[9px] font-black uppercase tracking-[0.16em]"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-[10px] font-bold text-[#c82026] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <LockKeyhole
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8a857c]"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full border border-[#d8d3c9] bg-white pl-11 pr-12 text-sm outline-none transition focus:border-[#c82026]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#777168] hover:text-[#c82026]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p
                role="alert"
                className="border-l-[3px] border-[#c82026] bg-[#fff0ed] px-3 py-3 text-xs leading-5 text-[#a51d22]"
              >
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 bg-[#171717] px-5 text-[10px] font-black uppercase tracking-[0.17em] text-white transition-colors hover:bg-[#c82026] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In To Your Account"}

              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Signup */}
          <div className="mt-6 border-t border-[#d8d3c9] pt-5 text-center">
            <p className="text-xs text-[#625f58]">
              New to The Next Angle?{" "}
              <Link
                href={`/signup${window.location.search}`}
                onClick={(event) => {
                  event.preventDefault();
                  router.push(`/signup${window.location.search}`);
                }}
                className="font-black text-[#c82026] hover:underline"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#d8d3c9] bg-[#efede5] px-5 py-3 sm:px-8">
          <p className="text-center text-[8px] font-bold uppercase tracking-[0.17em] text-[#8a857c]">
            Independent Journalism / See The Story Differently
          </p>
        </div>
      </section>
    </main>
  );
}
