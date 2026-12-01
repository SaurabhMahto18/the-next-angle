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
          href="/privacy-policy"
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
        <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-7 lg:px-8">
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
            <div className="max-w-3xl py-7 sm:py-9">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">Reader information</p>
              <h1 className="mt-2 text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">Terms &amp; Conditions</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#555] sm:text-[15px]">
                The terms governing access to and use of The Next Angle, including our website, editorial content and digital services.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#777]">
                <span>Last updated: September 2026</span><span>14 sections</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section>
        <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-7 lg:px-8">
          <div className="grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
            {/* SIDE NAV */}
            <aside className="hidden border-r border-black/10 lg:block">
              <div className="sticky top-8 py-9 pr-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  On this page
                </p>

                <nav className="mt-4 space-y-2">
                  {sections.map((section) => (
                    <a
                      key={section.number}
                      href={`#section-${section.number}`}
                      className="group flex items-start gap-3 text-[12px] leading-4 text-[#777] transition-colors hover:text-[#0A0A0A]"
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
            <div className="max-w-3xl px-0 py-7 sm:py-9 lg:px-5 lg:py-9">
              {/* INTRO */}
              <Reveal>
                <div className="mb-1 border-b border-black/10 pb-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                    Terms of use
                  </p>

                  <h2 className="mt-4 text-xl font-bold tracking-[-0.025em] sm:text-2xl">
                    A straightforward agreement with our readers.
                  </h2>

                  <p className="mt-3 max-w-3xl text-sm leading-6 text-[#555]">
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
                      className="scroll-mt-8 border-b border-black/10 py-6 first:pt-3"
                    >
                      <div className="grid gap-5 sm:grid-cols-[42px_minmax(0,1fr)] sm:gap-5">
                        <div className="text-xs font-black tracking-[0.15em] text-[#F22B2B]">
                          {section.number}
                        </div>

                        <div>
                          <h2 className="text-xl font-bold tracking-[-0.025em] sm:text-[20px]">
                            {section.title}
                          </h2>

                          <div className="mt-3 space-y-3 text-[13px] leading-7 text-[#555]">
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
                <div className="mt-7 border-l-2 border-[#F22B2B] bg-white px-5 py-5 sm:px-7">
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

      
</main>
  );
}