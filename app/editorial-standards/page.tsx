import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/app/Reveal";

const SITE_URL = "https://thenextangle.vercel.app";
const PAGE_URL = `${SITE_URL}/editorial-standards`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: "Editorial Standards | The Next Angle",

  description:
    "Learn how The Next Angle researches, verifies, reports and corrects news. Our editorial standards cover accuracy, context, independence, fairness, transparency and accountability.",

  keywords: [
    "The Next Angle",
    "The Next Angle editorial standards",
    "editorial standards",
    "journalism standards",
    "news verification",
    "fact checking",
    "editorial policy",
    "news corrections",
    "AI journalism policy",
  ],

  alternates: {
    canonical: PAGE_URL,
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

  openGraph: {
    title: "Editorial Standards | The Next Angle",
    description:
      "How The Next Angle researches, verifies, reports and corrects its stories.",
    url: PAGE_URL,
    siteName: "The Next Angle India News",
    type: "website",
    locale: "en_IN",
  },

  twitter: {
    card: "summary_large_image",
    title: "Editorial Standards | The Next Angle",
    description:
      "How The Next Angle researches, verifies, reports and corrects its stories.",
  },
};

const principles = [
  {
    number: "01",
    title: "Accuracy",
    text: "We aim to publish information that is accurate, verifiable and supported by reliable evidence. Important facts are checked before publication wherever reasonably possible.",
  },
  {
    number: "02",
    title: "Context",
    text: "A headline is only the beginning. We provide relevant background, explain why a development matters and avoid presenting isolated facts without necessary context.",
  },
  {
    number: "03",
    title: "Independence",
    text: "Editorial decisions are made independently. Commercial, political or personal interests should not determine what we report or how we report it.",
  },
  {
    number: "04",
    title: "Fairness",
    text: "We strive to represent relevant perspectives fairly and distinguish verified facts from allegations, claims, analysis and opinion.",
  },
  {
    number: "05",
    title: "Transparency",
    text: "Where useful, we make our sourcing and reporting approach clear to readers. We do not present uncertain information as established fact.",
  },
  {
    number: "06",
    title: "Accountability",
    text: "When we make a substantive factual error, we take responsibility and correct the record. Accuracy does not end when a story is published.",
  },
];

const reportingSteps = [
  {
    number: "01",
    title: "Research",
    text: "We identify the key facts, relevant documents, original statements and available evidence surrounding a story.",
  },
  {
    number: "02",
    title: "Verify",
    text: "Important claims are checked against reliable sources and primary material whenever available.",
  },
  {
    number: "03",
    title: "Report",
    text: "We organise verified information into a clear story while separating fact, attribution, analysis and uncertainty.",
  },
  {
    number: "04",
    title: "Review",
    text: "Published work remains accountable. Corrections and updates are made when new information or factual errors require them.",
  },
];

const sourceTypes = [
  "Official documents and government records",
  "Original research and academic papers",
  "Direct statements and official releases",
  "Publicly available datasets and original data",
  "First-hand reporting and attributable sources",
  "Established secondary reporting for context",
];

export default function EditorialStandardsPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Editorial Standards",
        item: PAGE_URL,
      },
    ],
  };

  const webpageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: "Editorial Standards | The Next Angle",
    headline: "Editorial Standards",
    description:
      "How The Next Angle researches, verifies, reports and corrects its stories.",
    isPartOf: {
      "@type": "WebSite",
      name: "The Next Angle India News",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "The Next Angle India News",
      url: SITE_URL,
    },
    inLanguage: "en-IN",
  };

  return (
    <main className="min-h-screen w-full bg-[#F7F5F0] text-[#0A0A0A]">
      {/* SEO STRUCTURED DATA */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webpageSchema),
        }}
      />

      {/* =====================================================
          BREADCRUMB — FULL WIDTH BORDER
      ===================================================== */}
      <div className="w-full border-b border-black/15">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <nav
              aria-label="Breadcrumb"
              className="py-3.5"
            >
              <ol className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-black/50">
                <li>
                  <Link
                    href="/"
                    className="transition-colors hover:text-[#F22B2B]"
                  >
                    Home
                  </Link>
                </li>

                <li
                  aria-hidden="true"
                  className="text-[#F22B2B]"
                >
                  /
                </li>

                <li
                  aria-current="page"
                  className="text-black"
                >
                  Editorial Standards
                </li>
              </ol>
            </nav>
          </Reveal>
        </div>
      </div>

      {/* =====================================================
          HERO — FULL WIDTH
      ===================================================== */}
      <header className="w-full border-b border-black/15">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="py-10 md:py-12 lg:py-14">
              <div className="grid gap-8 lg:grid-cols-[1.5fr_0.5fr] lg:items-end">
                <div>
                  <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                    The Next Angle · Editorial
                  </p>

                  <h1 className="max-w-5xl text-5xl font-black leading-[0.92] tracking-[-0.05em] sm:text-6xl md:text-7xl lg:text-[82px]">
                    Editorial
                    <br />
                    Standards
                  </h1>

                  <p className="mt-6 max-w-2xl text-lg leading-7 text-black/65 md:text-xl md:leading-8">
                    How The Next Angle researches, verifies, reports and
                    corrects its stories.
                  </p>
                </div>

                <div className="border-t border-black/20 pt-4 lg:border-l lg:border-t-0 lg:pl-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">
                    Our approach
                  </p>

                  <p className="mt-2 text-sm leading-6 text-black/65">
                    Clear reporting. Reliable evidence. More context. Greater
                    accountability.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-black/15 pt-4 text-[10px] font-bold uppercase tracking-[0.15em] text-black/45">
                <span>Editorial Desk</span>
                <span>News &amp; Analysis</span>
                <span>Reporting Principles</span>
              </div>
            </div>
          </Reveal>
        </div>
      </header>

      {/* =====================================================
          EDITORIAL PROMISE — FULL WIDTH SECTION
      ===================================================== */}
      <section className="w-full">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div
              className="grid gap-3 py-10 md:grid-cols-[1.55fr_0.75fr] md:py-12"
              aria-labelledby="editorial-promise"
            >
              <article className="border border-black/15 bg-white p-6 md:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Editorial Promise
                </p>

                <h2
                  id="editorial-promise"
                  className="mt-3 max-w-3xl text-3xl font-black leading-tight tracking-[-0.03em] md:text-4xl"
                >
                  The headline is only the beginning.
                </h2>

                <p className="mt-5 max-w-3xl text-[15px] leading-7 text-black/65">
                  The Next Angle aims to look beyond the immediate headline.
                  Our journalism seeks to give readers the facts, context and
                  perspective needed to understand what a development actually
                  means.
                </p>

                <p className="mt-4 max-w-3xl text-[15px] leading-7 text-black/65">
                  We value clear reporting over unnecessary noise and evidence
                  over assumption. When information is uncertain, disputed or
                  developing, we aim to make that clear.
                </p>
              </article>

              <aside
                aria-label="Editorial standards at a glance"
                className="border border-black/15 bg-[#0A0A0A] p-6 text-white md:p-7"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  At a Glance
                </p>

                <div className="mt-5">
                  {[
                    "Accuracy",
                    "Context",
                    "Independence",
                    "Fairness",
                    "Transparency",
                    "Accountability",
                  ].map((item, index) => (
                    <div
                      key={item}
                      className="flex items-center justify-between border-b border-white/15 py-3 last:border-0"
                    >
                      <span className="text-sm font-semibold">
                        {item}
                      </span>

                      <span className="text-[10px] font-bold text-white/35">
                        0{index + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          CORE PRINCIPLES — FULL WIDTH BORDER
      ===================================================== */}
      <section
        className="w-full border-t border-black/15"
        aria-labelledby="core-principles"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <div className="py-10 md:py-12">
            <Reveal>
              <div className="mb-7 grid gap-4 border-b border-black/15 pb-5 md:grid-cols-[1fr_0.7fr] md:items-end">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Core Principles
                  </p>

                  <h2
                    id="core-principles"
                    className="mt-2 text-3xl font-black tracking-[-0.03em] md:text-4xl"
                  >
                    Six standards behind our journalism
                  </h2>
                </div>

                <p className="max-w-md text-sm leading-6 text-black/55 md:justify-self-end">
                  These principles guide our approach from the first stage of
                  research through publication and correction.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {principles.map((item, index) => (
                <Reveal
                  key={item.number}
                  delay={index * 0.04}
                >
                  <article className="group h-full border border-black/15 bg-white p-5 transition-colors duration-200 hover:bg-[#0A0A0A] hover:text-white md:p-6">
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-black tracking-[0.15em] text-[#F22B2B]">
                        {item.number}
                      </span>

                      <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/30 transition-colors group-hover:text-white/35">
                        Principle
                      </span>
                    </div>

                    <h3 className="mt-11 text-2xl font-black tracking-[-0.025em]">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-black/60 transition-colors group-hover:text-white/65">
                      {item.text}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          HOW WE REPORT
      ===================================================== */}
      <section
        className="w-full border-y border-black/15"
        aria-labelledby="how-we-report"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="py-10 md:py-12">
              <div className="grid gap-8 lg:grid-cols-[0.65fr_1.35fr]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Reporting Process
                  </p>

                  <h2
                    id="how-we-report"
                    className="mt-2 max-w-sm text-3xl font-black leading-tight tracking-[-0.03em] md:text-4xl"
                  >
                    How we report a story
                  </h2>

                  <p className="mt-4 max-w-sm text-sm leading-6 text-black/55">
                    Journalism is a process, not just a published headline.
                    Our approach starts with research and continues after
                    publication.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {reportingSteps.map((step) => (
                    <article
                      key={step.number}
                      className="group border border-black/15 bg-white p-5 transition-colors duration-200 hover:bg-[#0A0A0A] hover:text-white"
                    >
                      <span className="text-xs font-black tracking-[0.16em] text-[#F22B2B]">
                        {step.number}
                      </span>

                      <h3 className="mt-8 text-xl font-black tracking-[-0.02em]">
                        {step.title}
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-black/60 transition-colors group-hover:text-white/65">
                        {step.text}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          SOURCES + VERIFICATION
      ===================================================== */}
      <section className="w-full">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div
              className="grid gap-3 py-10 md:grid-cols-2 md:py-12"
              aria-labelledby="sources-verification"
            >
              <article className="border border-black/15 bg-white p-6 md:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Verification
                </p>

                <h2
                  id="sources-verification"
                  className="mt-2 text-2xl font-black tracking-[-0.025em]"
                >
                  Sources &amp; verification
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/60">
                  We prefer primary and authoritative sources whenever they
                  are available. These can include official documents, public
                  records, research papers, direct statements, original data
                  and other verifiable material.
                </p>

                <ul className="mt-5 space-y-2 border-t border-black/10 pt-4">
                  {sourceTypes.map((source) => (
                    <li
                      key={source}
                      className="flex gap-3 text-sm leading-6 text-black/65"
                    >
                      <span className="mt-2 h-1 w-1 shrink-0 bg-[#F22B2B]" />
                      <span>{source}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="border border-black/15 bg-white p-6 md:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Reporting Responsibility
                </p>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.025em]">
                  Claims, attribution and uncertainty
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/60">
                  A claim made by a politician, organisation, company or
                  individual is not automatically a verified fact. Where
                  appropriate, we identify who made a claim and provide the
                  relevant context around it.
                </p>

                <p className="mt-4 text-sm leading-6 text-black/60">
                  Developing stories can change as new information becomes
                  available. We aim to distinguish confirmed information from
                  early reports, allegations, estimates and unresolved claims.
                </p>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          CORRECTIONS
      ===================================================== */}
      <section
        className="w-full border-y border-black/15"
        aria-labelledby="corrections"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="py-10 md:py-12">
              <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Corrections Policy
                  </p>

                  <h2
                    id="corrections"
                    className="mt-2 text-3xl font-black tracking-[-0.03em] md:text-4xl"
                  >
                    When we get something wrong
                  </h2>
                </div>

                <div className="max-w-3xl">
                  <p className="text-base leading-7 text-black/65">
                    Accuracy does not end at publication. If a substantive
                    factual error is identified, we aim to correct the
                    information and acknowledge the correction where
                    appropriate.
                  </p>

                  <p className="mt-4 text-base leading-7 text-black/65">
                    Minor spelling, grammar or formatting changes may be made
                    without a correction notice when they do not alter the
                    meaning of the story.
                  </p>

                  <div className="mt-6 border-l-2 border-[#F22B2B] bg-white px-5 py-4">
                    <p className="text-sm font-semibold leading-6">
                      Readers can help us maintain accuracy by reporting
                      factual concerns and providing relevant evidence.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          AI + INDEPENDENCE
      ===================================================== */}
      <section className="w-full">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div
              className="grid gap-3 py-10 md:grid-cols-2 md:py-12"
              aria-labelledby="ai-policy"
            >
              <article className="group border border-black/15 bg-white p-6 transition-colors duration-200 hover:bg-[#0A0A0A] hover:text-white md:p-8">
                <div className="flex items-start justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Technology
                  </p>

                  <span className="text-xs font-black text-black/30 transition-colors group-hover:text-white/35">
                    01
                  </span>
                </div>

                <h2
                  id="ai-policy"
                  className="mt-8 text-2xl font-black tracking-[-0.025em]"
                >
                  AI in our newsroom
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/60 transition-colors group-hover:text-white/65">
                  AI tools may assist with research support, brainstorming,
                  organisation, transcription or editing. However, AI
                  generated output is not treated as truth on its own.
                </p>

                <p className="mt-4 text-sm leading-6 text-black/60 transition-colors group-hover:text-white/65">
                  Published factual claims remain subject to human editorial
                  judgement and verification.
                </p>
              </article>

              <article className="group border border-black/15 bg-white p-6 transition-colors duration-200 hover:bg-[#0A0A0A] hover:text-white md:p-8">
                <div className="flex items-start justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Editorial Independence
                  </p>

                  <span className="text-xs font-black text-black/30 transition-colors group-hover:text-white/35">
                    02
                  </span>
                </div>

                <h2 className="mt-8 text-2xl font-black tracking-[-0.025em]">
                  Conflicts of interest
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/60 transition-colors group-hover:text-white/65">
                  Editorial decisions should remain independent from
                  commercial, political or personal interests.
                </p>

                <p className="mt-4 text-sm leading-6 text-black/60 transition-colors group-hover:text-white/65">
                  Where a relevant conflict could affect how a story is
                  understood, transparency and appropriate disclosure matter.
                </p>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          READER FEEDBACK — FULL WIDTH BLACK
      ===================================================== */}
      <section
        className="w-full bg-[#F22B2B] "
        aria-labelledby="reader-feedback"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="py-10 md:py-12">
              <div className="grid gap-7 md:grid-cols-[1.35fr_0.65fr] md:items-end">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    Reader Feedback
                  </p>

                  <h2
                    id="reader-feedback"
                    className="mt-2 max-w-3xl text-3xl font-black leading-tight tracking-[-0.03em] md:text-4xl"
                  >
                    Journalism works better when readers can question it.
                  </h2>

                  <p className="mt-4 max-w-2xl text-sm leading-6 text-white/60">
                    We welcome factual corrections, questions about sourcing
                    and concerns about our reporting. Reader feedback can help
                    us identify information that needs clarification or
                    correction.
                  </p>
                </div>

                <div className="md:text-right">
                  <Link
                    href="/about"
                    className="inline-flex border border-black/25 px-5 py-3 text-[10px] bg-black/10 font-bold uppercase tracking-[0.16em] transition-colors hover:bg-white hover:text-[#0A0A0A]"
                  >
                    Contact The Next Angle →
                  </Link>
                </div>
              </div>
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
              className="text-[#0A0A0A]"
            >
              Editorial Standards
            </Link>

            <Link
              href="/privacy-policy"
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
              className="text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              Contact
            </Link>
          </div>
        </div>
      </footer>
    
    </main>
  );
}