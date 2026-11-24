"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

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

    const supabase = createClient();

    const {
      data: existingSubscriber,
      error: existingError,
    } = await supabase
      .from("newsletter_subscribers")
      .select("id, email, is_active")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (existingError) {
      console.error("Newsletter subscriber check error:", existingError);
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
      return;
    }

    if (existingSubscriber) {
      setStatus("success");
      setMessage("You're already subscribed. Thanks for being here.");
      return;
    }

    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({
        email: cleanEmail,
        consent: true,
      });

    if (error) {
      if (error.code === "23505") {
        setStatus("success");
        setMessage("You're already subscribed. Thanks for being here.");
        return;
      }

      console.error("Newsletter subscription error:", error);
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
      return;
    }

    setStatus("success");
    setMessage("You're in. We'll bring you the next angle.");
    setEmail("");
    setPrivacyAccepted(false);
  }

  if (!open) return null;

  return (
    <aside
      aria-label="Newsletter subscription popup"
      className="fixed bottom-14 right-4 z-[9999] w-[calc(100vw-2rem)] max-w-[390px] animate-in slide-in-from-bottom-3 fade-in duration-300 sm:bottom-6 sm:right-6"
    >
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby="newsletter-popup-title"
        className="relative overflow-hidden border border-[#E2DED5] bg-[#F7F6F2] text-[#24262B] shadow-[0_12px_45px_rgba(0,0,0,0.22)]"
      >
        <div className="h-[3px] w-full bg-[#D52B2B]" />

        <div className="flex items-center justify-between border-b border-[#E7E4DC] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center bg-[#101114] text-white">
              <Mail size={14} />
            </span>
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#D52B2B]">
                The Next Angle
              </p>
              <p className="text-[11px] font-bold text-[#24262B]">
                The Daily Angle
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closePopup}
            aria-label="Close newsletter popup"
            className="flex h-8 w-8 items-center justify-center border border-[#DCD8CF] text-[#555B64] transition-colors hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white"
          >
            <X size={15} />
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {status === "success" ? (
            <div className="flex items-start gap-3 py-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#6F987B] text-white">
                <Check size={18} />
              </span>
              <div className="min-w-0">
                <h2 className="font-serif text-[19px] font-bold leading-tight">
                  You're on the list.
                </h2>
                <p className="mt-1 text-[12px] leading-5 text-[#68707A]">
                  {message}
                </p>
                <button
                  type="button"
                  onClick={closePopup}
                  className="mt-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#D52B2B] hover:text-[#24262B]"
                >
                  Continue reading <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">
                Stories. Context. Perspectives.
              </p>

              <h2
                id="newsletter-popup-title"
                className="mt-2 font-serif text-[22px] font-bold leading-[1.08] tracking-[-0.02em] text-[#17191D]"
              >
                Get the next angle in your inbox.
              </h2>

              <p className="mt-2 text-[12px] leading-[1.55] text-[#68707A]">
                A concise briefing of stories and ideas worth knowing. No noise.
              </p>

              <form onSubmit={handleSubmit} className="mt-4">
                <label
                  htmlFor="newsletter-popup-email"
                  className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#454B54]"
                >
                  Email address
                </label>

                <div className="flex min-w-0">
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
                    className="h-10 min-w-0 flex-1 border border-r-0 border-[#DCD8CF] bg-white px-3 text-[12px] text-[#24262B] outline-none placeholder:text-[#9A9EA5] focus:border-[#D52B2B]"
                  />
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="flex h-10 shrink-0 items-center gap-2 bg-[#D52B2B] px-3 text-[9px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#24262B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "loading" ? "..." : "Join"}
                    <ArrowRight size={13} />
                  </button>
                </div>

                <label className="mt-3 flex cursor-pointer items-start gap-2">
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
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#D52B2B]"
                  />
                  <span className="text-[10px] leading-[1.5] text-[#737984]">
                    I agree to the{" "}
                    <Link
                      href="/privacy-policy"
                      target="_blank"
                      className="font-semibold text-[#24262B] underline underline-offset-2 hover:text-[#D52B2B]"
                    >
                      Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/terms"
                      target="_blank"
                      className="font-semibold text-[#24262B] underline underline-offset-2 hover:text-[#D52B2B]"
                    >
                      Terms & Conditions
                    </Link>
                    .
                  </span>
                </label>

                {status === "error" && message && (
                  <p role="alert" className="mt-2 text-[10px] font-medium leading-4 text-[#C62828]">
                    {message}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E7E4DC] bg-white px-4 py-2">
          <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#9298A2]">
            Independent Journalism
          </span>
          <span className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#D52B2B]">
            The Next Angle
          </span>
        </div>
      </div>
    </aside>
  );
}
