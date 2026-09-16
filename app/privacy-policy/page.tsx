import Link from "next/link";
import Reveal from "@/app/Reveal";

export const metadata = {
  title: "Privacy Policy | The Next Angle",
  description:
    "Read The Next Angle's Privacy Policy to understand how we collect, use, protect and manage information when you visit our news and analysis platform.",
  keywords: [
    "The Next Angle privacy policy",
    "privacy policy",
    "data privacy",
    "cookies policy",
    "newsletter privacy",
    "The Next Angle India News",
  ],
  alternates: {
    canonical: "/privacy",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Privacy Policy | The Next Angle",
    description:
      "How The Next Angle handles information, cookies, analytics, newsletter data and reader privacy.",
    url: "/privacy",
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
        subscribe to or otherwise interact with our website and related
        digital services.
      </>
    ),
  },
  {
    number: "02",
    title: "Information we collect",
    text: (
      <>
        We may receive information that you voluntarily provide to us. This
        can include information such as your email address when you subscribe
        to our newsletter, contact us, submit feedback or otherwise communicate
        with The Next Angle.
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
        Information may be used to operate, maintain and improve The Next
        Angle, understand how readers use our platform, communicate with
        subscribers, respond to enquiries, improve editorial products and
        maintain website security.
      </>
    ),
  },
  {
    number: "04",
    title: "Newsletter and communications",
    text: (
      <>
        If you subscribe to a newsletter or other reader communication from
        The Next Angle, your email address may be used to send editorial
        updates, newsletters and information related to our publication.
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
        Some cookies may be placed by third-party services used on the
        website. Your browser may allow you to manage or restrict cookies,
        although disabling certain cookies can affect website functionality.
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
        These providers may process certain information as necessary to
        provide their services and may operate under their own privacy
        policies and terms.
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
        you may have choices regarding information you provide to us. These
        may include unsubscribing from communications, managing browser
        cookies or contacting us about information associated with your
        interaction with the website.
      </>
    ),
  },
  {
    number: "11",
    title: "Children's privacy",
    text: (
      <>
        The Next Angle is a general-interest news and information platform.
        We do not knowingly seek to collect personal information from children
        in circumstances where such collection is not appropriate or permitted
        by applicable law.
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
        the revised policy will be published on this page along with an
        updated revision date.
      </>
    ),
  },
  {
    number: "13",
    title: "Contact",
    text: (
      <>
        If you have questions about this Privacy Policy, our data practices or
        how information is handled through The Next Angle, you can contact our
        team through the publication's contact channels.
      </>
    ),
  },
];

export default function PrivacyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://thenextangle.vercel.app/privacy#webpage",
        url: "https://thenextangle.vercel.app/privacy",
        name: "Privacy Policy | The Next Angle",
        description:
          "Privacy Policy explaining how The Next Angle handles information, cookies, analytics, newsletters and reader privacy.",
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
            name: "Privacy Policy",
            item: "https://thenextangle.vercel.app/privacy",
          },
        ],
      },
    ],
  };

  return (
    <main className="bg-[#F7F5F0] text-[#0A0A0A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      {/* HEADER */}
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
                           Privacy Policy
                         </li>
                       </ol>
                     </nav>
                   </Reveal>
                 </div>
               </div>
          <Reveal>
            <div className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_360px] lg:gap-0 lg:py-10">
              <div>
                

                <h1 className="mt-5 max-w-4xl text-5xl font-black tracking-[-0.055em] sm:text-6xl lg:text-8xl">
                  Privacy Policy
                </h1>

                <p className="mt-7 max-w-2xl text-lg leading-8 text-[#555] sm:text-xl">
                  How The Next Angle handles information when you read,
                  subscribe to, or interact with our publication.
                </p>

                <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#777]">
                  <span>Last updated: September 2026</span>
                  <span>13 sections</span>
                </div>
              </div>

              <div className="border-l border-black/10 pl-6 lg:self-end">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  Our approach
                </p>

                <p className="mt-4 text-sm leading-7 text-[#555]">
                  Privacy should not be hidden behind complicated language.
                  This page explains, in plain terms, what information may be
                  collected and why it may be used.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* READER PROMISE */}
      <section className="border-b border-black/10 bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-20">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
                  Reader first
                </p>
              </div>

              <div>
                <h2 className="max-w-4xl text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl lg:text-5xl">
                  Your information should serve the experience — not the other
                  way around.
                </h2>

                <p className="mt-6 max-w-3xl text-base leading-8 text-white/60">
                  The Next Angle is built around journalism and reader
                  experience. We aim to collect only the information reasonably
                  necessary to operate, improve and communicate through our
                  digital platform.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section>
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-[260px_1fr]">
            {/* SIDE NAV */}
            <aside className="hidden border-r border-black/10 lg:block">
              <div className="sticky top-10 py-16 pr-8">
                <p className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  On this page
                </p>

                <nav className="mt-6 space-y-3">
                  {sections.map((section) => (
                    <a
                      key={section.number}
                      href={`#section-${section.number}`}
                      className="group flex items-start gap-3 text-[15px] leading-5 text-[#777] transition-colors hover:text-[#0A0A0A]"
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
            <div className="max-w-4xl px-0 py-14 sm:py-16 lg:px-16 lg:py-20">
              <Reveal>
                <div className="mb-4 border-b border-black/10 pb-10">
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                    Privacy & Data
                  </p>

                  <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                    What this means for readers
                  </h2>

                  <p className="mt-5 text-base leading-8 text-[#555]">
                    You can read most of The Next Angle without creating an
                    account. Some features, such as newsletters or direct
                    communication, may require information that you choose to
                    provide.
                  </p>
                </div>
              </Reveal>

              <div className="space-y-0">
                {sections.map((section) => (
                  <Reveal key={section.number}>
                    <article
                      id={`section-${section.number}`}
                      className="scroll-mt-10 border-b border-black/10 py-10 first:pt-5"
                    >
                      <div className="grid gap-5 sm:grid-cols-[70px_1fr] sm:gap-8">
                        <div className="text-xs font-black tracking-[0.15em] text-[#F22B2B]">
                          {section.number}
                        </div>

                        <div>
                          <h2 className="text-2xl font-black tracking-[-0.035em] sm:text-3xl">
                            {section.title}
                          </h2>

                          <div className="mt-5 space-y-4 text-base leading-8 text-[#555]">
                            <p>{section.text}</p>

                            {section.extra}
                          </div>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>

              {/* NOTE */}
              <Reveal>
                <div className="mt-12 border-l-4 border-[#F22B2B] bg-white px-6 py-6 sm:px-8">
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                    Important
                  </p>

                  <p className="mt-3 text-sm leading-7 text-[#555]">
                    This Privacy Policy describes our general approach to
                    information handled through The Next Angle. Specific
                    third-party services integrated into the website may have
                    additional privacy policies and terms that apply to their
                    own processing activities.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* RELATED POLICIES */}
      <section className="border-t border-black/10">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2">
              <Link
                href="/editorial-standards"
                className="group border border-black/10 bg-white p-7 transition-colors duration-300 hover:bg-[#0A0A0A] hover:text-white sm:p-9"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  Editorial
                </p>

                <h2 className="mt-4 text-2xl font-black tracking-[-0.03em]">
                  Editorial Standards
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-[#666] group-hover:text-white/60">
                  How we research, verify, write, correct and approach
                  journalism.
                </p>

                <span className="mt-7 block text-xs font-bold uppercase tracking-[0.2em]">
                  Read standards →
                </span>
              </Link>

              <Link
                href="/about"
                className="group border border-black/10 bg-white p-7 transition-colors duration-300 hover:bg-[#0A0A0A] hover:text-white sm:p-9"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                  About
                </p>

                <h2 className="mt-4 text-2xl font-black tracking-[-0.03em]">
                  About The Next Angle
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-[#666] group-hover:text-white/60">
                  Discover the idea, editorial philosophy and perspective
                  behind The Next Angle.
                </p>

                <span className="mt-7 block text-xs font-bold uppercase tracking-[0.2em]">
                  About us →
                </span>
              </Link>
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
              className="text-[#777] transition-colors hover:text-[#F22B2B]"
            >
              Editorial Standards
            </Link>

            <Link
              href="/privacy-policy"
              className="text-[#0A0A0A]"
            >
              Privacy Policy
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