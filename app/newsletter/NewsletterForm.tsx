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

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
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

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setStatus("error");
      return;
    }

    setStatus("loading");

    try {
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

        console.error(
          "Newsletter subscription error:",
          error
        );

        setStatus("error");
        return;
      }

      setEmail("");
      setConsent(false);
      setStatus("success");
    } catch (error) {
      console.error(
        "Newsletter subscription error:",
        error
      );

      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full"
    >
      {/* =====================================================
          EMAIL + BUTTON
      ====================================================== */}

      <div className="flex flex-col gap-3 sm:flex-row sm:gap-3">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="newsletter-email"
            className="sr-only"
          >
            Enter your email address
          </label>

          <input
            id="newsletter-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);

              if (status !== "idle") {
                setStatus("idle");
              }
            }}
            placeholder="Enter your email address"
            aria-describedby="newsletter-message"
            className="h-14 w-full border border-[#D0CCC4] bg-white px-4 font-serif text-[15px] text-[#0A0A0A] outline-none placeholder:text-[#555] transition-colors duration-200 focus:border-[#0A0A0A]"
          />
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="group flex h-14 w-full shrink-0 items-center justify-center gap-4 bg-[#F22B2B] px-7 text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-colors duration-200 hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[175px]"
        >
          <span>
            {status === "loading"
              ? "SUBSCRIBING..."
              : "SUBSCRIBE"}
          </span>

          <span
            aria-hidden="true"
            className="text-lg leading-none transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </button>
      </div>

      {/* =====================================================
          CONSENT
      ====================================================== */}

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

        <span className="font-serif text-[13px] leading-5 text-white sm:text-[14px] sm:leading-6">
          I agree to receive emails and other content from
          The Next Angle. I understand that I may withdraw
          my consent at any time. You can review our{" "}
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

           {status === "idle" && (
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/55 mt-2">
                  No spam. Only meaningful stories and updates.
                </p>
              )}
        </span>
      </label>

      {/* =====================================================
          MESSAGE
      ====================================================== */}

      <div
        id="newsletter-message"
        className="mt-4 min-h-[20px]"
        aria-live="polite"
      >
        {status === "success" && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#16803C]">
            You&apos;re subscribed. Welcome to The Next
            Angle.
          </p>
        )}

        {status === "already" && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-black/55">
            This email is already subscribed.
          </p>
        )}

        {status === "error" && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#F22B2B]">
            Please enter a valid email and accept the
            consent checkbox.
          </p>
        )}

        {status === "idle" && (
          <p className="text-[10px] uppercase tracking-[0.2em] text-black/45">
            No spam. Only meaningful stories and updates.
          </p>
        )}
      </div>
    </form>
  );
}