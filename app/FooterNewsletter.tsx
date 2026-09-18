"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

type Status =
  | "idle"
  | "loading"
  | "success"
  | "already"
  | "error";

export default function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setStatus("error");
      return;
    }

    if (!consent) {
      setStatus("error");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setStatus("error");
      return;
    }

    setStatus("loading");

    const supabase = createClient();

    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({
        email: cleanEmail,
      });

    if (error) {
      if (error.code === "23505") {
        setStatus("already");
        return;
      }

      console.error("Newsletter subscription error:", error);
      setStatus("error");
      return;
    }

    setEmail("");
    setConsent(false);
    setStatus("success");
  }

  return (
    <section
      aria-labelledby="footer-newsletter-title"
      className="border-b border-[#D8D4CC] bg-[#F7F5F0] text-[#0A0A0A]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-14">
        <div className="grid gap-7 lg:grid-cols-[0.9fr_1.6fr] lg:items-start lg:gap-14">

          {/* =================================================
              NEWSLETTER INTRO
          ================================================== */}

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#F22B2B]">
              The Daily Angle
            </p>

            <h2
              id="footer-newsletter-title"
              className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl"
            >
              Stay informed.
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-black/55">
              Meaningful stories, fresh perspectives and important updates,
              delivered when they matter.
            </p>
          </div>

          {/* =================================================
              NEWSLETTER FORM
          ================================================== */}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="min-w-0"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">

              {/* EMAIL */}

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="footer-newsletter-email"
                  className="sr-only"
                >
                  Enter your email address
                </label>

                <input
                  id="footer-newsletter-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);

                    if (status !== "idle") {
                      setStatus("idle");
                    }
                  }}
                  aria-describedby="footer-newsletter-note"
                  className="h-14 w-full border border-[#D2CEC6] bg-white px-4 text-[15px] text-[#0A0A0A] outline-none placeholder:text-[#555] transition-colors duration-200 focus:border-[#0A0A0A]"
                />
              </div>

              {/* SUBSCRIBE */}

              <button
                type="submit"
                disabled={status === "loading"}
                className="group flex h-14 shrink-0 items-center justify-center gap-4 bg-[#F22B2B] px-7 text-[12px] font-bold uppercase tracking-[0.16em] text-white transition-colors duration-200 hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[190px]"
              >
                <span>
                  {status === "loading"
                    ? "SUBSCRIBING..."
                    : "SUBSCRIBE"}
                </span>

                <span
                  className="text-lg leading-none transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </button>
            </div>

            {/* =================================================
                CONSENT
            ================================================== */}

            <label className="mt-5 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => {
                  setConsent(event.target.checked);

                  if (status !== "idle") {
                    setStatus("idle");
                  }
                }}
                className="mt-1 h-4 w-4 shrink-0 accent-[#F22B2B]"
              />

              <span className="text-[13px] leading-5 text-black/75">
                I agree to receive emails and other content from The Next
                Angle. I understand that I may withdraw my consent at any
                time. You can review our{" "}
                <Link
                  href="/privacy-policy"
                  className="underline underline-offset-2 transition-colors hover:text-[#F22B2B]"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/terms"
                  className="underline underline-offset-2 transition-colors hover:text-[#F22B2B]"
                >
                  Terms of Use
                </Link>{" "}
                for further information.
              </span>
            </label>

            {/* =================================================
                STATUS
            ================================================== */}

            <div
              id="footer-newsletter-note"
              className="mt-4 min-h-[20px]"
              aria-live="polite"
            >
              {status === "success" && (
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#16803C]">
                  You&apos;re subscribed. Welcome to The Next Angle.
                </p>
              )}

              {status === "already" && (
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/60">
                  This email is already subscribed.
                </p>
              )}

              {status === "error" && (
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F22B2B]">
                  Please enter a valid email and accept the consent checkbox.
                </p>
              )}

              {status === "idle" && (
                <p className="text-[10px] uppercase tracking-[0.2em] text-black/45">
                  No spam. Only meaningful stories and updates.
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}