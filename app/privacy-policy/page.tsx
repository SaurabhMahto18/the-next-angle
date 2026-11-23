import Link from "next/link";
import Reveal from "@/app/Reveal";

export const metadata = {
  title: "Privacy Policy | The Next Angle",
  description:
    "Learn how The Next Angle may collect, use, store and protect information when you visit, read, subscribe to or interact with our publication.",
  keywords: [
    "The Next Angle privacy policy",
    "reader privacy",
    "data privacy",
    "cookies policy",
    "newsletter privacy",
  ],
  alternates: { canonical: "/privacy-policy" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Privacy Policy | The Next Angle",
    description:
      "How The Next Angle handles information, cookies, analytics, newsletter data and reader privacy.",
    url: "/privacy-policy",
    siteName: "The Next Angle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | The Next Angle",
    description:
      "How The Next Angle handles information and protects reader privacy.",
  },
};

const sections = [
  {
    number: "01",
    title: "About this policy",
    text: (
      <>
        This Privacy Policy explains how <strong>The Next Angle</strong> may
        collect, use, store and protect information when you visit, read,
        subscribe to or otherwise interact with our website and related digital
        services.
      </>
    ),
  },
  {
    number: "02",
    title: "Information we collect",
    text: (
      <>
        We may receive information that you voluntarily provide to us. This can
        include your email address when you subscribe to our newsletter,
        contact us, submit feedback or otherwise communicate with The Next
        Angle.
      </>
    ),
    extra: (
      <p>
        Depending on how you use the website, we may also receive limited
        technical and usage information, such as browser type, device type,
        approximate location, pages visited, referring pages and general
        interaction data.
      </p>
    ),
  },
  {
    number: "03",
    title: "How we use information",
    text: (
      <>
        Information may be used to operate, maintain and improve The Next Angle,
        understand how readers use our platform, communicate with subscribers,
        respond to enquiries, improve editorial products and maintain website
        security.
      </>
    ),
  },
  {
    number: "04",
    title: "Newsletter and communications",
    text: (
      <>
        If you subscribe to a newsletter or other reader communication from The
        Next Angle, your email address may be used to send editorial updates,
        newsletters and information related to our publication.
      </>
    ),
    extra: (
      <p>
        You can unsubscribe from promotional or newsletter communications at
        any time by using the unsubscribe mechanism included in the relevant
        communication.
      </p>
    ),
  },
  {
    number: "05",
    title: "Cookies and similar technologies",
    text: (
      <>
        The Next Angle may use cookies and similar technologies to support
        website functionality, remember certain preferences, understand
        audience behaviour and improve the reader experience.
      </>
    ),
    extra: (
      <p>
        Some cookies may be placed by third-party services used on the website.
        Your browser may allow you to manage or restrict cookies, although
        disabling certain cookies can affect website functionality.
      </p>
    ),
  },
  {
    number: "06",
    title: "Analytics and measurement",
    text: (
      <>
        We may use analytics or measurement technologies to understand how
        readers discover and use our website. This information can help us
        identify technical problems, understand audience interests and improve
        our journalism and digital experience.
      </>
    ),
  },
  {
    number: "07",
    title: "Third-party services",
    text: (
      <>
        Some features of The Next Angle may depend on third-party providers,
        such as hosting, analytics, newsletter delivery, security, embedded
        media or other technical services.
      </>
    ),
    extra: (
      <p>
        These providers may process certain information as necessary to provide
        their services and may operate under their own privacy policies and
        terms.
      </p>
    ),
  },
  {
    number: "08",
    title: "Data retention",
    text: (
      <>
        We retain information only for as long as reasonably necessary for the
        purposes for which it was collected, to provide requested services,
        meet legitimate operational requirements or comply with applicable
        legal obligations.
      </>
    ),
  },
  {
    number: "09",
    title: "Data security",
    text: (
      <>
        We take reasonable technical and organisational measures to protect
        information handled through our website against unauthorised access,
        misuse, loss or alteration.
      </>
    ),
    extra: (
      <p>
        However, no website, internet transmission or electronic storage system
        can be guaranteed to be completely secure.
      </p>
    ),
  },
  {
    number: "10",
    title: "Your privacy choices",
    text: (
      <>
        Depending on your relationship with The Next Angle and applicable law,
        you may have choices regarding information you provide to us. These may
        include unsubscribing from communications, managing browser cookies or
        contacting us about information associated with your interaction with
        the website.
      </>
    ),
  },
  {
    number: "11",
    title: "Children's privacy",
    text: (
      <>
        The Next Angle is a general-interest news and information platform. We
        do not knowingly seek to collect personal information from children in
        circumstances where such collection is not appropriate or permitted by
        applicable law.
      </>
    ),
  },
  {
    number: "12",
    title: "Changes to this policy",
    text: (
      <>
        We may update this Privacy Policy when our website, services,
        technology or legal obligations change. When we make material changes,
        the revised policy will be published on this page along with an updated
        revision date.
      </>
    ),
  },
  {
    number: "13",
    title: "Contact",
    text: (
      <>
        If you have questions about this Privacy Policy, our data practices or
        how information is handled through The Next Angle, contact our team
        through the publication's contact page.
      </>
    ),
  },
];

const siteUrl = "https://thenextangle.vercel.app";

export default function PrivacyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/privacy-policy#webpage`,
        url: `${siteUrl}/privacy-policy`,
        name: "Privacy Policy | The Next Angle",
        description:
          "Privacy Policy explaining how The Next Angle handles information, cookies, analytics, newsletters and reader privacy.",
        isPartOf: {
          "@type": "WebSite",
          name: "The Next Angle",
          url: `${siteUrl}/`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Privacy Policy",
            item: `${siteUrl}/privacy-policy`,
          },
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

      {/* Page introduction */}
      <section className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-7 lg:px-10">
          <Reveal>
            <nav aria-label="Breadcrumb" className="py-4">
              <ol className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45">
                <li>
                  <Link href="/" className="transition-colors hover:text-[#D52B2B]">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-[#D52B2B]">/</li>
                <li aria-current="page" className="text-black/80">
                  Privacy Policy
                </li>
              </ol>
            </nav>
          </Reveal>

          <div className="grid gap-8 pb-12 pt-8 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-end lg:gap-16 lg:pb-16 lg:pt-12">
            <Reveal>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D52B2B]">
                The Next Angle · Reader information
              </p>
              <h1 className="mt-4 max-w-3xl font-serif text-[clamp(2.65rem,6vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.045em]">
                Privacy Policy
              </h1>
              <p className="mt-5 max-w-2xl text-[15px] leading-7 text-black/60 sm:text-base sm:leading-8">
                A clear explanation of how information may be handled when you
                read, subscribe to or interact with The Next Angle.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-black/45">
                <span>Last updated: November 2026</span>
                <span>13 sections</span>
              </div>
            </Reveal>

            <Reveal>
              <aside className="border-l-2 border-[#D52B2B] py-1 pl-5 lg:mb-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Our approach
                </p>
                <p className="mt-3 text-sm leading-7 text-black/60">
                  Privacy information should be accessible. This page outlines
                  what information may be collected and why it may be used.
                </p>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Reader-first statement */}
      <section className="bg-[#171717] text-white">
        <div className="mx-auto grid w-full max-w-[1240px] gap-6 px-5 py-10 sm:px-7 sm:py-12 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-14 lg:px-10 lg:py-14">
          <Reveal>
            <p className="pt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F04A43]">
              Reader first
            </p>
          </Reveal>
          <Reveal>
            <div>
              <h2 className="max-w-3xl font-serif text-2xl leading-tight tracking-[-0.025em] sm:text-3xl lg:text-[2.5rem]">
                Your information should support the experience — not define it.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60 sm:text-[15px]">
                You can read most of The Next Angle without creating an
                account. Some features, such as newsletters or direct
                communication, may require information that you choose to
                provide.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Policy content */}
      <section className="mx-auto w-full max-w-[1240px] px-5 sm:px-7 lg:px-10">
        <div className="grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-8 py-14">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                On this page
              </p>
              <nav aria-label="Privacy policy sections" className="mt-5 space-y-3">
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

          <div className="min-w-0 py-10 sm:py-12 lg:py-14">
            <Reveal>
              <div className="border-b border-black/10 pb-8 sm:pb-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Privacy & data
                </p>
                <h2 className="mt-3 font-serif text-2xl leading-tight tracking-[-0.025em] sm:text-3xl">
                  What this means for readers
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-black/60 sm:text-[15px]">
                  We aim to explain our information practices in straightforward
                  language. The sections below describe the types of information
                  that may be handled and the purposes for which it may be used.
                </p>
              </div>
            </Reveal>

            <div>
              {sections.map((section) => (
                <Reveal key={section.number}>
                  <article
                    id={`section-${section.number}`}
                    className="scroll-mt-24 border-b border-black/10 py-8 sm:py-9"
                  >
                    <div className="grid gap-3 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-5">
                      <span className="pt-1 text-[11px] font-bold tracking-[0.12em] text-[#D52B2B]">
                        {section.number}
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-serif text-xl leading-snug tracking-[-0.02em] sm:text-[1.55rem]">
                          {section.title}
                        </h2>
                        <div className="mt-3 max-w-3xl space-y-3 text-sm leading-7 text-black/65 sm:text-[15px] sm:leading-[1.9]">
                          <p>{section.text}</p>
                          {section.extra}
                          {section.number === "13" && (
                            <p>
                              <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 font-semibold text-[#D52B2B] transition-colors hover:text-black"
                              >
                                Visit our contact page <span aria-hidden="true">→</span>
                              </Link>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="mt-8 border border-black/10 bg-white p-5 sm:p-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  Please note
                </p>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-black/60">
                  This Privacy Policy describes our general approach to
                  information handled through The Next Angle. Specific
                  third-party services integrated into the website may have
                  additional privacy policies and terms that apply to their own
                  processing activities.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Related pages */}
      <section className="border-t border-black/10">
        <div className="mx-auto w-full max-w-[1240px] px-5 py-10 sm:px-7 sm:py-14 lg:px-10">
          <Reveal>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  More about us
                </p>
                <h2 className="mt-2 font-serif text-2xl tracking-[-0.025em] sm:text-3xl">
                  Related information
                </h2>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Link
                href="/editorial-standards"
                className="group border border-black/10 bg-white p-6 transition-colors duration-200 hover:border-black hover:bg-[#171717] hover:text-white sm:p-7"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  Editorial
                </p>
                <h3 className="mt-3 font-serif text-xl tracking-[-0.02em] sm:text-2xl">
                  Editorial Standards
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-black/55 group-hover:text-white/60">
                  How we research, verify, write, correct and approach
                  journalism.
                </p>
                <span className="mt-5 inline-block text-[10px] font-bold uppercase tracking-[0.16em]">
                  Read standards <span aria-hidden="true">→</span>
                </span>
              </Link>

              <Link
                href="/about"
                className="group border border-black/10 bg-white p-6 transition-colors duration-200 hover:border-black hover:bg-[#171717] hover:text-white sm:p-7"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                  About
                </p>
                <h3 className="mt-3 font-serif text-xl tracking-[-0.02em] sm:text-2xl">
                  About The Next Angle
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-black/55 group-hover:text-white/60">
                  Discover the idea, editorial philosophy and perspective
                  behind the publication.
                </p>
                <span className="mt-5 inline-block text-[10px] font-bold uppercase tracking-[0.16em]">
                  About us <span aria-hidden="true">→</span>
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Compact page footer */}
      <footer className="border-t border-black/10">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-4 px-5 py-6 sm:px-7 md:flex-row md:items-center md:justify-between lg:px-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">
            © 2026 The Next Angle
          </p>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.13em]">
            <Link href="/about" className="text-black/50 transition-colors hover:text-[#D52B2B]">About</Link>
            <Link href="/editorial-standards" className="text-black/50 transition-colors hover:text-[#D52B2B]">Editorial Standards</Link>
            <Link href="/privacy-policy" aria-current="page" className="text-black">Privacy</Link>
            <Link href="/terms" className="text-black/50 transition-colors hover:text-[#D52B2B]">Terms</Link>
            <Link href="/disclaimer" className="text-black/50 transition-colors hover:text-[#D52B2B]">Disclaimer</Link>
            <Link href="/contact" className="text-black/50 transition-colors hover:text-[#D52B2B]">Contact</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
