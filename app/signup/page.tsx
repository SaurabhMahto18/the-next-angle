
"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  X,
  User,
  Mail,
  Lock,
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

export default function SignupPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loginHref, setLoginHref] = useState("/login");

  function closeSignup() {
    const params = new URLSearchParams(window.location.search);
    const returnUrl = getSafeReturnUrl(params.get("next"));

    if (returnUrl) {
      router.push(
        returnUrl.pathname + returnUrl.search + returnUrl.hash
      );
    } else {
      router.push("/");
    }
  }

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        closeSignup();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [loading]);

  async function finishSignupSession(userId: string) {
    const params = new URLSearchParams(window.location.search);
    const returnUrl = getSafeReturnUrl(params.get("next"));

    if (!returnUrl || !params.get("next")) {
      router.replace("/profile");
      router.refresh();
      return;
    }

    const action = returnUrl.searchParams.get("action");
    const articleId = returnUrl.searchParams.get("articleId");

    if (action === "bookmark" && articleId) {
      const { data: existingBookmark, error: lookupError } =
        await supabase
          .from("bookmarks")
          .select("id")
          .eq("user_id", userId)
          .eq("article_id", articleId)
          .maybeSingle();

      if (lookupError) throw lookupError;

      if (!existingBookmark) {
        const { error: bookmarkError } = await supabase
          .from("bookmarks")
          .insert({
            user_id: userId,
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
    router.refresh();
  }

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const nextValue = params.get("next");
    const safeReturnUrl = getSafeReturnUrl(nextValue);

    const safeNext = safeReturnUrl
      ? safeReturnUrl.pathname +
        safeReturnUrl.search +
        safeReturnUrl.hash
      : null;

    setLoginHref(
      safeNext
        ? `/login?next=${encodeURIComponent(safeNext)}`
        : "/login"
    );

    setLoading(true);

    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
          },
        },
      });

      if (signupError) throw signupError;

      if (data.session && data.user) {
        await finishSignupSession(data.user.id);
        return;
      }

      // Supabase may require email verification before creating a session.
      setSuccess(true);
    } catch (err) {
      console.error("Signup error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="fixed inset-0 z-[2000] flex min-h-[100svh] items-center justify-center overflow-y-auto bg-black/70 px-4 py-5 text-[#171717] backdrop-blur-md sm:px-6">
      {/* Background close layer */}
      <button
        type="button"
        aria-label="Close signup"
        onClick={closeSignup}
        disabled={loading}
        className="absolute inset-0 cursor-default disabled:pointer-events-none"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-title"
        className="relative z-10 my-auto w-full max-w-[470px] border-t-[5px] border-[#c82026] bg-[#f8f6ef] shadow-[0_25px_100px_rgba(0,0,0,0.35)]"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-black/10 px-5 py-4 sm:px-7">
          <Link
            href="/"
            className="font-serif text-[23px] font-black tracking-[-0.07em] sm:text-[26px]"
          >
            THE NEXT ANGLE<span className="text-[#c82026]">.</span>
          </Link>

          <button
            type="button"
            onClick={closeSignup}
            disabled={loading}
            aria-label="Close signup"
            className="flex h-9 w-9 items-center justify-center border border-black/15 transition hover:border-[#c82026] hover:bg-[#c82026] hover:text-white disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {success ? (
          <div className="px-6 py-9 sm:px-9 sm:py-10">
            <CheckCircle2 size={42} className="mb-6 text-green-700" />

            <p className="mb-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#c82026]">
              Reader Account / Verification
            </p>

            <h1
              id="signup-title"
              className="font-serif text-3xl font-bold tracking-[-0.05em] sm:text-[38px]"
            >
              Check your email.
            </h1>

            <p className="mt-4 text-[13px] leading-6 text-black/60">
              We have sent a verification link to{" "}
              <strong className="break-all text-black">
                {email.trim()}
              </strong>
              . Verify your email address to complete registration. Then
              sign in to continue.
            </p>

            <Link
              href={loginHref}
              className="mt-8 flex h-12 w-full items-center justify-center gap-2 bg-[#171717] px-5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white transition hover:bg-[#c82026]"
            >
              Go to login
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="px-6 py-7 sm:px-9 sm:py-8">
            <p className="mb-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#c82026]">
              Join Our Readers / The Next Angle
            </p>

            <h1
              id="signup-title"
              className="font-serif text-[36px] font-bold leading-none tracking-[-0.06em] sm:text-[42px]"
            >
              Create account.
            </h1>

            <p className="mt-3 text-[12px] leading-5 text-black/55">
              Save stories, track your reading and build your personal
              reading library.
            </p>

            <form onSubmit={handleSignup} className="mt-6 space-y-4">
              {/* Full name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-[9px] font-extrabold uppercase tracking-[0.15em]"
                >
                  Full name
                </label>

                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/35"
                  />
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={80}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="h-11 w-full border border-black/20 bg-white pl-10 pr-4 text-[13px] outline-none transition placeholder:text-black/30 focus:border-[#c82026]"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[9px] font-extrabold uppercase tracking-[0.15em]"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/35"
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full border border-black/20 bg-white pl-10 pr-4 text-[13px] outline-none transition placeholder:text-black/30 focus:border-[#c82026]"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[9px] font-extrabold uppercase tracking-[0.15em]"
                >
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/35"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="h-11 w-full border border-black/20 bg-white pl-10 pr-12 text-[13px] outline-none transition placeholder:text-black/30 focus:border-[#c82026]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-black/40 transition hover:text-[#c82026]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-[9px] font-extrabold uppercase tracking-[0.15em]"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/35"
                  />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="h-11 w-full border border-black/20 bg-white pl-10 pr-12 text-[13px] outline-none transition placeholder:text-black/30 focus:border-[#c82026]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((value) => !value)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-black/40 transition hover:text-[#c82026]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="border-l-2 border-[#c82026] bg-red-50 px-3 py-2.5 text-[12px] leading-5 text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#171717] px-5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white transition hover:bg-[#c82026] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create account"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="mt-6 border-t border-black/10 pt-5 text-center">
              <p className="text-[12px] text-black/55">
                Already have an account?{" "}
                <Link
                  href="/login"
                  onClick={(event) => {
                    event.preventDefault();
                    router.push(`/login${window.location.search}`);
                  }}
                  className="font-extrabold text-[#c82026] hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        )}

        <div className="border-t border-black/10 px-6 py-3 text-center">
          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-black/35">
            Independent Journalism / See The Story Differently
          </p>
        </div>
      </section>
    </main>
  );
}
