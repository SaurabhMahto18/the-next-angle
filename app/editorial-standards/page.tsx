import type { Metadata } from "next";
import Link from "next/link";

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
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Editorial Standards", item: PAGE_URL },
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
    <main className="min-h-screen bg-[#F7F5F0] text-[#171717]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webpageSchema).replace(/</g, "\\u003c"),
        }}
      />

      <header className="border-b border-black/10">
        <div className="mx-auto max-w-[1200px] px-4 py-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3">
            <ol className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-black/45">
              <li><Link href="/" className="hover:text-[#D52B2B]">Home</Link></li>
              <li aria-hidden="true" className="text-[#D52B2B]">/</li>
              <li aria-current="page" className="text-black/75">Editorial Standards</li>
            </ol>
          </nav>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-[27px] font-extrabold leading-tight tracking-[-0.035em] sm:text-[32px]">
                Editorial Standards
              </h1>
              <p className="mt-1.5 max-w-2xl text-[14px] leading-6 text-black/60">
                How The Next Angle researches, verifies, reports and corrects its stories.
              </p>
            </div>
            <span className="shrink-0 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-black/40">
              Reporting principles
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[205px_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-8">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">
            On this page
          </p>
          <nav aria-label="Editorial standards sections" className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3 lg:grid-cols-1">
            {[
              ["principles", "Core principles"],
              ["process", "Reporting process"],
              ["sources", "Sources & verification"],
              ["claims", "Claims & uncertainty"],
              ["corrections", "Corrections"],
              ["ai", "AI in our newsroom"],
              ["independence", "Conflicts of interest"],
            ].map(([id, label], index) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex items-start gap-2 text-[12px] leading-5 text-black/55 transition-colors hover:text-[#D52B2B]"
              >
                <span className="font-bold tabular-nums text-[#D52B2B]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{label}</span>
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <section className="border-b border-black/10 pb-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">
              Our editorial promise
            </p>
            <h2 className="mt-2 text-[21px] font-bold leading-snug tracking-[-0.025em] sm:text-[24px]">
              The headline is only the beginning.
            </h2>
            <p className="mt-2 max-w-[760px] text-[14px] leading-7 text-black/65">
              The Next Angle aims to look beyond the immediate headline. Our journalism seeks to give readers the facts, context and perspective needed to understand what a development actually means. We value clear reporting over unnecessary noise and evidence over assumption. When information is uncertain, disputed or developing, we aim to make that clear.
            </p>
          </section>

          <section id="principles" className="scroll-mt-6 border-b border-black/10 py-6">
            <div className="mb-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">01 / Core principles</p>
              <h2 className="mt-1 text-[21px] font-bold tracking-[-0.025em] sm:text-[23px]">
                Six standards behind our journalism
              </h2>
              <p className="mt-1 max-w-[760px] text-[13px] leading-6 text-black/55">
                These principles guide our approach from the first stage of research through publication and correction.
              </p>
            </div>
            <div className="divide-y divide-black/10 border-y border-black/10">
              {principles.map((item) => (
                <article key={item.number} className="grid gap-1 py-3 sm:grid-cols-[34px_170px_minmax(0,1fr)] sm:gap-3">
                  <span className="text-[11px] font-bold tabular-nums text-[#D52B2B]">{item.number}</span>
                  <h3 className="text-[14px] font-bold">{item.title}</h3>
                  <p className="max-w-[700px] text-[13px] leading-6 text-black/65">{item.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="process" className="scroll-mt-6 border-b border-black/10 py-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">02 / Reporting process</p>
            <h2 className="mt-1 text-[21px] font-bold tracking-[-0.025em] sm:text-[23px]">How we report a story</h2>
            <p className="mt-1 max-w-[760px] text-[13px] leading-6 text-black/55">
              Journalism is a process, not just a published headline. Our approach starts with research and continues after publication.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {reportingSteps.map((step) => (
                <article key={step.number} className="border border-black/10 bg-white p-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-bold text-[#D52B2B]">{step.number}</span>
                    <h3 className="text-[14px] font-bold">{step.title}</h3>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-6 text-black/65">{step.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="sources" className="scroll-mt-6 border-b border-black/10 py-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">03 / Verification</p>
            <h2 className="mt-1 text-[21px] font-bold tracking-[-0.025em] sm:text-[23px]">Sources &amp; verification</h2>
            <p className="mt-2 max-w-[760px] text-[13px] leading-6 text-black/65">
              We prefer primary and authoritative sources whenever they are available. These can include official documents, public records, research papers, direct statements, original data and other verifiable material.
            </p>
            <ul className="mt-3 grid gap-x-6 gap-y-2 border-t border-black/10 pt-3 sm:grid-cols-2">
              {sourceTypes.map((source) => (
                <li key={source} className="flex gap-2 text-[13px] leading-6 text-black/65">
                  <span className="mt-[10px] h-1 w-1 shrink-0 bg-[#D52B2B]" />
                  {source}
                </li>
              ))}
            </ul>
          </section>

          <section id="claims" className="scroll-mt-6 border-b border-black/10 py-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">04 / Reporting responsibility</p>
            <h2 className="mt-1 text-[21px] font-bold tracking-[-0.025em] sm:text-[23px]">Claims, attribution and uncertainty</h2>
            <div className="mt-2 max-w-[760px] space-y-2 text-[13px] leading-6 text-black/65">
              <p>A claim made by a politician, organisation, company or individual is not automatically a verified fact. Where appropriate, we identify who made a claim and provide the relevant context around it.</p>
              <p>Developing stories can change as new information becomes available. We aim to distinguish confirmed information from early reports, allegations, estimates and unresolved claims.</p>
            </div>
          </section>

          <section id="corrections" className="scroll-mt-6 border-b border-black/10 py-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">05 / Corrections policy</p>
            <h2 className="mt-1 text-[21px] font-bold tracking-[-0.025em] sm:text-[23px]">When we get something wrong</h2>
            <div className="mt-2 max-w-[760px] space-y-2 text-[13px] leading-6 text-black/65">
              <p>Accuracy does not end at publication. If a substantive factual error is identified, we aim to correct the information and acknowledge the correction where appropriate.</p>
              <p>Minor spelling, grammar or formatting changes may be made without a correction notice when they do not alter the meaning of the story.</p>
            </div>
            <p className="mt-3 border-l-2 border-[#D52B2B] bg-white px-3 py-2 text-[13px] font-semibold leading-6">
              Readers can help us maintain accuracy by reporting factual concerns and providing relevant evidence.
            </p>
          </section>

          <section id="ai" className="scroll-mt-6 border-b border-black/10 py-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">06 / Technology</p>
            <h2 className="mt-1 text-[21px] font-bold tracking-[-0.025em] sm:text-[23px]">AI in our newsroom</h2>
            <div className="mt-2 max-w-[760px] space-y-2 text-[13px] leading-6 text-black/65">
              <p>AI tools may assist with research support, brainstorming, organisation, transcription or editing. However, AI generated output is not treated as truth on its own.</p>
              <p>Published factual claims remain subject to human editorial judgement and verification.</p>
            </div>
          </section>

          <section id="independence" className="scroll-mt-6 py-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D52B2B]">07 / Editorial independence</p>
            <h2 className="mt-1 text-[21px] font-bold tracking-[-0.025em] sm:text-[23px]">Conflicts of interest</h2>
            <div className="mt-2 max-w-[760px] space-y-2 text-[13px] leading-6 text-black/65">
              <p>Editorial decisions should remain independent from commercial, political or personal interests.</p>
              <p>Where a relevant conflict could affect how a story is understood, transparency and appropriate disclosure matter.</p>
            </div>
          </section>

          <div className="border-t border-black/10 pt-4">
            <Link href="/disclaimer" className="text-[12px] font-semibold text-black/65 underline decoration-[#D52B2B] underline-offset-4 hover:text-[#D52B2B]">
              Read our Disclaimer →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
