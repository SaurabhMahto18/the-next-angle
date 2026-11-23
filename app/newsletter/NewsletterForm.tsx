"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "success" | "already" | "error";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail) || !consent) {
      setStatus("error");
      return;
    }

    setStatus("loading");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email: cleanEmail });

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
    } catch (error) {
      console.error("Newsletter subscription error:", error);
      setStatus("error");
    }
  }

  const message =
    status === "success"
      ? "You're subscribed. Welcome to The Next Angle."
      : status === "already"
        ? "This email is already subscribed."
        : status === "error"
          ? "Please enter a valid email address and accept the consent checkbox."
          : status === "loading"
            ? "Submitting your subscription..."
            : "No spam. Only meaningful stories and updates.";

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 flex-1">
          <label htmlFor="newsletter-email" className="sr-only">
            Enter your email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status !== "idle") setStatus("idle");
            }}
            placeholder="Enter your email address"
            aria-describedby="newsletter-message"
            aria-invalid={status === "error"}
            className="h-13 w-full border border-white/20 bg-white px-4 text-sm text-[#171717] outline-none transition-colors placeholder:text-black/40 focus:border-[#D52B2B] focus:ring-1 focus:ring-[#D52B2B]"
          />
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="group flex h-[52px] w-full shrink-0 items-center justify-center gap-3 bg-[#D52B2B] px-6 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[160px]"
        >
          <span>{status === "loading" ? "Subscribing..." : "Subscribe"}</span>
          <span
            aria-hidden="true"
            className="text-base leading-none transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
        </button>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => {
            setConsent(event.target.checked);
            if (status !== "idle") setStatus("idle");
          }}
          className="mt-1 h-4 w-4 shrink-0 accent-[#D52B2B]"
        />
        <span className="text-xs leading-6 text-white/65 sm:text-[13px]">
          I agree to receive emails and other content from The Next Angle. I
          understand that I may withdraw my consent at any time. You can review
          our{" "}
          <Link
            href="/privacy-policy"
            className="text-white underline underline-offset-2 transition-colors hover:text-[#F04A43]"
          >
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link
            href="/terms"
            className="text-white underline underline-offset-2 transition-colors hover:text-[#F04A43]"
          >
            Terms of Use
          </Link>{" "}
          for further information.
        </span>
      </label>

      <p
        id="newsletter-message"
        className={`mt-4 min-h-5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
          status === "success"
            ? "text-[#72D69A]"
            : status === "error"
              ? "text-[#F07878]"
              : status === "already"
                ? "text-white/65"
                : "text-white/45"
        }`}
        aria-live="polite"
        role={status === "error" ? "alert" : "status"}
      >
        {message}
      </p>
    </form>
  );
}
