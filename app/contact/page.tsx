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
    title: "Story tips",
    text: "Have a story, document, lead or development that deserves a closer look?",
  },
  {
    number: "03",
    title: "Corrections",
    text: "Found a factual error? Send us the specific detail and a supporting source.",
  },
  {
    number: "04",
    title: "Partnerships",
    text: "For collaborations, media enquiries and professional proposals.",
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

      if (!response.ok) throw new Error("Unable to send message");

      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="bg-[#F7F6F2] text-[#24262B]">
      {/* Intro */}
      <section className="border-b border-[#24262B]/10">
        <div className="mx-auto w-full max-w-[1340px] px-5 sm:px-8 lg:px-10">
          <div className="flex min-h-12 items-center justify-between border-b border-[#24262B]/10">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#777]">
              The Next Angle <span className="px-2 text-[#D52B2B]">/</span> Contact
            </p>
            <Link
              href="/"
              className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#555] transition-colors hover:text-[#D52B2B]"
            >
              Back to home <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <Reveal>
            <div className="grid gap-10 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-end lg:gap-20 lg:py-20">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#D52B2B]">
                  The newsroom is listening
                </p>
                <h1 className="mt-4 max-w-3xl font-serif text-[clamp(3rem,7vw,5.6rem)] font-semibold leading-[0.98] tracking-[-0.055em]">
                  Let&apos;s talk.
                </h1>
                <p className="mt-6 max-w-2xl text-[15px] leading-7 text-[#666] sm:text-base sm:leading-8">
                  Have a story to share, a correction to flag, or a question
                  about our journalism? Send a note to The Next Angle.
                </p>
              </div>

              <aside className="border-l-2 border-[#D52B2B] bg-white px-6 py-6 sm:px-7">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#D52B2B]">
                  General enquiries
                </p>
                <a
                  href="mailto:hello.thenextangle@gmail.com"
                  className="mt-3 block break-all text-sm font-bold text-[#24262B] underline decoration-[#D52B2B]/50 underline-offset-4 transition-colors hover:text-[#D52B2B]"
                >
                  hello.thenextangle@gmail.com
                </a>
                <p className="mt-4 text-xs leading-6 text-[#777]">
                  For a faster response, include the subject and relevant
                  context in your message.
                </p>
              </aside>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Contact routes */}
      <section className="border-b border-[#24262B]/10 bg-white">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <Reveal>
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B]">
                  Choose your subject
                </p>
                <h2 className="mt-3 font-serif text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  How can we help?
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#777]">
                Choose the closest category, then share the details using the
                form below.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {contactAreas.map((item) => (
              <Reveal key={item.number}>
                <article className="group h-full border border-[#24262B]/10 bg-[#F7F6F2] p-5 transition-colors duration-200 hover:border-[#24262B] hover:bg-[#24262B] sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold tracking-[0.16em] text-[#D52B2B]">
                      {item.number}
                    </span>
                    <span className="h-px w-8 bg-[#D52B2B]/50 transition-all group-hover:w-12" />
                  </div>
                  <h3 className="mt-9 text-lg font-bold tracking-[-0.02em] text-[#24262B] transition-colors group-hover:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[#707070] transition-colors group-hover:text-white/65">
                    {item.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Message form */}
      <section className="border-b border-[#24262B]/10">
        <div className="mx-auto grid w-full max-w-[1340px] px-5 sm:px-8 lg:grid-cols-[0.78fr_1.22fr] lg:px-10">
          <div className="py-12 sm:py-14 lg:border-r lg:border-[#24262B]/10 lg:py-20 lg:pr-14">
            <Reveal>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B]">
                Send a message
              </p>
              <h2 className="mt-4 max-w-md font-serif text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
                Tell us what&apos;s on your mind.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-[#6B6B6B]">
                Give us enough context to understand your message. If you are
                reporting an error or sharing a story tip, supporting sources
                are especially useful.
              </p>

              <div className="mt-9 border-t border-[#24262B]/10 pt-6">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#888]">
                  Before you send
                </p>
                <ul className="mt-5 space-y-4">
                  {[
                    "Be specific about the story or issue.",
                    "Include reliable sources where relevant.",
                    "Avoid sending highly sensitive information through a normal web form.",
                  ].map((item, index) => (
                    <li key={item} className="flex gap-3 text-sm leading-6 text-[#666]">
                      <span className="pt-0.5 text-[10px] font-extrabold tracking-[0.12em] text-[#D52B2B]">
                        0{index + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-[#24262B]/10 pt-6">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#888]">
                  Prefer email?
                </p>
                <a
                  href="mailto:hello.thenextangle@gmail.com"
                  className="mt-2 inline-block break-all text-sm font-bold transition-colors hover:text-[#D52B2B]"
                >
                  hello.thenextangle@gmail.com
                </a>
              </div>
            </Reveal>
          </div>

          <div className="py-12 sm:py-14 lg:py-20 lg:pl-14">
            <Reveal>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#555]"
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
                      className="mt-2.5 h-12 w-full border border-[#24262B]/15 bg-white px-4 text-sm outline-none transition-colors placeholder:text-[#999] focus:border-[#D52B2B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#555]"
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
                      className="mt-2.5 h-12 w-full border border-[#24262B]/15 bg-white px-4 text-sm outline-none transition-colors placeholder:text-[#999] focus:border-[#D52B2B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="category"
                    className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#555]"
                  >
                    Enquiry type
                  </label>
                  <select
                    id="category"
                    name="category"
                    required
                    defaultValue=""
                    className="mt-2.5 h-12 w-full border border-[#24262B]/15 bg-white px-4 text-sm text-[#555] outline-none transition-colors focus:border-[#D52B2B]"
                  >
                    <option value="" disabled>
                      Select an enquiry type
                    </option>
                    <option value="Editorial enquiry">Editorial enquiry</option>
                    <option value="Story tip">Story tip</option>
                    <option value="Correction">Correction</option>
                    <option value="Reader feedback">Reader feedback</option>
                    <option value="Partnership / Business">Partnership / Business</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#555]"
                  >
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    placeholder="What is this message about?"
                    className="mt-2.5 h-12 w-full border border-[#24262B]/15 bg-white px-4 text-sm outline-none transition-colors placeholder:text-[#999] focus:border-[#D52B2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#555]"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={7}
                    placeholder="Write your message here..."
                    className="mt-2.5 min-h-[180px] w-full resize-y border border-[#24262B]/15 bg-white px-4 py-3.5 text-sm leading-7 outline-none transition-colors placeholder:text-[#999] focus:border-[#D52B2B]"
                  />
                </div>

                {/* Honeypot field for basic spam filtering */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="border-l-2 border-[#D52B2B] bg-white px-4 py-3.5">
                  <p className="text-xs leading-6 text-[#777]">
                    Your message will be sent to The Next Angle newsroom and may
                    be used to respond to your enquiry. See our{" "}
                    <Link
                      href="/privacy-policy"
                      className="font-bold text-[#24262B] underline decoration-[#D52B2B] underline-offset-4 hover:text-[#D52B2B]"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>

                {status === "success" && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="border border-[#6F987B]/30 bg-[#EEF4EE] px-4 py-3.5"
                  >
                    <p className="text-sm font-bold text-[#426B4D]">
                      Message sent successfully.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#58735D]">
                      Thanks for contacting The Next Angle. Your message has
                      been sent to the newsroom.
                    </p>
                  </div>
                )}

                {status === "error" && (
                  <div
                    role="alert"
                    className="border border-[#D52B2B]/20 bg-[#FFF0EF] px-4 py-3.5"
                  >
                    <p className="text-sm font-bold text-[#B3261E]">
                      We could not send your message.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#8A4444]">
                      Please try again or email us directly at
                      {" "}hello.thenextangle@gmail.com.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="flex min-h-12 w-full items-center justify-center gap-3 bg-[#24262B] px-6 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#D52B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "sending" ? "Sending message..." : "Send message"}
                  {status !== "sending" && <span aria-hidden="true">↗</span>}
                </button>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Story tips */}
      <section className="border-b border-[#24262B]/10 bg-white">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B]">
                  For story tips
                </p>
                <p className="mt-3 text-xs leading-6 text-[#888]">
                  Useful leads begin with clear, verifiable details.
                </p>
              </div>
              <div>
                <h2 className="max-w-2xl font-serif text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">
                  Know something we should look into?
                </h2>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-[#666]">
                  If you have information that could help us understand a
                  developing story, share the relevant context and supporting
                  material.
                </p>
                <div className="mt-7 grid gap-3 sm:grid-cols-3">
                  {[
                    ["Context", "What happened and why it matters."],
                    ["Evidence", "Documents, links or supporting material."],
                    ["Specifics", "People, places, dates or events involved."],
                  ].map(([title, text]) => (
                    <div
                      key={title}
                      className="border border-[#24262B]/10 bg-[#F7F6F2] p-5"
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#D52B2B]">
                        {title}
                      </p>
                      <p className="mt-2.5 text-sm leading-6 text-[#666]">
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

      {/* Editorial standards */}
      <section className="border-b border-[#24262B]/10">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B]">
                  Transparency
                </p>
                <h2 className="mt-3 font-serif text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  How we work matters.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B6B6B]">
                  Read how The Next Angle approaches accuracy, verification,
                  context, fairness, corrections and editorial independence.
                </p>
              </div>
              <Link
                href="/editorial-standards"
                className="inline-flex min-h-12 shrink-0 items-center justify-center border border-[#24262B]/20 px-5 text-[10px] font-extrabold uppercase tracking-[0.16em] transition-colors hover:border-[#24262B] hover:bg-[#24262B] hover:text-white"
              >
                Read editorial standards <span className="ml-3">↗</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    </main>
  );
}
