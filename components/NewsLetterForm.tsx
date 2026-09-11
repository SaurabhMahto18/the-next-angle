"use client";

import { useState } from "react";
import { FiArrowRight, FiCheckCircle, FiAlertCircle } from "react-icons/fi";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !consent) return;

    setStatus("loading");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          consent,
        }),
      });

      if (!response.ok) {
        throw new Error("Subscription failed");
      }

      setStatus("success");
      setEmail("");
      setConsent(false);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            Enter your email address
          </label>

          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setStatus("idle");
            }}
            placeholder="Enter your email address"
            className="h-12 min-w-0 flex-1 border border-neutral-300 bg-white px-4 font-serif text-base text-black outline-none transition placeholder:text-neutral-500 focus:border-[#E10600]"
          />

          <button
            type="submit"
            disabled={status === "loading" || !consent}
            className="group inline-flex h-12 items-center justify-center gap-3 rounded-none border-0 bg-[#E10600] px-8 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors duration-300 hover:bg-[#BD0500] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "loading" ? "Submitting..." : "Subscribe"}

            {status !== "loading" && (
              <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            )}
          </button>
        </div>

        {/* Consent Checkbox */}
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              setStatus("idle");
            }}
            className="mt-1 h-4 w-4 shrink-0 accent-[#E10600]"
          />

          <span className="font-serif text-sm leading-5 text-neutral-700">
            I agree to receive emails and other content from The Next Angle. I
            understand that I may withdraw my consent at any time. You can
            review our{" "}
            <a
              href="/privacy-policy"
              className="underline transition-colors hover:text-[#E10600]"
            >
              Privacy Policy
            </a>{" "}
            and{" "}
            <a
              href="/terms"
              className="underline transition-colors hover:text-[#E10600]"
            >
              Terms of Use
            </a>{" "}
            for further information.
          </span>
        </label>
      </form>

      {/* Status Messages */}
      {status === "success" && (
        <p className="mt-4 flex items-center gap-2 text-sm text-green-700">
          <FiCheckCircle />
          Thank you. Please check your inbox to confirm your subscription.
        </p>
      )}

      {status === "error" && (
        <p className="mt-4 flex items-center gap-2 text-sm text-red-700">
          <FiAlertCircle />
          Something went wrong. Please try again.
        </p>
      )}

      <p className="mt-4 text-[10px] uppercase tracking-[0.12em] text-neutral-500">
        No spam. Only meaningful stories and updates.
      </p>
    </div>
  );
}