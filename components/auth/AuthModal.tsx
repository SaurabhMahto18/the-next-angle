
"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  X,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  initialMode?: "login" | "signup";
};

export default function AuthModal({
  open,
  onClose,
  initialMode = "login",
}: AuthModalProps) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError("");
      setSuccess(false);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  function changeMode(nextMode: "login" | "signup") {
    setMode(nextMode);
    setError("");
    setSuccess(false);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please enter your name.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "login") {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });

        if (loginError) throw loginError;

        onClose();
        router.refresh();
      } else {
        const { data, error: signupError } =
          await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: {
              data: {
                full_name: name.trim(),
              },
            },
          });

        if (signupError) throw signupError;

        if (data.session) {
          onClose();
          router.refresh();
        } else {
          setSuccess(true);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative max-h-[90dvh] w-full max-w-[430px] overflow-y-auto border border-black bg-white p-6 shadow-2xl sm:p-9"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label="Close popup"
          className="absolute right-4 top-4 z-10 text-gray-500 transition hover:text-red-600 disabled:opacity-40"
        >
          <X size={22} />
        </button>

        {/* Actual Brand Logo */}
        <div className="mb-7">
          <Image
            src="/logo/logo.png"
            alt="The Next Angle"
            width={300}
            height={75}
            priority
            className="h-auto w-[190px] object-contain object-left"
          />
        </div>

        {success ? (
          <div className="py-5">
            <CheckCircle2
              size={42}
              className="mb-5 text-green-600"
            />

            <h2 className="text-2xl font-black tracking-tight">
              Verify Your Email
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              We sent a verification link to{" "}
              <strong className="text-black">{email}</strong>.
              Verify your email to complete registration.
            </p>

            <button
              type="button"
              onClick={() => changeMode("login")}
              className="mt-7 h-12 w-full bg-black text-sm font-bold uppercase tracking-wider text-white transition hover:bg-red-600"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-red-600">
              Reader Account
            </p>

            <h2
              id="auth-modal-title"
              className="text-3xl font-black tracking-tight"
            >
              {mode === "login"
                ? "Welcome Back."
                : "Create Account."}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {mode === "login"
                ? "Sign in to save stories and access your reading library."
                : "Join The Next Angle and build your personal reading library."}
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-4"
            >
              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-2 block text-xs font-bold uppercase"
                  >
                    Full Name
                  </label>

                  <input
                    id="auth-name"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="h-11 w-full border border-gray-300 px-3 text-sm outline-none transition focus:border-black"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-2 block text-xs font-bold uppercase"
                >
                  Email Address
                </label>

                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full border border-gray-300 px-3 text-sm outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-2 block text-xs font-bold uppercase"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "signup" ? 8 : undefined}
                    autoComplete={
                      mode === "login"
                        ? "current-password"
                        : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full border border-gray-300 px-3 pr-11 text-sm outline-none transition focus:border-black"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-2 block text-xs font-bold uppercase"
                  >
                    Confirm Password
                  </label>

                  <input
                    id="auth-confirm-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    placeholder="Confirm your password"
                    className="h-11 w-full border border-gray-300 px-3 text-sm outline-none transition focus:border-black"
                  />
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="border-l-2 border-red-600 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 bg-black text-sm font-bold uppercase tracking-wider text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}

                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="mt-6 border-t border-gray-200 pt-5 text-center text-sm">
              {mode === "login" ? (
                <p className="text-gray-600">
                  New reader?{" "}
                  <button
                    type="button"
                    onClick={() => changeMode("signup")}
                    className="font-bold text-red-600 hover:underline"
                  >
                    Create Account
                  </button>
                </p>
              ) : (
                <p className="text-gray-600">
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => changeMode("login")}
                    className="font-bold text-red-600 hover:underline"
                  >
                    Sign In
                  </button>
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
