"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import Reveal from "@/app/Reveal";

const contactAreas = [
  {
    number: "01",
    title: "Editorial",
    text: "Questions about our reporting, coverage, published stories or editorial decisions.",
  },
  {
    number: "02",
    title: "Story Tips",
    text: "Have a story, document, lead or development that deserves a closer look?",
  },
  {
    number: "03",
    title: "Corrections",
    text: "Found a factual error in one of our stories? Send us the specific detail and source.",
  },
  {
    number: "04",
    title: "Partnerships",
    text: "For collaborations, media enquiries, partnerships and professional proposals.",
  },
];

export default function ContactPage() {
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setStatus("sending");

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Something went wrong");
      }

      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="bg-[#F7F5F0] text-[#0A0A0A]">
      {/* TOP BAR */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="flex min-h-[52px] items-center justify-between border-b border-black/10">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#777]">
              The Next Angle
            </p>

            <Link
              href="/"
              className="text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-[#F22B2B]"
            >
              Back to Home →
            </Link>
          </div>

          {/* HERO */}
          <Reveal>
            <div className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-24 lg:py-24">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#F22B2B]">
                  Contact / The Newsroom
                </p>

                <h1 className="mt-5 max-w-5xl text-5xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl lg:text-8xl">
                  Contact Us
                </h1>

                <p className="mt-7 max-w-2xl text-base leading-7 text-[#555] sm:text-lg sm:leading-8">
                  Have a story to share, a correction to flag, or a question
                  about our journalism? Get in touch with The Next Angle.
                </p>

                <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#777]">
                  <span>Editorial Desk</span>
                  <span>Story Tips</span>
                  <span>Reader Feedback</span>
                </div>
              </div>

              <div className="border-l border-black/10 pl-6 lg:self-end">
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B]">
                  Newsroom contact
                </p>

                <p className="mt-4 text-sm leading-7 text-[#555]">
                  The most useful messages are specific. Tell us what happened,
                  why it matters and, where possible, include supporting
                  sources or documents.
                </p>

                <div className="mt-6 border-t border-black/10 pt-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999]">
                    General email
                  </p>

                  <a
                    href="mailto:hello.thenextangle@gmail.com"
                    className="mt-2 block text-sm font-bold transition-colors hover:text-[#F22B2B]"
                  >
                    hello.thenextangle@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* BLACK STATEMENT */}
      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-20">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                From our readers
              </p>

              <div>
                <h2 className="max-w-4xl text-3xl font-black leading-[1.05] tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                  Sometimes the next angle starts with a message.
                </h2>

                <p className="mt-6 max-w-3xl text-sm leading-7 text-white/60 sm:text-base sm:leading-8">
                  Readers, sources and communities can help us understand what
                  deserves a closer look. A message can point us towards a
                  document, a correction, a new development or a story that
                  needs more context.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CONTACT TYPES */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-18 lg:px-10 lg:py-20">
          <Reveal>
            <div className="mb-9 max-w-3xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                Get in touch
              </p>

              <h2 className="mt-4 text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">
                What would you like to contact us about?
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#666]">
                Select the category that best describes your message. You can
                also use the form below for general enquiries.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {contactAreas.map((item) => (
              <Reveal key={item.number}>
                <div className="group min-h-[235px] border border-black/10 bg-white p-6 transition-all duration-300 hover:bg-[#0A0A0A] hover:text-white sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black tracking-[0.18em] text-[#F22B2B]">
                      {item.number}
                    </span>

                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#aaa]">
                      Contact
                    </span>
                  </div>

                  <h3 className="mt-12 text-xl font-black tracking-[-0.025em] sm:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-4 text-sm leading-6 text-[#666] group-hover:text-white/60">
                    {item.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FORM AREA */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-[0.78fr_1.22fr]">
            {/* LEFT INFO */}
            <div className="border-b border-black/10 py-14 sm:py-16 lg:border-b-0 lg:border-r lg:py-20 lg:pr-16">
              <Reveal>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                  Send a message
                </p>

                <h2 className="mt-4 max-w-xl text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">
                  Tell the newsroom what you know.
                </h2>

                <p className="mt-5 max-w-lg text-sm leading-7 text-[#555] sm:text-base sm:leading-8">
                  Give us enough context to understand your message. If you
                  are reporting an error or sharing a story tip, supporting
                  sources are especially useful.
                </p>

                <div className="mt-10 border-t border-black/10 pt-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#777]">
                    Direct email
                  </p>

                  <a
                    href="mailto:hello.thenextangle@gmail.com"
                    className="mt-3 block break-all text-base font-bold transition-colors hover:text-[#F22B2B]"
                  >
                    hello.thenextangle@gmail.com
                  </a>
                </div>

                <div className="mt-8 border-t border-black/10 pt-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#777]">
                    Before sending
                  </p>

                  <div className="mt-5 space-y-4">
                    <div className="flex gap-4">
                      <span className="text-[10px] font-black text-[#F22B2B]">
                        01
                      </span>
                      <p className="text-sm leading-6 text-[#666]">
                        Be specific about the story or issue.
                      </p>
                    </div>

                    <div className="flex gap-4">
                      <span className="text-[10px] font-black text-[#F22B2B]">
                        02
                      </span>
                      <p className="text-sm leading-6 text-[#666]">
                        Include reliable sources where relevant.
                      </p>
                    </div>

                    <div className="flex gap-4">
                      <span className="text-[10px] font-black text-[#F22B2B]">
                        03
                      </span>
                      <p className="text-sm leading-6 text-[#666]">
                        Avoid sending highly sensitive information through a
                        normal web form.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* FORM */}
            <div className="py-14 sm:py-16 lg:py-20 lg:pl-16">
              <Reveal>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* NAME + EMAIL */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#555]"
                      >
                        Your name
                      </label>

                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Your name"
                        className="mt-3 h-14 w-full border border-black/15 bg-white px-4 text-sm outline-none transition-colors placeholder:text-[#999] focus:border-[#F22B2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#555]"
                      >
                        Email address
                      </label>

                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        className="mt-3 h-14 w-full border border-black/15 bg-white px-4 text-sm outline-none transition-colors placeholder:text-[#999] focus:border-[#F22B2B]"
                      />
                    </div>
                  </div>

                  {/* CATEGORY */}
                  <div>
                    <label
                      htmlFor="category"
                      className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#555]"
                    >
                      Enquiry type
                    </label>

                    <select
                      id="category"
                      name="category"
                      required
                      defaultValue=""
                      className="mt-3 h-14 w-full border border-black/15 bg-white px-4 text-sm outline-none transition-colors focus:border-[#F22B2B]"
                    >
                      <option value="" disabled>
                        Select an enquiry type
                      </option>

                      <option value="Editorial enquiry">
                        Editorial enquiry
                      </option>

                      <option value="Story tip">Story tip</option>

                      <option value="Correction">Correction</option>

                      <option value="Reader feedback">
                        Reader feedback
                      </option>

                      <option value="Partnership / Business">
                        Partnership / Business
                      </option>

                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* SUBJECT */}
                  <div>
                    <label
                      htmlFor="subject"
                      className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#555]"
                    >
                      Subject
                    </label>

                    <input
                      id="subject"
                      name="subject"
                      type="text"
                      required
                      placeholder="What is this message about?"
                      className="mt-3 h-14 w-full border border-black/15 bg-white px-4 text-sm outline-none transition-colors placeholder:text-[#999] focus:border-[#F22B2B]"
                    />
                  </div>

                  {/* MESSAGE */}
                  <div>
                    <label
                      htmlFor="message"
                      className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#555]"
                    >
                      Message
                    </label>

                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={8}
                      placeholder="Write your message here..."
                      className="mt-3 min-h-[190px] w-full resize-y border border-black/15 bg-white px-4 py-4 text-sm leading-7 outline-none transition-colors placeholder:text-[#999] focus:border-[#F22B2B]"
                    />
                  </div>

                  {/* HONEYPOT */}
                  <div className="hidden">
                    <label htmlFor="website">Website</label>

                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {/* PRIVACY */}
                  <div className="border-l-4 border-[#F22B2B] bg-white px-5 py-4">
                    <p className="text-xs leading-6 text-[#666]">
                      Your message will be sent to The Next Angle newsroom.
                      Information submitted through this form may be used to
                      respond to your enquiry. See our{" "}
                      <Link
                        href="/privacy"
                        className="font-bold text-[#0A0A0A] underline decoration-[#F22B2B] underline-offset-4"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </p>
                  </div>

                  {/* STATUS */}
                  {status === "success" && (
                    <div className="border border-black/10 bg-[#EAF4EA] px-5 py-4">
                      <p className="text-sm font-bold text-[#245B2A]">
                        Message sent successfully.
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#426447]">
                        Thanks for contacting The Next Angle. Your message has
                        been sent to the newsroom.
                      </p>
                    </div>
                  )}

                  {status === "error" && (
                    <div className="border border-[#F22B2B]/20 bg-[#FFF1F1] px-5 py-4">
                      <p className="text-sm font-bold text-[#B51F1F]">
                        We could not send your message.
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#8A4444]">
                        Please try again or email us directly at
                        hello.thenextangle@gmail.com.
                      </p>
                    </div>
                  )}

                  {/* BUTTON */}
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="flex h-14 w-full items-center justify-center bg-[#0A0A0A] px-6 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending"
                      ? "Sending..."
                      : "Send message →"}
                  </button>
                </form>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* STORY TIPS */}
      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-18 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-9 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-20">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                  Story tips
                </p>
              </div>

              <div>
                <h2 className="max-w-4xl text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">
                  Know something we should look into?
                </h2>

                <p className="mt-5 max-w-3xl text-sm leading-7 text-[#555] sm:text-base sm:leading-8">
                  Useful leads can come from anywhere. If you have information
                  that could help us understand a developing story, share the
                  relevant context and supporting material.
                </p>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {[
                    ["Context", "What happened and why it matters."],
                    ["Evidence", "Documents, links or supporting material."],
                    ["Specifics", "People, places, dates or events involved."],
                  ].map(([title, text]) => (
                    <div
                      key={title}
                      className="border border-black/10 bg-[#F7F5F0] p-5"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                        {title}
                      </p>

                      <p className="mt-3 text-sm leading-6 text-[#555]">
                        {text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* EDITORIAL STANDARDS */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-18 lg:px-10 lg:py-20">
          <Reveal>
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                  Transparency
                </p>

                <h2 className="mt-4 max-w-3xl text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                  Want to understand how we work?
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#666]">
                  Our Editorial Standards explain how The Next Angle approaches
                  accuracy, verification, context, fairness, corrections and
                  editorial independence.
                </p>
              </div>

              <Link
                href="/editorial-standards"
                className="inline-flex shrink-0 border border-black px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] transition-colors hover:bg-[#0A0A0A] hover:text-white"
              >
                Read Editorial Standards →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

       {/* FOOTER */}
      <footer className="border-t border-black/10 bg-[#F7F5F0]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#777]">
            © 2026 The Next Angle
          </p>

          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[10px] font-bold uppercase tracking-[0.18em]">
            <Link
              href="/about"
              className="text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              About
            </Link>

            <Link
              href="/editorial-standards"
              className="text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              Editorial Standards
            </Link>

            <Link
              href="/privacy"
              className="text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              Privacy
            </Link>

            <Link
              href="/terms"
              className="text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              Terms
            </Link>

            <Link
              href="/disclaimer"
              className="text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              Disclaimer
            </Link>

            <Link
              href="/contact"
              className="text-[#0A0A0A]"
            >
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}