"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "success" | "error";

const POPUP_SHOWN_KEY = "tna_newsletter_popup_shown_at";
const SUBSCRIBED_KEY = "tna_newsletter_subscribed_at";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const ONE_YEAR = 365 * 24 * 60 * 60 * 1000;

function hasRecentTimestamp(key: string, duration: number): boolean {
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 && Date.now() - value < duration;
  } catch {
    // If storage is unavailable, allow the popup rather than breaking the page.
    return false;
  }
}

function saveTimestamp(key: string): void {
  try {
    window.localStorage.setItem(key, String(Date.now()));
  } catch {
    // The popup still works when browser storage is disabled.
  }
}

export default function NewsletterPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (
      hasRecentTimestamp(SUBSCRIBED_KEY, ONE_YEAR) ||
      hasRecentTimestamp(POPUP_SHOWN_KEY, SEVEN_DAYS)
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      // Save the timestamp when the popup is actually shown, not on page load.
      saveTimestamp(POPUP_SHOWN_KEY);
      setOpen(true);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function closePopup() {
    setOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setStatus("error");
      setMessage("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(cleanEmail)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!privacyAccepted) {
      setStatus("error");
      setMessage("Please accept the Privacy Policy and Terms & Conditions.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.from("newsletter_subscribers").insert({
        email: cleanEmail,
        consent: true,
      });

      if (error) {
        // A unique constraint on the email column prevents duplicate subscribers.
        if (error.code === "23505") {
          saveTimestamp(SUBSCRIBED_KEY);
          setStatus("success");
          setMessage("You're already subscribed. Thanks for being here.");
          return;
        }

        console.error("Newsletter subscription error:", error);
        setStatus("error");
        setMessage("Something went wrong. Please try again in a moment.");
        return;
      }

      saveTimestamp(SUBSCRIBED_KEY);
      setStatus("success");
      setMessage("You're in. We'll bring you the next angle.");
      setEmail("");
      setPrivacyAccepted(false);
    } catch (error) {
      console.error("Newsletter subscription failed:", error);
      setStatus("error");
      setMessage("Something went wrong. Please try again in a moment.");
    }
  }

  if (!open) return null;

  return (
    <aside
      aria-label="The Daily Angle newsletter"
      className="fixed bottom-4 right-4 z-[9999] w-[calc(100vw-2rem)] max-w-[410px] motion-safe:animate-in motion-safe:slide-in-from-bottom-4 motion-safe:fade-in motion-safe:duration-300 sm:bottom-6 sm:right-6"
    >
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby="newsletter-popup-title"
        aria-describedby="newsletter-popup-description"
        className="relative overflow-hidden border border-[#E7E2D8] bg-[#FAF9F6] text-[#17191D] shadow-[0_18px_60px_rgba(20,20,20,0.24)]"
      >
        <div className="h-1 w-full bg-[#D52B2B]" />

        <header className="flex items-center justify-between border-b border-[#EAE6DE] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-[#17191D] text-white">
              <Mail size={17} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#D52B2B]">
                The Next Angle
              </p>
              <p className="mt-0.5 text-xs font-bold tracking-wide text-[#292C32]">
                The Daily Angle
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closePopup}
            aria-label="Close newsletter popup"
            className="flex h-9 w-9 items-center justify-center border border-[#DED9CF] text-[#555B64] transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D52B2B] focus-visible:ring-offset-2"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </header>

        <div className="p-5 sm:p-6">
          {status === "success" ? (
            <div className="flex items-start gap-3 py-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#E5EFE7] text-[#34734A]">
                <Check size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="newsletter-popup-title"
                  className="text-[25px] font-extrabold leading-[1.08] tracking-[-0.045em] text-[#17191D]"
                >
                  You're on the list.
                </h2>
                <p
                  id="newsletter-popup-description"
                  className="mt-2 text-sm leading-6 text-[#626A75]"
                  aria-live="polite"
                >
                  {message}
                </p>
                <button
                  type="button"
                  onClick={closePopup}
                  className="mt-4 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#D52B2B] transition-colors hover:text-[#17191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D52B2B]"
                >
                  Continue reading <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-[#D52B2B]">
                Stories. Ideas. Perspectives.
              </p>

              <h2
                id="newsletter-popup-title"
                className="mt-2 max-w-[340px] text-[27px] font-extrabold leading-[1.04] tracking-[-0.05em] text-[#17191D] sm:text-[30px]"
              >
                Get smarter about what's happening.
              </h2>

              <p
                id="newsletter-popup-description"
                className="mt-3 max-w-[340px] text-[13px] leading-[1.65] text-[#626A75]"
              >
                A thoughtful briefing of the stories that matter, delivered straight to your inbox. No noise. Just perspective.
              </p>

              <form onSubmit={handleSubmit} className="mt-5">
                <label
                  htmlFor="newsletter-popup-email"
                  className="mb-2 block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#343941]"
                >
                  Email address
                </label>

                <input
                  id="newsletter-popup-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== "idle") {
                      setStatus("idle");
                      setMessage("");
                    }
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  maxLength={254}
                  className="h-12 w-full rounded-md border border-[#DCD8CF] bg-white px-4 text-sm text-[#24262B] outline-none transition-colors placeholder:text-[#9A9EA5] focus:border-[#D52B2B] focus:ring-2 focus:ring-[#D52B2B]/15"
                />

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#D52B2B] px-4 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#17191D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D52B2B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "loading" ? "Subscribing..." : "Subscribe to The Daily Angle"}
                  {status !== "loading" && <ArrowRight size={15} aria-hidden="true" />}
                </button>

                <label className="mt-4 flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(event) => {
                      setPrivacyAccepted(event.target.checked);
                      if (status === "error") {
                        setStatus("idle");
                        setMessage("");
                      }
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#D52B2B]"
                  />
                  <span className="text-[11px] leading-[1.55] text-[#737984]">
                    I agree to the{" "}
                    <Link
                      href="/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#292C32] underline underline-offset-2 hover:text-[#D52B2B]"
                    >
                      Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#292C32] underline underline-offset-2 hover:text-[#D52B2B]"
                    >
                      Terms & Conditions
                    </Link>
                    .
                  </span>
                </label>

                {status === "error" && message && (
                  <p role="alert" className="mt-3 text-xs font-semibold leading-5 text-[#B42318]">
                    {message}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-[#EAE6DE] bg-white/70 px-5 py-3">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#9298A2]">
            Independent Journalism
          </span>
          <span className="text-[9px] font-extrabold uppercase tracking-[0.11em] text-[#D52B2B]">
            The Next Angle
          </span>
        </footer>
      </section>
    </aside>
  );
}
