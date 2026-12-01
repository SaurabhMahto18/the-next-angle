import Link from "next/link";
import Reveal from "@/app/Reveal";

export const metadata = {
  title: "Disclaimer | The Next Angle",
  description:
    "Read the Disclaimer governing the use of news, analysis, opinions, financial information and other content published by The Next Angle India News.",
  keywords: [
    "The Next Angle Disclaimer",
    "The Next Angle India News disclaimer",
    "news website disclaimer",
    "editorial disclaimer",
    "news content disclaimer",
    "financial information disclaimer",
  ],
  alternates: {
    canonical: "/disclaimer",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Disclaimer | The Next Angle",
    description:
      "Important information about the use of news, analysis and other content published by The Next Angle.",
    url: "/disclaimer",
    siteName: "The Next Angle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Disclaimer | The Next Angle",
    description:
      "Important information about content published by The Next Angle.",
  },
};

const sections = [
  {
    number: "01",
    title: "About this disclaimer",
    paragraphs: [
      <>
        This Disclaimer explains the limitations and conditions that apply to
        information published on <strong>The Next Angle</strong>.
      </>,
      <>
        The website provides news, reporting, analysis, explainers,
        perspectives and other information for general informational,
        educational and journalistic purposes.
      </>,
    ],
  },

  {
    number: "02",
    title: "Editorial information",
    paragraphs: [
      <>
        The Next Angle is an independent news and analysis platform focused on
        India, the world and the stories shaping how we live and work.
      </>,
      <>
        We make reasonable efforts to research, verify and present information
        responsibly. However, journalism often deals with developing events,
        incomplete information and circumstances that can change over time.
      </>,
      <>
        Information should therefore be considered in the context of the date
        and circumstances in which an article was published.
      </>,
    ],
  },

  {
    number: "03",
    title: "Accuracy and corrections",
    paragraphs: [
      <>
        We aim to publish information that is accurate, relevant and useful to
        our readers. Despite these efforts, we cannot guarantee that every
        article will always be completely accurate, complete or current.
      </>,
      <>
        News developments may occur after publication, and previously
        available information may later be clarified, updated or corrected.
      </>,
      <>
        When a substantive factual error is identified, The Next Angle may
        update or correct the relevant article in accordance with our
        editorial standards.
      </>,
      <>
        If you believe an article contains a factual error, please contact us
        with specific information that can help our editorial team review the
        issue.
      </>,
    ],
  },

  {
    number: "04",
    title: "News, analysis and opinion",
    paragraphs: [
      <>
        The Next Angle publishes different forms of editorial content,
        including news reports, explainers, analysis, features and
        perspectives.
      </>,
      <>
        Factual reporting is intended to present information about events and
        developments, while analysis and opinion may include interpretation,
        commentary or argument.
      </>,
      <>
        Views expressed in an individual opinion or perspective article should
        not automatically be interpreted as the institutional position of The
        Next Angle.
      </>,
    ],
  },

  {
    number: "05",
    title: "No professional advice",
    paragraphs: [
      <>
        Information published on The Next Angle is not intended to constitute
        professional legal, medical, financial, tax, investment, accounting,
        career or other specialised advice.
      </>,
      <>
        Readers should consult an appropriately qualified professional before
        making decisions that require specialised knowledge or professional
        advice.
      </>,
      <>
        The information provided on this website should not be treated as a
        substitute for advice from a qualified professional.
      </>,
    ],
  },

  {
    number: "06",
    title: "Financial and investment information",
    paragraphs: [
      <>
        Articles covering markets, companies, businesses, investments,
        financial products, economic developments or related subjects are
        published for general informational and journalistic purposes.
      </>,
      <>
        Nothing published by The Next Angle should be interpreted as a
        recommendation, solicitation, endorsement or personalised investment
        advice.
      </>,
      <>
        Financial decisions involve risk. Readers should conduct their own
        research and consult an appropriately qualified financial professional
        where necessary.
      </>,
    ],
  },

  {
    number: "07",
    title: "Third-party sources and links",
    paragraphs: [
      <>
        Our stories may reference, quote, link to or embed material from
        government agencies, public institutions, companies, research
        organisations, social platforms, publications and other third-party
        sources.
      </>,
      <>
        The inclusion of a third-party source or link does not necessarily mean
        that The Next Angle endorses the organisation, product, service,
        website or viewpoint associated with it.
      </>,
      <>
        External websites operate independently and may have their own terms,
        privacy policies and practices.
      </>,
    ],
  },

  {
    number: "08",
    title: "External information",
    paragraphs: [
      <>
        Information obtained from external sources may form part of our
        reporting and editorial research.
      </>,
      <>
        We may assess information from such sources before publication, but we
        cannot guarantee the accuracy, completeness or continued availability
        of information maintained by third parties.
      </>,
      <>
        Readers should consult original or primary sources where appropriate,
        particularly when making important decisions.
      </>,
    ],
  },

  {
    number: "09",
    title: "AI-assisted editorial work",
    paragraphs: [
      <>
        The Next Angle may use artificial intelligence tools in limited parts
        of its editorial and production workflow.
      </>,
      <>
        Such uses may include research assistance, brainstorming,
        organisation, transcription, editing or other production-related
        tasks.
      </>,
      <>
        AI-generated output is not treated as an independent source of truth.
        Published factual claims remain subject to human editorial review and
        verification.
      </>,
      <>
        More information about our approach to AI can be found in our{" "}
        <Link
          href="/editorial-standards"
          className="font-bold text-[#0A0A0A] underline decoration-[#F22B2B] underline-offset-4"
        >
          Editorial Standards
        </Link>
        .
      </>,
    ],
  },

  {
    number: "10",
    title: "Website availability",
    paragraphs: [
      <>
        We make reasonable efforts to keep The Next Angle accessible and
        functioning properly.
      </>,
      <>
        However, we do not guarantee that the website will always be available,
        uninterrupted, secure or free from technical errors.
      </>,
      <>
        Website access may occasionally be affected by maintenance, hosting
        problems, technical failures, security incidents, network issues or
        circumstances outside our reasonable control.
      </>,
    ],
  },

  {
    number: "11",
    title: "No guarantee of completeness",
    paragraphs: [
      <>
        News and information are continuously developing. An article may
        reflect information that was reasonably available to our editorial
        team at the time of publication.
      </>,
      <>
        Subsequent developments, new evidence, additional sources or changes
        in circumstances may alter the understanding of an issue.
      </>,
      <>
        Readers should therefore consider publication dates and subsequent
        updates when relying on information published on the website.
      </>,
    ],
  },

  {
    number: "12",
    title: "User responsibility",
    paragraphs: [
      <>
        Readers are responsible for how they use information published on The
        Next Angle.
      </>,
      <>
        We encourage readers to consider the context of individual stories,
        consult primary or authoritative sources where appropriate and seek
        professional advice when necessary.
      </>,
      <>
        Decisions made based on information found on this website remain the
        responsibility of the person making those decisions.
      </>,
    ],
  },

  {
    number: "13",
    title: "Limitation of liability",
    paragraphs: [
      <>
        To the extent permitted by applicable law, The Next Angle does not
        guarantee that its website, services or editorial content will meet
        every user's particular requirements.
      </>,
      <>
        To the extent permitted by applicable law, The Next Angle will not be
        responsible for losses or damages arising from reliance on information
        published on the website or from interruptions to website availability.
      </>,
      <>
        Nothing in this Disclaimer is intended to exclude or limit liability
        where such exclusion or limitation is not permitted by applicable law.
      </>,
    ],
  },

  {
    number: "14",
    title: "Changes to this disclaimer",
    paragraphs: [
      <>
        The Next Angle may update this Disclaimer from time to time to reflect
        changes to our editorial practices, website features, services or
        applicable requirements.
      </>,
      <>
        Any updated version will be published on this page. Readers are
        encouraged to review this page periodically for the latest version.
      </>,
    ],
  },

  {
    number: "15",
    title: "Contact us",
    paragraphs: [
      <>
        If you have questions about this Disclaimer, our editorial practices
        or information published on the website, you can contact The Next
        Angle.
      </>,
      <>
        Email:{" "}
        <a
          href="mailto:hello.thenextangle@gmail.com"
          className="font-bold text-[#0A0A0A] underline decoration-[#F22B2B] underline-offset-4"
        >
          hello.thenextangle@gmail.com
        </a>
      </>,
      <>
        You can also use our{" "}
        <Link
          href="/contact"
          className="font-bold text-[#0A0A0A] underline decoration-[#F22B2B] underline-offset-4"
        >
          Contact Us
        </Link>{" "}
        page.
      </>,
    ],
  },
];

export default function DisclaimerPage() {
  const siteUrl = "https://thenextangle.vercel.app";
  const pageUrl = `${siteUrl}/disclaimer`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Disclaimer | The Next Angle",
        description:
          "Disclaimer governing the use of news, analysis and other content published by The Next Angle.",
        isPartOf: {
          "@type": "WebSite",
          name: "The Next Angle",
          url: `${siteUrl}/`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Disclaimer", item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#171717]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Compact page header */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mb-3">
              <ol className="flex flex-wrap items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-black/45">
                <li>
                  <Link href="/" className="transition-colors hover:text-[#D52B2B]">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-[#D52B2B]">/</li>
                <li aria-current="page" className="text-black/80">Disclaimer</li>
              </ol>
            </nav>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="font-sans text-2xl font-bold leading-tight tracking-[-0.03em] text-[#171717] sm:text-[30px]">
                  Disclaimer
                </h1>
                <p className="mt-1 max-w-3xl text-xs leading-5 text-black/60 sm:text-[13px]">
                  Information about the accuracy, use and limitations of content published by The Next Angle.
                </p>
              </div>
              <Link
                href="/editorial-standards"
                className="shrink-0 text-[11px] font-semibold text-black underline decoration-[#D52B2B] underline-offset-4 transition-colors hover:text-[#D52B2B]"
              >
                Editorial Standards →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Compact section navigation for mobile */}
      <div className="border-b border-black/10 bg-white lg:hidden">
        <nav aria-label="Jump to disclaimer section" className="mx-auto flex max-w-[1200px] gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {sections.map((section) => (
            <a
              key={section.number}
              href={`#section-${section.number}`}
              className="shrink-0 border border-black/10 px-2 py-1 text-[9px] font-semibold text-black/65"
            >
              {section.number} · {section.title}
            </a>
          ))}
        </nav>
      </div>

      {/* Main policy content */}
      <section className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[190px_minmax(0,900px)] lg:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-6 py-7">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                On this page
              </p>
              <nav aria-label="Disclaimer sections" className="mt-3 space-y-2">
                {sections.map((section) => (
                  <a
                    key={section.number}
                    href={`#section-${section.number}`}
                    className="group flex items-start gap-3 text-[12px] leading-5 text-black/50 transition-colors hover:text-black"
                  >
                    <span className="shrink-0 font-bold tabular-nums text-[#D52B2B]">
                      {section.number}
                    </span>
                    <span>{section.title}</span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <div className="min-w-0 py-6 sm:py-8 lg:py-9">
            <Reveal>
              <div className="border-b border-black/10 pb-5 sm:pb-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Important information
                </p>
                <h2 className="mt-2 font-sans text-2xl font-extrabold leading-tight tracking-[-0.03em] sm:text-[30px]">
                  Understanding the information we publish
                </h2>
                <p className="mt-2 max-w-[760px] text-[15px] leading-7 text-black/60">
                  The following sections explain the general limitations that
                  apply when reading, sharing or relying on information
                  published by The Next Angle.
                </p>
              </div>
            </Reveal>

            <div>
              {sections.map((section) => (
                <Reveal key={section.number}>
                  <article
                    id={`section-${section.number}`}
                    className="scroll-mt-24 border-b border-black/10 py-5 sm:py-6"
                  >
                    <div className="grid gap-3 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-5">
                      <span className="pt-1 text-[11px] font-bold tracking-[0.12em] text-[#D52B2B]">
                        {section.number}
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-sans text-xl font-extrabold leading-snug tracking-[-0.025em] sm:text-[20px]">
                          {section.title}
                        </h2>
                        <div className="mt-3 max-w-[760px] space-y-2.5 text-sm leading-6 text-black/65 sm:text-[13px] sm:leading-7">
                          {section.paragraphs.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="mt-5 border border-black/10 bg-white p-4 sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Important
                </p>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-black/60">
                  This Disclaimer explains the general limitations surrounding
                  information published on The Next Angle. It does not replace
                  or remove any rights, protections or obligations that cannot
                  legally be excluded or limited under applicable law.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Related pages */}
      <section className="border-t border-black/10">
        <div className="mx-auto w-full max-w-[1340px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <Reveal>
            <div className="mb-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                More information
              </p>
              <h2 className="mt-1 font-sans text-xl font-bold tracking-[-0.025em] sm:text-2xl">
                How we operate
              </h2>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <Link
                href="/privacy-policy"
                className="group border border-black/10 bg-white p-4 transition-colors duration-200 hover:border-black hover:bg-[#171717] hover:text-white sm:p-5"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">01 / Privacy</p>
                <h3 className="mt-4 font-sans text-lg font-bold tracking-[-0.02em] sm:text-xl">Privacy Policy</h3>
                <p className="mt-2 text-sm leading-6 text-black/55 group-hover:text-white/60">
                  How we handle information, cookies, analytics and newsletter data.
                </p>
                <span className="mt-3 inline-block text-[10px] font-bold uppercase tracking-[0.16em]">
                  Read privacy policy <span aria-hidden="true">→</span>
                </span>
              </Link>

              <Link
                href="/editorial-standards"
                className="group border border-black/10 bg-white p-4 transition-colors duration-200 hover:border-black hover:bg-[#171717] hover:text-white sm:p-5"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">02 / Editorial</p>
                <h3 className="mt-4 font-sans text-lg font-bold tracking-[-0.02em] sm:text-xl">Editorial Standards</h3>
                <p className="mt-2 text-sm leading-6 text-black/55 group-hover:text-white/60">
                  How we approach accuracy, verification, corrections and editorial responsibility.
                </p>
                <span className="mt-3 inline-block text-[10px] font-bold uppercase tracking-[0.16em]">
                  Read standards <span aria-hidden="true">→</span>
                </span>
              </Link>

              <Link
                href="/contact"
                className="group border border-black/10 bg-white p-4 transition-colors duration-200 hover:border-black hover:bg-[#171717] hover:text-white sm:p-5"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">03 / Contact</p>
                <h3 className="mt-4 font-sans text-lg font-bold tracking-[-0.02em] sm:text-xl">Contact The Newsroom</h3>
                <p className="mt-2 text-sm leading-6 text-black/55 group-hover:text-white/60">
                  Send a story tip, correction, editorial enquiry or general feedback.
                </p>
                <span className="mt-3 inline-block text-[10px] font-bold uppercase tracking-[0.16em]">
                  Contact us <span aria-hidden="true">→</span>
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    </main>
  );
}
