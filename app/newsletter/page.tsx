import type { Metadata } from "next";
import Link from "next/link";

import Reveal from "@/app/Reveal";
import NewsletterForm from "./NewsletterForm";

export const metadata: Metadata = {
  title: "Newsletter | Thoughtful News & Perspectives | The Next Angle",
  description:
    "Subscribe to The Next Angle newsletter for thoughtful stories, useful context, fresh perspectives and important updates delivered to your inbox.",
  keywords: [
    "The Next Angle newsletter",
    "India news newsletter",
    "news newsletter",
    "daily news newsletter",
    "news analysis",
    "news perspectives",
    "India news",
  ],
  alternates: {
    canonical: "/newsletter",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/newsletter",
    siteName: "The Next Angle India News",
    title: "Newsletter | The Next Angle India News",
    description:
      "Thoughtful stories, context and perspectives delivered to your inbox.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Newsletter | The Next Angle India News",
    description:
      "Thoughtful stories, context and perspectives delivered to your inbox.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};


const benefits = [
  {
    number: "01",
    title: "The Story",
    description:
      "Important stories worth knowing, selected with a focus on what actually matters.",
  },
  {
    number: "02",
    title: "The Context",
    description:
      "The background, details and bigger picture that often disappear behind the headline.",
  },
  {
    number: "03",
    title: "What's Next",
    description:
      "Ideas and developments that help you understand where a story could go from here.",
  },
];


export default function NewsletterPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#171717]">
      {/* Hero */}
      <section className="border-b border-black/10 bg-[#171717] text-white">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-end lg:gap-16">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#F04A43]">
                  The Next Angle · Newsletter
                </p>
                <h1 className="mt-5 max-w-4xl font-serif text-[clamp(2.8rem,6vw,5.5rem)] font-medium leading-[0.96] tracking-[-0.045em]">
                  Your inbox. <span className="text-white/45">A better angle.</span>
                </h1>
                <p className="mt-5 max-w-2xl text-[15px] leading-7 text-white/65 sm:text-base sm:leading-8">
                  Get thoughtful stories, useful context and perspectives from
                  The Next Angle — without the unnecessary noise.
                </p>
              </div>
              <div className="border-l border-white/20 pl-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                  A considered read
                </p>
                <p className="mt-3 text-sm leading-7 text-white/70">
                  Important developments, explained with context and delivered
                  straight to your inbox.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Subscription */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-10 sm:px-7 sm:py-12 lg:px-10 lg:py-16">
          <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <div className="h-full border border-black/10 bg-white p-6 sm:p-8 lg:p-9">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Get The Angle
                </p>
                <h2 className="mt-4 max-w-md font-serif text-3xl leading-[1.05] tracking-[-0.035em] sm:text-4xl">
                  Stay curious. Stay informed.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-black/60 sm:text-[15px]">
                  A newsletter for readers who want more than a headline. We
                  bring together important stories and the context behind them.
                </p>

                <div className="mt-7 border-t border-black/10">
                  {benefits.map((item) => (
                    <div
                      key={item.number}
                      className="grid grid-cols-[34px_minmax(0,1fr)] gap-3 border-b border-black/10 py-4 last:border-b-0"
                    >
                      <span className="pt-0.5 text-[10px] font-bold tracking-[0.14em] text-[#D52B2B]">
                        {item.number}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold tracking-[-0.01em] sm:text-base">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-6 text-black/55 sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="flex h-full flex-col bg-[#171717] p-6 text-white sm:p-8 lg:p-9">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F04A43]">
                    Join the newsletter
                  </p>
                  <h2 className="mt-4 max-w-lg font-serif text-3xl leading-[1.05] tracking-[-0.035em] sm:text-4xl">
                    One email. More perspective.
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-7 text-white/60 sm:text-[15px]">
                    Enter your email and get The Next Angle delivered directly
                    to your inbox.
                  </p>
                </div>

                <div className="mt-8">
                  <NewsletterForm />
                </div>

                <div className="mt-auto border-t border-white/10 pt-5">
                  <p className="text-[11px] leading-6 text-white/45">
                    We respect your inbox. You can withdraw your consent and
                    unsubscribe whenever you choose.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* What readers receive */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1340px] px-5 py-10 sm:px-7 sm:py-12 lg:px-10 lg:py-14">
          <Reveal>
            <div className="mb-6 flex flex-col gap-3 border-b border-black/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Inside the newsletter
                </p>
                <h2 className="mt-2 font-serif text-2xl tracking-[-0.025em] sm:text-3xl">
                  What you&apos;ll get
                </h2>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                Beyond the headline
              </span>
            </div>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-3">
            {benefits.map((item, index) => (
              <Reveal key={item.number} delay={index * 0.05}>
                <article className="group flex min-h-[190px] flex-col border border-black/10 bg-white p-5 transition-colors duration-200 hover:border-[#171717] hover:bg-[#171717] hover:text-white sm:min-h-[215px] sm:p-6">
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-bold tracking-[0.16em] text-[#D52B2B]">
                      {item.number}
                    </span>
                    <span className="text-base text-black/25 transition-colors group-hover:text-white/35">
                      +
                    </span>
                  </div>
                  <div className="mt-auto pt-8">
                    <h3 className="font-serif text-xl tracking-[-0.02em] sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-black/55 transition-colors group-hover:text-white/60">
                      {item.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Reader promise */}
      <section>
        <div className="mx-auto w-full max-w-[1340px] px-5 py-10 sm:px-7 sm:py-12 lg:px-10 lg:py-14">
          <Reveal>
            <div className="border-l-2 border-[#D52B2B] bg-white px-6 py-6 sm:px-8 sm:py-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                No unnecessary noise
              </p>
              <h2 className="mt-3 font-serif text-2xl tracking-[-0.025em] sm:text-3xl">
                We respect your inbox.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-black/60 sm:text-[15px]">
                The goal is simple: send useful stories, not unnecessary emails.
                Subscribe when you want to stay connected with The Next Angle.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      
    </main>
  );
}
