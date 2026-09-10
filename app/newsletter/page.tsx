"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import { createClient } from "@/lib/supabase/client";

export default function NewsletterPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail) {
      setStatus("error");
      setMessage(
        "Please enter your email address."
      );
      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setStatus("error");
      setMessage(
        "Please enter a valid email address."
      );
      return;
    }

    setStatus("loading");
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({
        email: cleanEmail,
      });

    if (error) {
      if (
        error.code === "23505"
      ) {
        setStatus("success");
        setMessage(
          "You're already subscribed. Thanks for being here."
        );
      } else {
        console.error(
          "Newsletter subscription error:",
          error
        );

        setStatus("error");
        setMessage(
          "Something went wrong. Please try again."
        );
      }

      return;
    }

    setStatus("success");
    setMessage(
      "You're in. We'll bring you the next angle."
    );

    setEmail("");
  }

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =====================================
          HERO
      ====================================== */}

      <section className="border-b border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

          <Reveal>
            <div className="max-w-5xl">

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                The Next Angle · Newsletter
              </p>

              <h1 className="text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl lg:text-8xl">
                Your inbox.
                <br />
                A better angle.
              </h1>

              <p className="mt-8 max-w-3xl text-xl leading-9 text-[#666666] sm:text-2xl">
                One thoughtful briefing. The stories
                worth knowing, the context worth
                understanding and the questions worth
                asking next.
              </p>

            </div>
          </Reveal>

        </div>
      </section>

      {/* =====================================
          SIGNUP
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr] lg:gap-20">

          {/* LEFT */}

          <Reveal>
            <div className="max-w-2xl">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Get The Angle
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Stay curious.
                <br />
                Stay informed.
              </h2>

              <p className="mt-6 text-base leading-8 text-[#666666]">
                No endless stream of notifications.
                No unnecessary noise. Just stories
                selected for their ability to help you
                understand something better.
              </p>

              <div className="mt-8 space-y-4">

                {[
                  "Important stories, without the noise.",
                  "Context and perspective behind the headline.",
                  "Ideas and questions worth taking further.",
                ].map((item, index) => (
                  <div
                    key={item}
                    className="flex gap-4 border-t border-black/10 pt-4"
                  >
                    <span className="text-xs font-semibold text-[#F22B2B]">
                      0{index + 1}
                    </span>

                    <p className="text-sm leading-6 text-[#333333]">
                      {item}
                    </p>
                  </div>
                ))}

              </div>

            </div>
          </Reveal>

          {/* FORM */}

          <Reveal delay={0.08}>
            <div className="border border-black/10 bg-white p-7 sm:p-10">

              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#666666]">
                Free Newsletter
              </p>

              <h2 className="mt-4 text-2xl font-bold tracking-tight">
                Get the next angle in your inbox.
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#666666]">
                Enter your email below to subscribe.
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-8"
              >

                <label
                  htmlFor="newsletter-email"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Email address
                </label>

                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={
                    status === "loading"
                  }
                  className="h-14 w-full border border-black/15 bg-[#F7F5F0] px-4 text-sm outline-none transition-colors placeholder:text-[#999999] focus:border-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                  type="submit"
                  disabled={
                    status === "loading"
                  }
                  className="mt-3 h-14 w-full border border-[#0A0A0A] bg-[#0A0A0A] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "loading"
                    ? "Subscribing..."
                    : "Subscribe →"}
                </button>

              </form>

              {/* MESSAGE */}

              {message && (
                <div
                  className={`mt-5 border-l-2 px-4 py-3 text-sm leading-6 ${
                    status === "success"
                      ? "border-[#0A0A0A] text-[#333333]"
                      : "border-[#F22B2B] text-[#F22B2B]"
                  }`}
                >
                  {message}
                </div>
              )}

              <p className="mt-6 text-xs leading-5 text-[#999999]">
                By subscribing, you agree to receive
                emails from The Next Angle. You can
                unsubscribe at any time.
              </p>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          WHAT YOU'LL GET
      ====================================== */}

      <section className="border-y border-black/10 bg-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

          <Reveal>
            <div className="mb-12 max-w-3xl">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Inside The Newsletter
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                More than a collection of links.
              </h2>

            </div>
          </Reveal>

          <div className="grid border-l border-t border-black/10 md:grid-cols-3">

            {[
              {
                number: "01",
                title: "The Story",
                text: "The important development you should know about.",
              },
              {
                number: "02",
                title: "The Context",
                text: "The background and perspective that makes it easier to understand.",
              },
              {
                number: "03",
                title: "What's Next",
                text: "The implications, possibilities and questions that come next.",
              },
            ].map((item, index) => (
              <Reveal
                key={item.number}
                delay={index * 0.05}
              >
                <div className="min-h-[240px] border-b border-r border-black/10 p-8 lg:p-10">

                  <span className="text-sm font-semibold text-[#F22B2B]">
                    {item.number}
                  </span>

                  <h3 className="mt-8 text-2xl font-bold tracking-tight">
                    {item.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#666666]">
                    {item.text}
                  </p>

                </div>
              </Reveal>
            ))}

          </div>

        </div>

      </section>

      {/* =====================================
          PRIVACY / TRUST
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

        <Reveal>
          <div className="mx-auto max-w-3xl text-center">

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
              No Noise
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              We respect your inbox.
            </h2>

            <p className="mt-5 text-base leading-8 text-[#666666]">
              The goal is to make your inbox more
              useful, not more crowded. We won't
              pretend every story deserves your
              attention.
            </p>

            <p className="mt-5 text-sm leading-7 text-[#999999]">
              You can unsubscribe whenever you want.
            </p>

          </div>
        </Reveal>

      </section>

      {/* =====================================
          FINAL CTA
      ====================================== */}

      <section className="border-t border-black/10 bg-[#0A0A0A] text-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

          <Reveal>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-3xl">

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                  the next angle.
                </p>

                <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                  See the story differently.
                </h2>

              </div>

              <div className="flex flex-wrap gap-3">

                <Link
                  href="/latest"
                  className="border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Latest Stories →
                </Link>

                <Link
                  href="/daily-angle"
                  className="border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                  Daily Angle →
                </Link>

              </div>

            </div>
          </Reveal>

        </div>

      </section>

    </main>
  );
}