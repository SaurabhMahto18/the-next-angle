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
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* HERO */}
      <section className="border-b border-[#0A0A0A]/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20">
          <Reveal>
            <div className="max-w-5xl">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F22B2B] sm:text-xs">
                The Next Angle · Newsletter
              </p>

              <h1 className="mt-5 max-w-5xl text-5xl font-black leading-[0.9] tracking-[-0.06em] sm:text-6xl lg:text-[6rem]">
                Your inbox.
                <br />
                <span className="text-white/45">A better angle.</span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-7 text-white/60 sm:text-lg sm:leading-8 lg:text-xl">
                Get thoughtful stories, useful context and perspectives from
                The Next Angle — without the unnecessary noise.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SIGNUP */}
      <section className="border-b border-[#0A0A0A]/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
          <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">

            {/* LEFT INFO BOX */}
            <Reveal>
              <div className="flex h-full flex-col border border-[#0A0A0A]/15 bg-white p-5 sm:p-7 lg:p-9">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                  Get The Angle
                </p>

                <h2 className="mt-4 text-3xl font-black leading-[0.95] tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Stay curious.
                  <br />
                  Stay informed.
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-6 text-[#666] sm:text-base sm:leading-7">
                  A simple newsletter for readers who want more than a
                  headline. We bring together important stories and the
                  context behind them.
                </p>

                <div className="mt-8 border-t border-[#0A0A0A]/10">
                  {benefits.map((item) => (
                    <div
                      key={item.number}
                      className="grid grid-cols-[38px_1fr] gap-4 border-b border-[#0A0A0A]/10 py-5 last:border-b-0"
                    >
                      <span className="text-[10px] font-black tracking-[0.15em] text-[#F22B2B]">
                        {item.number}
                      </span>

                      <div>
                        <h3 className="text-base font-black tracking-[-0.02em] sm:text-lg">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-5 text-[#777] sm:text-sm sm:leading-6">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* FORM BOX */}
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col bg-[#0A0A0A] p-5 text-white sm:p-8 lg:p-10">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                    Join The Newsletter
                  </p>

                  <h2 className="mt-4 max-w-xl text-3xl font-black leading-[0.95] tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                    One email.
                    <br />
                    More perspective.
                  </h2>

                  <p className="mt-5 max-w-xl text-sm leading-6 text-white/55 sm:text-base sm:leading-7">
                    Enter your email and get The Next Angle delivered
                    directly to your inbox.
                  </p>
                </div>

                <div className="mt-8">
                  <NewsletterForm />
                </div>

                <div className="mt-auto border-t border-white/10 pt-6">
                  <p className="text-[11px] leading-5 text-white/40">
                    We respect your inbox. You can unsubscribe whenever you
                    choose.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* WHAT'S INSIDE */}
      <section className="border-b border-[#0A0A0A]/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">

          <Reveal>
            <div className="mb-6 flex flex-col gap-3 border-b border-[#0A0A0A]/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                  Inside The Newsletter
                </p>

                <h2 className="mt-3 text-3xl font-black leading-none tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  What you&apos;ll get.
                </h2>
              </div>

              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#888]">
                Beyond the headline
              </span>
            </div>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-3 sm:gap-5">
            {benefits.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.06}>
                <article className="group flex min-h-[210px] flex-col border border-[#0A0A0A]/15 bg-white p-5 transition-colors duration-300 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:min-h-[240px] sm:p-7">
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-black tracking-[0.2em] text-[#F22B2B]">
                      {item.number}
                    </span>

                    <span className="text-lg font-light text-[#0A0A0A]/25 transition-colors group-hover:text-white/30">
                      +
                    </span>
                  </div>

                  <div className="mt-auto">
                    <h3 className="text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-[#777] transition-colors group-hover:text-white/55">
                      {item.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section>
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
          <Reveal>
            <div className="border-l-4 border-[#F22B2B] bg-white p-5 sm:p-8 lg:p-10">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                No Noise
              </p>

              <h2 className="mt-4 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                We respect your inbox.
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-[#666] sm:text-base sm:leading-7">
                The goal is simple: send useful stories, not unnecessary
                emails. Subscribe when you want to stay connected with
                The Next Angle.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <Reveal>
            <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                  Keep Exploring
                </p>

                <h2 className="mt-4 max-w-3xl text-4xl font-black leading-[0.92] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
                  See the story differently.
                </h2>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/latest"
                  className="border border-white/20 px-5 py-3 text-center text-[10px] font-black uppercase tracking-[0.16em] transition-colors hover:bg-white hover:text-[#0A0A0A]"
                >
                  Latest Stories
                </Link>

                <Link
                  href="/daily-angle"
                  className="bg-[#F22B2B] px-5 py-3 text-center text-[10px] font-black uppercase tracking-[0.16em] transition-colors hover:bg-white hover:text-[#0A0A0A]"
                >
                  Daily Angle
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

    </main>
  );
}