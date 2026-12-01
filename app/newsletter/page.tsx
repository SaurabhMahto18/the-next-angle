import type { Metadata } from "next";

import Reveal from "@/app/Reveal";
import NewsletterForm from "./NewsletterForm";

export const metadata: Metadata = {
  title: "The Next Angle Newsletter | News, Context & Perspective",
  description:
    "Get important stories, useful context and fresh perspectives from The Next Angle delivered to your inbox.",
  alternates: {
    canonical: "/newsletter",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/newsletter",
    siteName: "The Next Angle",
    title: "The Next Angle Newsletter",
    description:
      "Important stories, useful context and fresh perspectives delivered to your inbox.",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Next Angle Newsletter",
    description:
      "Important stories, useful context and fresh perspectives delivered to your inbox.",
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
    description: "Important developments selected for what actually matters.",
  },
  {
    number: "02",
    title: "The Context",
    description: "The background and bigger picture behind the headline.",
  },
  {
    number: "03",
    title: "What’s Next",
    description: "The ideas and signals that help explain what may happen next.",
  },
];

export default function NewsletterPage() {
  return (
    <main className="min-h-screen bg-[#F4F3EF] text-[#171717]">
      <div className="mx-auto max-w-[1120px] px-4 py-5 sm:px-6 sm:py-8">
        {/* Compact masthead */}
        <div className="mb-4 flex items-center justify-between border-b border-black/15 pb-3">
          <p className="text-[10px] font-black uppercase tracking-[0.18em]">
            The Next Angle
          </p>
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/45">
            Newsletter
          </p>
        </div>

        {/* Hero + signup */}
        <section className="grid overflow-hidden bg-[#171717] text-white lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <div className="flex h-full flex-col justify-between p-5 sm:p-8 lg:p-10">
              <div>
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F04A43]">
                  A sharper view of the news
                </p>
                <h1 className="max-w-[620px] text-[clamp(2.4rem,7vw,5.2rem)] font-black leading-[0.94] tracking-[-0.065em]">
                  Your inbox.
                  <span className="block text-white/45">A better angle.</span>
                </h1>
                <p className="mt-4 max-w-[490px] text-[14px] leading-6 text-white/65 sm:text-[15px]">
                  Important stories, useful context and fresh perspectives
                  from The Next Angle — without the unnecessary noise.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/15 pt-4 text-[9px] font-bold uppercase tracking-[0.13em] text-white/50">
                <span>Independent perspective</span>
                <span>Useful context</span>
                <span>Your inbox, respected</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="flex h-full flex-col justify-center border-t border-white/10 bg-[#222222] p-5 sm:p-8 lg:border-l lg:border-t-0 lg:p-9">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F04A43]">
                Get The Angle
              </p>
              <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.04em] sm:text-3xl">
                Stay curious. Stay informed.
              </h2>
              <p className="mt-2 max-w-md text-[13px] leading-5 text-white/55">
                Sign up to receive the stories that matter, with the context
                you need to understand them.
              </p>

              <div className="mt-5">
                <NewsletterForm />
              </div>

              <p className="mt-4 border-t border-white/10 pt-3 text-[10px] leading-5 text-white/40">
                You can unsubscribe whenever you choose. We respect your inbox
                and your privacy.
              </p>
            </div>
          </Reveal>
        </section>

        {/* What readers receive */}
        <section className="mt-5">
          <Reveal>
            <div className="mb-3 flex items-end justify-between gap-3 border-b border-black/15 pb-2">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#D52B2B]">
                  Inside the newsletter
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-[-0.04em] sm:text-2xl">
                  More than a headline.
                </h2>
              </div>
              <span className="hidden pb-1 text-[9px] font-bold uppercase tracking-[0.13em] text-black/40 sm:block">
                What you’ll receive
              </span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {benefits.map((item, index) => (
              <Reveal key={item.number} delay={index * 0.04}>
                <article className="grid grid-cols-[34px_1fr] gap-3 border border-black/10 bg-white p-4 transition-colors hover:border-black/40 sm:min-h-[116px] sm:p-4">
                  <span className="pt-0.5 text-[10px] font-black tracking-[0.12em] text-[#D52B2B]">
                    {item.number}
                  </span>
                  <div>
                    <h3 className="text-[14px] font-extrabold tracking-[-0.02em]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[12px] leading-[1.55] text-black/55">
                      {item.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Reader promise */}
        <section className="mt-4 flex flex-col gap-2 border-y border-black/15 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.17em] text-[#D52B2B]">
              The reader promise
            </p>
            <h2 className="mt-1 text-base font-extrabold tracking-[-0.025em]">
              Useful stories. No unnecessary noise.
            </h2>
          </div>
          <p className="max-w-lg text-[12px] leading-5 text-black/55 sm:text-right">
            We send content to inform, not to fill your inbox. Subscribe when
            you want to stay connected with The Next Angle.
          </p>
        </section>
      </div>
    </main>
  );
}
