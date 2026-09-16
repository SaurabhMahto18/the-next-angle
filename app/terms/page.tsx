import Link from "next/link";
import Reveal from "@/app/Reveal";

export const metadata = {
  title: "Terms & Conditions | The Next Angle",
  description:
    "Read the Terms & Conditions governing access to and use of The Next Angle India News website, content, services and digital platform.",
  keywords: [
    "The Next Angle Terms and Conditions",
    "The Next Angle terms",
    "terms and conditions",
    "website terms",
    "The Next Angle India News",
    "news website terms",
  ],
  alternates: {
    canonical: "/terms",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Terms & Conditions | The Next Angle",
    description:
      "Terms governing the use of The Next Angle website, content and digital services.",
    url: "/terms",
    siteName: "The Next Angle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms & Conditions | The Next Angle",
    description:
      "Read the terms governing access to and use of The Next Angle.",
  },
};

const sections = [
  {
    number: "01",
    title: "About these terms",
    paragraphs: [
      <>
        These Terms & Conditions govern your access to and use of the{" "}
        <strong>The Next Angle</strong> website and related digital services.
      </>,
      <>
        By accessing or using the website, you agree to comply with these
        terms. If you do not agree with any part of these terms, please do not
        use the website.
      </>,
    ],
  },
  {
    number: "02",
    title: "About The Next Angle",
    paragraphs: [
      <>
        The Next Angle is an independent news and analysis platform focused on
        India, the world and the stories shaping how we live and work.
      </>,
      <>
        Our journalism is intended to provide reporting, context, analysis,
        explainers and perspectives for a general audience.
      </>,
    ],
  },
  {
    number: "03",
    title: "Using our website",
    paragraphs: [
      <>
        You may access and use The Next Angle for lawful, personal and
        informational purposes.
      </>,
      <>
        You agree not to use the website in a way that could damage, disable,
        overburden or interfere with the operation of the website or prevent
        other users from accessing it.
      </>,
      <>
        You must not attempt to gain unauthorised access to systems, accounts,
        databases or technical infrastructure associated with The Next Angle.
      </>,
    ],
  },
  {
    number: "04",
    title: "Our content",
    paragraphs: [
      <>
        Articles, photographs, graphics, logos, videos, illustrations,
        designs, text and other material published on The Next Angle are
        provided for informational and editorial purposes.
      </>,
      <>
        While we aim for accuracy and reliability, news and information can
        change. Readers should consider the date, context and sources
        associated with individual stories.
      </>,
      <>
        Nothing published on the website should automatically be understood as
        professional legal, financial, medical, investment or other
        specialised advice.
      </>,
    ],
  },
  {
    number: "05",
    title: "Copyright and intellectual property",
    paragraphs: [
      <>
        Unless otherwise stated, the content, branding, visual identity and
        original material published by The Next Angle are protected by
        applicable intellectual property and copyright laws.
      </>,
      <>
        You may read, share and link to our published stories for legitimate
        personal, educational or informational purposes, provided that the
        original source is clearly identified.
      </>,
      <>
        Reproducing, republishing, modifying, distributing or commercially
        exploiting substantial portions of our content without appropriate
        permission may infringe applicable rights.
      </>,
    ],
  },
  {
    number: "06",
    title: "Sharing and linking to our stories",
    paragraphs: [
      <>
        We encourage readers to share links to The Next Angle stories through
        social platforms, messaging services and other legitimate channels.
      </>,
      <>
        When sharing our reporting, please retain the original headline,
        attribution and link where reasonably possible.
      </>,
    ],
  },
  {
    number: "07",
    title: "User submissions and communications",
    paragraphs: [
      <>
        If you submit information, feedback, story tips, documents or other
        material to The Next Angle, you are responsible for ensuring that you
        have the right to provide that material.
      </>,
      <>
        Sending information to us does not guarantee publication, attribution,
        confidentiality or a response.
      </>,
      <>
        We may review submitted material as part of our editorial or
        operational processes and may independently verify information before
        using it.
      </>,
    ],
  },
  {
    number: "08",
    title: "Editorial independence",
    paragraphs: [
      <>
        Contacting The Next Angle, submitting material or proposing a
        partnership does not guarantee that a story, opinion, product or
        commercial proposal will be published or accepted.
      </>,
      <>
        Editorial decisions are made according to our editorial approach and
        standards.
      </>,
      <>
        Our Editorial Standards provide additional information about accuracy,
        verification, corrections, fairness and editorial responsibility.
      </>,
    ],
  },
  {
    number: "09",
    title: "Third-party websites and services",
    paragraphs: [
      <>
        The website may contain links to external websites, platforms,
        services or resources operated by third parties.
      </>,
      <>
        These external websites are not controlled by The Next Angle. Their
        availability, content, security and privacy practices may be governed
        by their own terms and policies.
      </>,
      <>
        Following an external link is your decision and responsibility.
      </>,
    ],
  },
  {
    number: "10",
    title: "Accuracy and availability",
    paragraphs: [
      <>
        We make reasonable efforts to publish accurate and useful information,
        but we do not guarantee that every piece of content will always be
        complete, current, error-free or suitable for every purpose.
      </>,
      <>
        Content may be corrected, updated, amended, removed or replaced when
        circumstances require.
      </>,
      <>
        Website availability may also be affected by maintenance, technical
        problems, hosting issues, security incidents or circumstances outside
        our reasonable control.
      </>,
    ],
  },
  {
    number: "11",
    title: "Disclaimer and limitation of liability",
    paragraphs: [
      <>
        The Next Angle provides its website and editorial content on an
        informational basis. To the extent permitted by applicable law, we do
        not guarantee that the website or its content will meet every user's
        particular requirements.
      </>,
      <>
        To the extent permitted by applicable law, The Next Angle will not be
        responsible for losses or damages arising from reliance on information
        published on the website or from interruptions to website availability.
      </>,
      <>
        Nothing in these terms is intended to exclude or limit liability where
        such exclusion or limitation is not permitted by applicable law.
      </>,
    ],
  },
  {
    number: "12",
    title: "Privacy",
    paragraphs: [
      <>
        Your use of the website may involve the collection or processing of
        certain information as described in our Privacy Policy.
      </>,
      <>
        For information about cookies, analytics, newsletters and how
        information may be handled, please read our{" "}
        <Link
          href="/privacy"
          className="font-bold text-[#0A0A0A] underline decoration-[#F22B2B] underline-offset-4"
        >
          Privacy Policy
        </Link>
        .
      </>,
    ],
  },
  {
    number: "13",
    title: "Changes to these terms",
    paragraphs: [
      <>
        We may update these Terms & Conditions from time to time to reflect
        changes to our website, services, editorial operations or applicable
        legal requirements.
      </>,
      <>
        Updated terms will be published on this page. Your continued use of
        the website after an updated version is published may constitute
        acceptance of the revised terms to the extent permitted by applicable
        law.
      </>,
    ],
  },
  {
    number: "14",
    title: "Governing law and contact",
    paragraphs: [
      <>
        These Terms & Conditions are intended to be interpreted in accordance
        with applicable laws and regulations relevant to The Next Angle and
        your use of the website.
      </>,
      <>
        If you have questions about these terms, please contact The Next Angle
        through our{" "}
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

export default function TermsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://thenextangle.vercel.app/terms#webpage",
        url: "https://thenextangle.vercel.app/terms",
        name: "Terms & Conditions | The Next Angle",
        description:
          "Terms governing access to and use of The Next Angle website, content and digital services.",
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
            name: "Terms & Conditions",
            item: "https://thenextangle.vercel.app/terms",
          },
        ],
      },
    ],
  };

  return (
    <main className="bg-[#F7F5F0] text-[#0A0A0A]">
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      {/* TOP BAR + HERO */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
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
                      Terms and Conditions
                    </li>
                  </ol>
                </nav>
              </Reveal>
            </div>
          </div>

          <Reveal>
            <div className="grid gap-12 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-24 lg:py-10">
              <div>

                <h1 className="mt-5 max-w-5xl text-5xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl lg:text-8xl">
                  Terms &amp;
                  <br />
                  Conditions
                </h1>

                <p className="mt-7 max-w-2xl text-base leading-7 text-[#555] sm:text-lg sm:leading-8">
                  The terms that govern access to and use of The Next Angle,
                  including our website, editorial content and digital
                  services.
                </p>

                <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#777]">
                  <span>Last updated: September 2026</span>
                  <span>14 sections</span>
                </div>
              </div>

              <div className="border-l border-black/10 pl-6 lg:self-end">
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B]">
                  In plain language
                </p>

                <p className="mt-4 text-sm leading-7 text-[#555]">
                  These terms explain what you can expect from The Next Angle
                  and what we expect from people using our website and
                  content.
                </p>

                <div className="mt-6 border-t border-black/10 pt-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999]">
                    Related
                  </p>

                  <Link
                    href="/privacy"
                    className="mt-2 block text-sm font-bold transition-colors hover:text-[#F22B2B]"
                  >
                    Privacy Policy →
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* BLACK INTRO */}
      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-20">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                Reader agreement
              </p>

              <div>
                <h2 className="max-w-4xl text-3xl font-black leading-[1.05] tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                  Access to journalism comes with a few basic rules.
                </h2>

                <p className="mt-6 max-w-3xl text-sm leading-7 text-white/60 sm:text-base sm:leading-8">
                  Our goal is simple: keep The Next Angle open, useful and
                  trustworthy while protecting the journalism, technology and
                  people that make the publication possible.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MAIN CONTENT */}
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
                    Terms of use
                  </p>

                  <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                    A straightforward agreement with our readers.
                  </h2>

                  <p className="mt-5 max-w-3xl text-sm leading-7 text-[#555] sm:text-base sm:leading-8">
                    Please read these terms before using the website. They are
                    designed to explain the basic rights, responsibilities and
                    limitations associated with using The Next Angle.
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

              {/* LEGAL NOTE */}
              <Reveal>
                <div className="mt-12 border-l-4 border-[#F22B2B] bg-white px-5 py-5 sm:px-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                    Important
                  </p>

                  <p className="mt-3 text-sm leading-7 text-[#555]">
                    These Terms &amp; Conditions are intended to describe the
                    general terms of using The Next Angle. They do not replace
                    any rights or protections that cannot legally be excluded
                    or limited under applicable law.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* RELATED DOCUMENTS */}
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
              className="text-[#0A0A0A]"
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