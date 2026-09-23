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

  /*
   * -----------------------------------------
   * OPEN POPUP AFTER 2 SECONDS
   * -----------------------------------------
   *
   * No localStorage/sessionStorage.
   * Therefore popup appears again after every
   * fresh page load / refresh.
   */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 2000);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  function closePopup() {
    setOpen(false);
  }

  /*
   * -----------------------------------------
   * SUBMIT NEWSLETTER
   * -----------------------------------------
   */
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    /*
     * EMAIL VALIDATION
     */
    if (!cleanEmail) {
      setStatus("error");
      setMessage("Please enter your email address.");
      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    const supabase = createClient();

    /*
     * -----------------------------------------
     * CHECK IF EMAIL ALREADY EXISTS
     * -----------------------------------------
     */
    const {
      data: existingSubscriber,
      error: existingError,
    } = await supabase
      .from("newsletter_subscribers")
      .select("id, email, is_active")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (existingError) {
      console.error(
        "Newsletter subscriber check error:",
        existingError
      );

      setStatus("error");
      setMessage(
        "Something went wrong. Please try again."
      );

      return;
    }

    /*
     * -----------------------------------------
     * ALREADY SUBSCRIBED
     * -----------------------------------------
     *
     * Existing subscribers do NOT need to
     * subscribe again.
     */
    if (existingSubscriber) {
      setStatus("success");
      setMessage(
        "You're already subscribed. Thanks for being here."
      );

      return;
    }

    /*
     * -----------------------------------------
     * PRIVACY + TERMS CONSENT
     * -----------------------------------------
     */
    if (!privacyAccepted) {
      setStatus("error");
      setMessage(
        "Please accept the Privacy Policy and Terms & Conditions to subscribe."
      );

      return;
    }

    /*
     * -----------------------------------------
     * INSERT NEW SUBSCRIBER
     * -----------------------------------------
     */
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({
        email: cleanEmail,
        consent: true,
      });

    /*
     * -----------------------------------------
     * DATABASE ERROR
     * -----------------------------------------
     */
    if (error) {
      /*
       * Extra protection if two requests
       * happen at the same time.
       */
      if (error.code === "23505") {
        setStatus("success");
        setMessage(
          "You're already subscribed. Thanks for being here."
        );

        return;
      }

      console.error(
        "Newsletter subscription error:",
        error
      );

      setStatus("error");
      setMessage(
        "Something went wrong. Please try again."
      );

      return;
    }

    /*
     * -----------------------------------------
     * SUCCESS
     * -----------------------------------------
     */
    setStatus("success");
    setMessage(
      "You're in. We'll bring you the next angle."
    );

    setEmail("");
    setPrivacyAccepted(false);
  }

  /*
   * -----------------------------------------
   * POPUP CLOSED
   * -----------------------------------------
   */
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-[#0A0A0A]/70 px-3 py-4 backdrop-blur-[3px] sm:px-5 sm:py-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="newsletter-popup-title"
        className="relative my-auto w-full max-w-[880px] overflow-hidden border border-white/10 bg-[#F7F5F0] shadow-[0_25px_80px_rgba(0,0,0,0.35)] sm:shadow-[0_30px_100px_rgba(0,0,0,0.35)]"
      >
        {/* RED TOP LINE */}
        <div className="h-1 w-full bg-[#F22B2B]" />

        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={closePopup}
          aria-label="Close newsletter popup"
          className="absolute right-3 top-4 z-20 flex h-8 w-8 items-center justify-center border border-black/10 bg-[#F7F5F0] text-[#0A0A0A] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white sm:right-4 sm:top-5 sm:h-9 sm:w-9"
        >
          <X
            className="h-4 w-4"
            strokeWidth={1.8}
          />
        </button>

        <div className="grid md:grid-cols-[0.95fr_1.05fr]">

          {/* =====================================================
              DESKTOP EDITORIAL PANEL
          ====================================================== */}
          <div className="relative hidden overflow-hidden bg-[#0A0A0A] px-10 py-11 text-white md:block lg:px-12 lg:py-12">
            <div className="absolute right-0 top-0 h-full w-px bg-white/10" />

            <div className="absolute bottom-[-80px] left-[-60px] h-48 w-48 border border-white/5" />

            <div className="absolute bottom-[-110px] left-[-90px] h-64 w-64 border border-[#F22B2B]/10" />

            <div className="relative z-10 flex items-center gap-3">
              <span className="h-px w-8 bg-[#F22B2B]" />

              <span className="text-[9px] font-bold uppercase tracking-[0.28em] text-white/45">
                The Next Angle
              </span>
            </div>

            <div className="relative z-10 mt-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F22B2B]">
                Newsletter
              </p>

              <h2 className="mt-4 text-[42px] font-bold leading-[0.98] tracking-[-0.04em] text-white lg:text-[48px]">
                The story
                <br />
                beyond the
                <br />
                headline.
              </h2>
            </div>

            <p className="relative z-10 mt-7 max-w-[390px] text-sm leading-7 text-white/55">
              Get the stories that matter, the context
              behind them and the angle you may not
              have seen.
            </p>

            <div className="relative z-10 mt-10 flex items-center gap-3 border-t border-white/10 pt-5">
              <span className="h-1.5 w-1.5 bg-[#F22B2B]" />

              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/35">
                See the story differently.
              </span>
            </div>
          </div>

          {/* =====================================================
              MOBILE EDITORIAL HEADER
          ====================================================== */}
          <div className="bg-[#0A0A0A] px-5 pb-6 pt-7 text-white md:hidden">
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-[#F22B2B]" />

              <span className="text-[8px] font-bold uppercase tracking-[0.24em] text-white/45">
                The Next Angle · Newsletter
              </span>
            </div>

            <h2 className="mt-5 max-w-[300px] text-[30px] font-bold leading-[1] tracking-[-0.035em]">
              The story beyond the headline.
            </h2>

            <p className="mt-3 max-w-[330px] text-[12px] leading-5 text-white/55">
              Stories, context and perspectives worth knowing.
            </p>
          </div>

          {/* =====================================================
              FORM PANEL
          ====================================================== */}
          <div className="bg-[#F7F5F0] px-5 py-7 sm:px-8 sm:py-9 md:px-10 md:py-11 lg:px-12 lg:py-12">

            {/* =================================================
                SUCCESS STATE
            ================================================== */}
            {status === "success" ? (
              <div className="flex min-h-[250px] flex-col justify-center sm:min-h-[300px] md:min-h-[360px]">

                <div className="flex h-12 w-12 items-center justify-center bg-[#F22B2B] text-white sm:h-14 sm:w-14">
                  <Check
                    className="h-6 w-6"
                    strokeWidth={2}
                  />
                </div>

                <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B] sm:mt-7 sm:text-[10px]">
                  Subscription confirmed
                </p>

                <h3 className="mt-2 max-w-md text-2xl font-bold leading-tight tracking-[-0.03em] text-[#0A0A0A] sm:text-3xl">
                  {message.includes("already subscribed")
                    ? "You're already part of The Next Angle."
                    : "You're now part of The Next Angle."}
                </h3>

                <p className="mt-3 max-w-md text-xs leading-6 text-[#666666] sm:mt-4 sm:text-sm sm:leading-7">
                  {message}
                </p>

                <button
                  type="button"
                  onClick={closePopup}
                  className="group mt-6 flex h-11 w-full items-center justify-center gap-2 bg-[#0A0A0A] px-5 text-[9px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#F22B2B] sm:mt-8 sm:h-12 sm:text-[10px]"
                >
                  Continue Reading

                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            ) : (
              <div>

                {/* EMAIL ICON */}
                <div className="flex h-10 w-10 items-center justify-center border border-black/10 bg-white text-[#0A0A0A] sm:h-11 sm:w-11">
                  <Mail
                    className="h-4 w-4"
                    strokeWidth={1.7}
                  />
                </div>

                {/* LABEL */}
                <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B] sm:mt-7 sm:text-[10px]">
                  Stay informed
                </p>

                {/* TITLE */}
                <h3
                  id="newsletter-popup-title"
                  className="mt-2 max-w-md text-2xl font-bold leading-[1.05] tracking-[-0.035em] text-[#0A0A0A] sm:text-3xl md:text-[34px]"
                >
                  Get the next angle
                  <br />
                  in your inbox.
                </h3>

                {/* DESCRIPTION */}
                <p className="mt-3 max-w-md text-xs leading-6 text-[#666666] sm:mt-5 sm:text-sm sm:leading-7">
                  One thoughtful briefing of stories,
                  context and ideas worth knowing.
                </p>

                {/* =================================================
                    FORM
                ================================================== */}
                <form
                  onSubmit={handleSubmit}
                  className="mt-6 sm:mt-8"
                >
                  {/* EMAIL LABEL */}
                  <label
                    htmlFor="newsletter-popup-email"
                    className="mb-2 block text-[9px] font-bold uppercase tracking-[0.16em] text-[#444444]"
                  >
                    Email address
                  </label>

                  {/* EMAIL + BUTTON */}
                  <div className="flex flex-col gap-2 sm:flex-row">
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
                      className="h-11 w-full min-w-0 border border-black/15 bg-white px-3 text-sm text-[#0A0A0A] outline-none transition-colors placeholder:text-[#999999] focus:border-[#F22B2B] sm:h-12 sm:flex-1 sm:px-4"
                    />

                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="group flex h-11 w-full shrink-0 items-center justify-center gap-2 bg-[#0A0A0A] px-5 text-[9px] font-bold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60 sm:h-12 sm:w-auto sm:px-6 sm:text-[10px]"
                    >
                      {status === "loading"
                        ? "Checking..."
                        : "Subscribe"}

                      {status !== "loading" && (
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      )}
                    </button>
                  </div>

                  {/* =================================================
                      PRIVACY + TERMS CHECKBOX
                  ================================================== */}
                  <div className="mt-5 border-t border-black/10 pt-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={privacyAccepted}
                        onChange={(event) => {
                          setPrivacyAccepted(
                            event.target.checked
                          );

                          if (status === "error") {
                            setStatus("idle");
                            setMessage("");
                          }
                        }}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#F22B2B]"
                      />

                      <span className="text-[10px] leading-5 text-[#666666]">
                        I agree to the{" "}
                        <Link
                          href="/privacy-policy"
                          target="_blank"
                          className="font-bold text-[#0A0A0A] underline underline-offset-2 transition-colors hover:text-[#F22B2B]"
                        >
                          Privacy Policy
                        </Link>{" "}
                        and{" "}
                        <Link
                          href="/terms"
                          target="_blank"
                          className="font-bold text-[#0A0A0A] underline underline-offset-2 transition-colors hover:text-[#F22B2B]"
                        >
                          Terms & Conditions
                        </Link>
                        .
                      </span>
                    </label>
                  </div>

                  {/* ERROR MESSAGE */}
                  {status === "error" && message && (
                    <p className="mt-3 text-[11px] font-medium leading-5 text-[#F22B2B]">
                      {message}
                    </p>
                  )}
                </form>

                {/* FOOTNOTE */}
                <div className="mt-5 flex items-start gap-2 border-t border-black/10 pt-4 sm:mt-6 sm:gap-3 sm:pt-5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-[#F22B2B]" />

                  <p className="max-w-md text-[9px] leading-5 text-[#999999] sm:text-[10px]">
                    No noise. No unnecessary emails.
                    Just stories and perspectives from
                    The Next Angle.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* =====================================================
            BOTTOM BRAND BAR
        ====================================================== */}
        <div className="flex items-center justify-between gap-3 border-t border-black/10 bg-white px-4 py-2.5 sm:px-7 sm:py-3">
          <span className="text-[7px] font-bold uppercase tracking-[0.18em] text-black/30 sm:text-[8px] sm:tracking-[0.2em]">
            The Next Angle
          </span>

          <span className="text-right text-[7px] font-bold uppercase tracking-[0.12em] text-black/25 sm:text-[8px] sm:tracking-[0.16em]">
            Stories · Perspective
          </span>
        </div>
      </div>
    </div>
  );
}