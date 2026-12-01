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

      {/* Compact page heading */}
      <header className="border-b border-black/10">
        <div className="mx-auto w-full max-w-[1120px] px-5 py-4 sm:px-7 sm:py-5 lg:px-8">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mb-3">
              <ol className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">
                <li><Link href="/" className="transition-colors hover:text-[#D52B2B]">Home</Link></li>
                <li aria-hidden="true" className="text-[#D52B2B]">/</li>
                <li aria-current="page" className="text-black/80">Privacy Policy</li>
              </ol>
            </nav>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-[28px] font-bold leading-tight tracking-[-0.035em] text-[#171717] sm:text-[32px]">
                  Privacy Policy
                </h1>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-black/60 sm:text-sm">
                  How The Next Angle may collect, use and protect information when you use our website.
                </p>
              </div>
              <span className="pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-black/40">
                Updated November 2026 · 13 sections
              </span>
            </div>
          </Reveal>
        </div>
      </header>

      {/* Policy content */}
      <section className="mx-auto w-full max-w-[1120px] px-5 sm:px-7 lg:px-8">
        <div className="grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-6 py-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                On this page
              </p>
              <nav aria-label="Privacy policy sections" className="mt-4 space-y-2">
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
                  Privacy & data
                </p>
                <h2 className="mt-2 text-[22px] font-bold leading-tight tracking-[-0.025em] sm:text-[26px]">
                  What this means for readers
                </h2>
                <p className="mt-2.5 max-w-2xl text-[13px] leading-6 text-black/60 sm:text-sm">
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
                    className="scroll-mt-20 border-b border-black/10 py-5 sm:py-6"
                  >
                    <div className="grid gap-2 sm:grid-cols-[36px_minmax(0,1fr)] sm:gap-4">
                      <span className="pt-1 text-[11px] font-bold tracking-[0.12em] text-[#D52B2B]">
                        {section.number}
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-[18px] font-bold leading-snug tracking-[-0.02em] sm:text-xl">
                          {section.title}
                        </h2>
                        <div className="mt-2 max-w-[760px] space-y-2 text-[13px] leading-6 text-black/65 sm:text-sm sm:leading-7">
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
              <div className="mt-5 border border-black/10 bg-white p-4 sm:p-5">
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

      
    </main>
  );
}
