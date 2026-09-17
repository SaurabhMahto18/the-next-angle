"use client";

import { FormEvent, useState } from "react";

import { createClient } from "@/lib/supabase/client";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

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

    setStatus("loading");
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email: cleanEmail });

      if (error) {
        if (error.code === "23505") {
          setStatus("success");
          setMessage(
            "You're already subscribed. Thanks for being here.",
          );
        } else {
          console.error("Newsletter subscription error:", error);
          setStatus("error");
          setMessage("Something went wrong. Please try again.");
        }

        return;
      }

      setStatus("success");
      setMessage("You're in. We'll bring you the next angle.");
      setEmail("");
    } catch (error) {
      console.error("Newsletter subscription error:", error);
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  const isLoading = status === "loading";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full"
    >
      <label
        htmlFor="newsletter-email"
        className="mb-2 block text-[10px] font-black uppercase tracking-[0.18em] text-white/50"
      >
        Email address
      </label>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          disabled={isLoading}
          aria-describedby="newsletter-message newsletter-note"
          className="min-h-12 min-w-0 flex-1 border border-white/15 bg-white px-4 text-sm text-[#0A0A0A] outline-none placeholder:text-[#999] focus:border-[#F22B2B] focus:ring-2 focus:ring-[#F22B2B]/30 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={isLoading}
          className="min-h-12 shrink-0 bg-[#F22B2B] px-6 text-[10px] font-black uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Joining..." : "Subscribe"}
        </button>
      </div>

      <div
        id="newsletter-message"
        role={status === "error" ? "alert" : "status"}
        aria-live="polite"
        className={`mt-4 min-h-5 text-xs leading-5 ${
          status === "error"
            ? "text-[#ff7777]"
            : status === "success"
              ? "text-[#9ee6a9]"
              : "text-white/50"
        }`}
      >
        {message}
      </div>

      <p
        id="newsletter-note"
        className="mt-2 text-[10px] leading-5 text-white/30"
      >
        By subscribing, you choose to receive newsletter emails from The Next
        Angle. You can unsubscribe at any time.
      </p>
    </form>
  );
}