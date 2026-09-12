"use client";

import { useState } from "react";
import {
  FiArrowRight,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

type FormStatus = "idle" | "loading" | "success" | "error";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !consent) {
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
          consent: true,
        }),
      });

      let result: {
        success?: boolean;
        error?: string;
        message?: string;
      } = {};

      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (!response.ok) {
        throw new Error(
          result.error ||
            "Subscription failed. Please try again."
        );
      }

      setStatus("success");
      setEmail("");
      setConsent(false);
      setErrorMessage("");
    } catch (error) {
      setStatus("error");

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  }

  function handleEmailChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    setEmail(event.target.value);
    setStatus("idle");
    setErrorMessage("");
  }

  function handleConsentChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    setConsent(event.target.checked);
    setStatus("idle");
    setErrorMessage("");
  }

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="w-full"
        noValidate={false}
      >
        {/* Email + Submit */}
        <div className="flex flex-col gap-3 lg:flex-row">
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
            required
            value={email}
            onChange={handleEmailChange}
            placeholder="Enter your email address"
            aria-invalid={status === "error"}
            aria-describedby="newsletter-message"
            className="h-12 min-w-0 flex-1 border border-neutral-300 bg-white px-4 font-serif text-base text-black outline-none transition placeholder:text-neutral-500 focus:border-[#E10600] focus:ring-1 focus:ring-[#E10600]"
          />

          <button
            type="submit"
            disabled={
              status === "loading" ||
              !email.trim() ||
              !consent
            }
            className="group inline-flex h-12 items-center justify-center gap-3 rounded-none border-0 bg-[#E10600] px-8 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors duration-300 hover:bg-[#BD0500] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "loading"
              ? "Submitting..."
              : "Subscribe"}

            {status !== "loading" && (
              <FiArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            )}
          </button>
        </div>

        {/* Consent Checkbox */}
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="consent"
            checked={consent}
            onChange={handleConsentChange}
            required
            className="mt-1 h-4 w-4 shrink-0 accent-[#E10600]"
          />

          <span className="font-serif text-sm leading-5 text-neutral-700">
            I agree to receive emails and other content from
            The Next Angle. I understand that I may withdraw
            my consent at any time. You can review our{" "}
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
      <div
        id="newsletter-message"
        aria-live="polite"
        aria-atomic="true"
      >
        {status === "success" && (
          <p className="mt-4 flex items-center gap-2 text-sm text-green-700">
            <FiCheckCircle
              className="shrink-0"
              aria-hidden="true"
            />

            <span>
              Thank you. Please check your inbox to confirm
              your subscription.
            </span>
          </p>
        )}

        {status === "error" && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 text-sm text-red-700"
          >
            <FiAlertCircle
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <span>
              {errorMessage ||
                "Something went wrong. Please try again."}
            </span>
          </p>
        )}
      </div>

      {/* Privacy Note */}
      <p className="mt-4 text-[10px] uppercase tracking-[0.12em] text-neutral-500">
        No spam. Only meaningful stories and updates.
      </p>
    </div>
  );
}

