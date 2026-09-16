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
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id":
          "https://thenextangle.vercel.app/disclaimer#webpage",
        url: "https://thenextangle.vercel.app/disclaimer",
        name: "Disclaimer | The Next Angle",
        description:
          "Disclaimer governing the use of news, analysis and other content published by The Next Angle.",
        isPartOf: {
          "@type": "WebSite",
          name: "The Next Angle",
          url: "https://thenextangle.vercel.app/",
        },
      },

      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://thenextangle.vercel.app/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Disclaimer",
            item: "https://thenextangle.vercel.app/disclaimer",
          },
        ],
      },
    ],
  };

  return (
    <main className="bg-[#F7F5F0] text-[#0A0A0A]">
      {/* =====================================================
          JSON-LD
      ===================================================== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      {/* =====================================================
          TOP BAR + HERO
      ===================================================== */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">

          {/* BREADCRUMB */}
          <div className="w-full border-b border-black/15">
            <div className="mx-auto w-full max-w-[1440px] px-0">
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
                      Disclaimer
                    </li>
                  </ol>
                </nav>
              </Reveal>
            </div>
          </div>

          {/* HERO */}
          <Reveal>
            <div className="grid gap-12 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-24 lg:py-10">

              <div>

                <h1 className="mt-5 max-w-5xl text-5xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl lg:text-8xl">
                  Disclaimer
                  <br />
                  &amp; Important Notes
                </h1>

                <p className="mt-7 max-w-2xl text-base leading-7 text-[#555] sm:text-lg sm:leading-8">
                  Important information about the accuracy, use, limitations
                  and interpretation of content published by The Next Angle.
                </p>

                <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#777]">
                  <span>Last updated: September 2026</span>
                  <span>15 sections</span>
                </div>
              </div>

              <div className="border-l border-black/10 pl-6 lg:self-end">
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B]">
                  In plain language
                </p>

                <p className="mt-4 text-sm leading-7 text-[#555]">
                  Our journalism is intended to inform and provide context.
                  This page explains what readers should understand before
                  relying on information published on the website.
                </p>

                <div className="mt-6 border-t border-black/10 pt-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999]">
                    Related
                  </p>

                  <Link
                    href="/editorial-standards"
                    className="mt-2 block text-sm font-bold transition-colors hover:text-[#F22B2B]"
                  >
                    Editorial Standards →
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          BLACK INTRO
      ===================================================== */}
      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-20">

              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                A note to readers
              </p>

              <div>
                <h2 className="max-w-4xl text-3xl font-black leading-[1.05] tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                  Journalism can inform you. It should also tell you where its
                  limits are.
                </h2>

                <p className="mt-6 max-w-3xl text-sm leading-7 text-white/60 sm:text-base sm:leading-8">
                  News develops, information changes and different forms of
                  editorial content serve different purposes. This Disclaimer
                  exists to make those boundaries clear.
                </p>
              </div>

            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}
      <section>
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">

          <div className="grid lg:grid-cols-[260px_minmax(0,1fr)]">

            {/* SIDE NAV */}
            <aside className="hidden border-r border-black/10 lg:block">
              <div className="sticky top-8 py-16 pr-8">

                <p className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  On this page
                </p>

                <nav className="mt-6 space-y-3">
                  {sections.map((section) => (
                    <a
                      key={section.number}
                      href={`#section-${section.number}`}
                      className="group flex items-start gap-3 text-[13px] leading-5 text-[#777] transition-colors hover:text-[#0A0A0A]"
                    >
                      <span className="font-bold text-[#F22B2B]">
                        {section.number}
                      </span>

                      <span>{section.title}</span>
                    </a>
                  ))}
                </nav>

              </div>
            </aside>

            {/* CONTENT */}
            <div className="max-w-4xl px-0 py-8 sm:py-10 lg:px-8 lg:py-12">

              {/* INTRO */}
              <Reveal>
                <div className="mb-2 border-b border-black/10 pb-10">

                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                    Important information
                  </p>

                  <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                    Understanding the information we publish.
                  </h2>

                  <p className="mt-5 max-w-3xl text-sm leading-7 text-[#555] sm:text-base sm:leading-8">
                    The following sections explain the general limitations
                    that apply when reading, sharing or relying on information
                    published by The Next Angle.
                  </p>

                </div>
              </Reveal>

              {/* SECTIONS */}
              <div>
                {sections.map((section) => (
                  <Reveal key={section.number}>
                    <article
                      id={`section-${section.number}`}
                      className="scroll-mt-8 border-b border-black/10 py-10 first:pt-4"
                    >
                      <div className="grid gap-5 sm:grid-cols-[70px_minmax(0,1fr)] sm:gap-8">

                        <div className="text-xs font-black tracking-[0.15em] text-[#F22B2B]">
                          {section.number}
                        </div>

                        <div>
                          <h2 className="text-2xl font-black tracking-[-0.035em] sm:text-3xl">
                            {section.title}
                          </h2>

                          <div className="mt-5 space-y-4 text-base leading-8 text-[#555]">
                            {section.paragraphs.map(
                              (paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                              )
                            )}
                          </div>
                        </div>

                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>

              {/* LEGAL NOTE */}
              <Reveal>
                <div className="mt-12 border-l-4 border-[#F22B2B] bg-white px-5 py-5 sm:px-7">

                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                    Important
                  </p>

                  <p className="mt-3 text-sm leading-7 text-[#555]">
                    This Disclaimer is intended to explain the general
                    limitations surrounding information published on The Next
                    Angle. It does not replace or remove any rights,
                    protections or obligations that cannot legally be excluded
                    or limited under applicable law.
                  </p>

                </div>
              </Reveal>

            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          RELATED DOCUMENTS
      ===================================================== */}
      <section className="border-t border-black/10">

        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">

          <Reveal>
            <div className="mb-9">

              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                More information
              </p>

              <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                How we operate.
              </h2>

            </div>
          </Reveal>

          <div className="grid gap-3 md:grid-cols-3">

            {/* PRIVACY */}
            <Reveal>
              <Link
                href="/privacy"
                className="group block min-h-[220px] border border-black/10 bg-white p-7 transition-colors duration-300 hover:bg-[#0A0A0A] hover:text-white sm:p-8"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  01 / Privacy
                </p>

                <h3 className="mt-10 text-2xl font-black tracking-[-0.03em]">
                  Privacy Policy
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#666] group-hover:text-white/60">
                  How we handle information, cookies, analytics and newsletter
                  data.
                </p>

                <span className="mt-6 block text-[10px] font-bold uppercase tracking-[0.2em]">
                  Read Privacy Policy →
                </span>
              </Link>
            </Reveal>

            {/* EDITORIAL */}
            <Reveal>
              <Link
                href="/editorial-standards"
                className="group block min-h-[220px] border border-black/10 bg-white p-7 transition-colors duration-300 hover:bg-[#0A0A0A] hover:text-white sm:p-8"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  02 / Editorial
                </p>

                <h3 className="mt-10 text-2xl font-black tracking-[-0.03em]">
                  Editorial Standards
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#666] group-hover:text-white/60">
                  How we approach accuracy, verification, corrections and
                  editorial responsibility.
                </p>

                <span className="mt-6 block text-[10px] font-bold uppercase tracking-[0.2em]">
                  Read Standards →
                </span>
              </Link>
            </Reveal>

            {/* CONTACT */}
            <Reveal>
              <Link
                href="/contact"
                className="group block min-h-[220px] border border-black/10 bg-white p-7 transition-colors duration-300 hover:bg-[#0A0A0A] hover:text-white sm:p-8"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  03 / Contact
                </p>

                <h3 className="mt-10 text-2xl font-black tracking-[-0.03em]">
                  Contact The Newsroom
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#666] group-hover:text-white/60">
                  Send a story tip, correction, editorial enquiry or general
                  feedback.
                </p>

                <span className="mt-6 block text-[10px] font-bold uppercase tracking-[0.2em]">
                  Contact Us →
                </span>
              </Link>
            </Reveal>

          </div>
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
              className="text-[#0A0A0A]"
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