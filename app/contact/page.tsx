"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

const contactAreas = [
  {
    title: "Editorial",
    text: "Questions about reporting, coverage or published stories.",
  },
  {
    title: "Story tips",
    text: "Share a lead, document or development worth investigating.",
  },
  {
    title: "Corrections",
    text: "Report a factual error with supporting information.",
  },
  {
    title: "Partnerships",
    text: "For collaborations, media enquiries and proposals.",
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

  const inputClass =
    "mt-1.5 h-11 w-full border border-black/15 bg-white px-3 text-sm text-[#171717] outline-none transition-colors placeholder:text-black/35 focus:border-[#D52B2B]";

  const labelClass =
    "text-[11px] font-bold text-black/70";

  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#171717]">
      <header className="border-b border-black/10">
        <div className="mx-auto max-w-[1180px] px-4 py-3 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-[10px] font-bold uppercase tracking-[0.14em] text-black/45">
            <Link href="/" className="hover:text-[#D52B2B]">Home</Link>
            <span className="px-2 text-[#D52B2B]">/</span>
            <span aria-current="page" className="text-black/75">Contact</span>
          </nav>

          <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#D52B2B]">
                The Next Angle · Newsroom
              </p>
              <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[36px]">
                Contact Us
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-black/60">
                Send a question, story tip, correction or business enquiry to our team.
              </p>
            </div>
            <a
              href="mailto:hello.thenextangle@gmail.com"
              className="w-fit text-sm font-bold underline decoration-[#D52B2B] underline-offset-4 hover:text-[#D52B2B]"
            >
              hello.thenextangle@gmail.com
            </a>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1180px] gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10">
        <div className="min-w-0">
          <div className="mb-4 border-b border-black/10 pb-3">
            <h2 className="text-lg font-extrabold tracking-tight">Send us a message</h2>
            <p className="mt-1 text-xs leading-5 text-black/55">
              Complete the form below. Fields marked as required must be filled in.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={labelClass}>Your name *</label>
                <input id="name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="email" className={labelClass}>Email address *</label>
                <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputClass} />
              </div>
            </div>

            <div>
              <label htmlFor="category" className={labelClass}>Enquiry type *</label>
              <select id="category" name="category" required defaultValue="" className={`${inputClass} text-black/70`}>
                <option value="" disabled>Select an enquiry type</option>
                <option value="Editorial enquiry">Editorial enquiry</option>
                <option value="Story tip">Story tip</option>
                <option value="Correction">Correction</option>
                <option value="Reader feedback">Reader feedback</option>
                <option value="Partnership / Business">Partnership / Business</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="subject" className={labelClass}>Subject *</label>
              <input id="subject" name="subject" type="text" required placeholder="What is this message about?" className={inputClass} />
            </div>

            <div>
              <label htmlFor="message" className={labelClass}>Message *</label>
              <textarea
                id="message"
                name="message"
                required
                rows={6}
                placeholder="Write your message here..."
                className="mt-1.5 min-h-[150px] w-full resize-y border border-black/15 bg-white px-3 py-2.5 text-sm leading-6 outline-none transition-colors placeholder:text-black/35 focus:border-[#D52B2B]"
              />
            </div>

            {/* Honeypot field for basic spam filtering */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <p className="border-l-2 border-[#D52B2B] bg-white px-3 py-2.5 text-xs leading-5 text-black/55">
              Your message will be used to respond to your enquiry. See our{" "}
              <Link href="/privacy-policy" className="font-bold text-black underline decoration-[#D52B2B] underline-offset-2 hover:text-[#D52B2B]">
                Privacy Policy
              </Link>.
              Avoid sending highly sensitive personal information through this form.
            </p>

            {status === "success" && (
              <div role="status" aria-live="polite" className="border border-[#6F987B]/30 bg-[#EEF4EE] px-3 py-2.5 text-sm text-[#426B4D]">
                <p className="font-bold">Message sent successfully.</p>
                <p className="mt-0.5 text-xs">Thank you for contacting The Next Angle newsroom.</p>
              </div>
            )}

            {status === "error" && (
              <div role="alert" className="border border-[#D52B2B]/20 bg-[#FFF0EF] px-3 py-2.5 text-sm text-[#B3261E]">
                <p className="font-bold">We could not send your message.</p>
                <p className="mt-0.5 text-xs">
                  Please try again or email hello.thenextangle@gmail.com.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="flex min-h-11 w-full items-center justify-center gap-2 bg-[#171717] px-5 text-xs font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#D52B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[180px]"
            >
              {status === "sending" ? "Sending..." : "Send message"}
              {status !== "sending" && <span aria-hidden="true">↗</span>}
            </button>
          </form>
        </div>

        <aside className="min-w-0">
          <div className="border-b border-black/10 pb-3">
            <h2 className="text-lg font-extrabold tracking-tight">Get in touch</h2>
            <p className="mt-1 text-xs leading-5 text-black/55">
              Choose the most relevant subject for your message.
            </p>
          </div>

          <div className="divide-y divide-black/10">
            {contactAreas.map((item, index) => (
              <div key={item.title} className="grid grid-cols-[24px_minmax(0,1fr)] gap-2 py-3">
                <span className="pt-0.5 text-[10px] font-extrabold text-[#D52B2B]">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-bold">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-5 text-black/55">{item.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 border border-black/10 bg-white p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D52B2B]">
              Before you send
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-5 text-black/60">
              <li>• Mention the relevant story or issue.</li>
              <li>• Include reliable sources where possible.</li>
              <li>• Do not send highly sensitive information.</li>
            </ul>
          </div>

          <Link
            href="/editorial-standards"
            className="mt-4 inline-flex text-xs font-bold underline decoration-[#D52B2B] underline-offset-4 hover:text-[#D52B2B]"
          >
            Read our Editorial Standards →
          </Link>
        </aside>
      </section>
    </main>
  );
}
