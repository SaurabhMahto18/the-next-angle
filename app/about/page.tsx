import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/app/Reveal";

const SITE_URL = "https://thenextangle.vercel.app";
const PAGE_URL = `${SITE_URL}/about`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: "About The Next Angle | See The Story Differently",

  description:
    "Learn about The Next Angle India News, our editorial philosophy, reporting approach, coverage areas and commitment to clear, contextual and independent journalism.",

  keywords: [
    "The Next Angle",
    "The Next Angle India News",
    "about The Next Angle",
    "Indian news website",
    "news and analysis",
    "independent journalism",
    "news explainers",
    "editorial journalism",
    "The Next Angle news",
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
    title: "About The Next Angle | See The Story Differently",
    description:
      "Learn about The Next Angle, our editorial philosophy and how we approach the stories that matter.",
    url: PAGE_URL,
    siteName: "The Next Angle India News",
    type: "website",
    locale: "en_IN",
  },

  twitter: {
    card: "summary_large_image",
    title: "About The Next Angle | See The Story Differently",
    description:
      "Learn about The Next Angle, our editorial philosophy and approach to journalism.",
  },
};

const approach = [
  {
    number: "01",
    title: "What happened",
    text: "We begin with the facts and establish what is known before moving toward interpretation.",
  },
  {
    number: "02",
    title: "Why it matters",
    text: "We add the context that helps readers understand why a development deserves attention.",
  },
  {
    number: "03",
    title: "What is missing",
    text: "We look beyond the dominant narrative and ask which perspectives, details or questions may have been overlooked.",
  },
  {
    number: "04",
    title: "What comes next",
    text: "We explore implications, possibilities and the questions that remain unanswered.",
  },
];

const coverage = [
  "India",
  "World",
  "Politics",
  "Business",
  "Technology",
  "AI",
  "Science",
  "Career",
  "Culture",
  "History",
  "Explainers",
  "Perspectives",
];

const differentiators = [
  {
    number: "01",
    title: "Beyond the headline",
    text: "We are interested in the story behind the story — the context, consequences and questions that a headline may leave out.",
  },
  {
    number: "02",
    title: "Context before noise",
    text: "The speed of news can make understanding harder. We try to slow down where necessary and make complex developments easier to follow.",
  },
  {
    number: "03",
    title: "Curiosity without clutter",
    text: "We want our journalism to be informative and engaging without filling the page with unnecessary noise.",
  },
  {
    number: "04",
    title: "A different angle",
    text: "Our goal is not simply to repeat what is already being said. We look for useful questions, overlooked details and perspectives that add understanding.",
  },
];

export default function AboutPage() {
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
        name: "About",
        item: PAGE_URL,
      },
    ],
  };

  const webpageSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${PAGE_URL}#about`,
    url: PAGE_URL,
    name: "About The Next Angle",
    headline: "The headline is only the beginning.",
    description:
      "Learn about The Next Angle India News, its editorial philosophy, reporting approach and coverage.",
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
      {/* =====================================================
          STRUCTURED DATA
      ===================================================== */}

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
          BREADCRUMB
      ===================================================== */}

      <div className="w-full border-b border-black/15">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <nav
              aria-label="Breadcrumb"
              className="py-3.5"
            >
              <ol className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-black/50">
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
                  About
                </li>
              </ol>
            </nav>
          </Reveal>
        </div>
      </div>

      {/* =====================================================
          HERO
      ===================================================== */}

      <header className="w-full border-b border-black/15">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="py-10 md:py-14 lg:py-16">
              <div className="grid gap-10 lg:grid-cols-[1.45fr_0.55fr] lg:items-end">
                <div>
                  <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                    About The Next Angle
                  </p>

                  <h1 className="max-w-6xl text-5xl font-black leading-[0.91] tracking-[-0.055em] sm:text-6xl md:text-7xl lg:text-[86px]">
                    The headline is
                    <br />
                    only the beginning.
                  </h1>

                  <p className="mt-7 max-w-3xl text-lg leading-8 text-black/60 md:text-xl">
                    We believe the most interesting part of a story begins
                    after you know what happened.
                  </p>
                </div>

                <div className="border-t border-black/20 pt-5 lg:border-l lg:border-t-0 lg:pl-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">
                    Our purpose
                  </p>

                  <p className="mt-3 text-base leading-7 text-black/65">
                    To make important stories clearer, more contextual and
                    more useful to the people reading them.
                  </p>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap gap-x-8 gap-y-2 border-t border-black/15 pt-4 text-[10px] font-bold uppercase tracking-[0.15em] text-black/45">
                <span>News</span>
                <span>Analysis</span>
                <span>Explainers</span>
                <span>Perspectives</span>
              </div>
            </div>
          </Reveal>
        </div>
      </header>

      {/* =====================================================
          OUR STORY
      ===================================================== */}

      <section
        className="w-full"
        aria-labelledby="our-story"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-10 py-10 md:py-12 lg:grid-cols-[0.55fr_1.45fr]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  The Idea
                </p>

                <h2
                  id="our-story"
                  className="mt-3 max-w-sm text-3xl font-black leading-tight tracking-[-0.03em] md:text-4xl"
                >
                  See the story differently.
                </h2>
              </div>

              <article className="max-w-4xl">
                <p className="text-xl leading-8 md:text-2xl md:leading-9">
                  We live in a world where information is everywhere.
                  Headlines arrive instantly. Opinions arrive even faster.
                </p>

                <p className="mt-6 text-base leading-7 text-black/60">
                  But having more information does not always mean having more
                  understanding. Sometimes the hardest part is knowing what to
                  make of it.
                </p>

                <p className="mt-5 text-base leading-7 text-black/60">
                  The Next Angle was created around a simple idea: important
                  stories deserve context, perspective and curiosity.
                </p>

                <p className="mt-5 text-base leading-7 text-black/60">
                  We look beyond the obvious headline to explore why something
                  matters, what different perspectives reveal and what might
                  happen next.
                </p>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          NEWSROOM APPROACH
      ===================================================== */}

      <section
        className="w-full border-y border-black/15 bg-white"
        aria-labelledby="our-approach"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <div className="py-10 md:py-12">
            <Reveal>
              <div className="mb-7 grid gap-4 border-b border-black/15 pb-5 md:grid-cols-[1fr_0.7fr] md:items-end">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                    Our Approach
                  </p>

                  <h2
                    id="our-approach"
                    className="mt-2 text-3xl font-black tracking-[-0.03em] md:text-4xl"
                  >
                    How we look at stories.
                  </h2>
                </div>

                <p className="max-w-md text-sm leading-6 text-black/55 md:justify-self-end">
                  Four questions help shape the way we move from a headline to
                  a deeper understanding of the story.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {approach.map((item, index) => (
                <Reveal
                  key={item.number}
                  delay={index * 0.04}
                >
                  <article className="group h-full border border-black/15 bg-[#F7F5F0] p-5 transition-colors duration-200 hover:bg-[#0A0A0A] hover:text-white md:p-6">
                    <span className="text-xs font-black tracking-[0.16em] text-[#F22B2B]">
                      {item.number}
                    </span>

                    <h3 className="mt-12 text-xl font-black tracking-[-0.02em]">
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
          WHAT WE COVER
      ===================================================== */}

      <section
        className="w-full border-b border-black/15"
        aria-labelledby="what-we-cover"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-8 py-10 md:py-12 lg:grid-cols-[0.6fr_1.4fr]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Coverage
                </p>

                <h2
                  id="what-we-cover"
                  className="mt-2 max-w-sm text-3xl font-black leading-tight tracking-[-0.03em] md:text-4xl"
                >
                  Curiosity has no category.
                </h2>
              </div>

              <div>
                <p className="max-w-3xl text-lg leading-8 text-black/60">
                  From India and world affairs to technology, business,
                  science, culture and ideas, we follow stories that help us
                  understand the world a little better.
                </p>

                <div className="mt-7 grid border-y border-black/15 sm:grid-cols-2 lg:grid-cols-3">
                  {coverage.map((topic) => (
                    <Link
                      key={topic}
                      href="/latest"
                      className="border-b border-black/10 px-4 py-4 text-sm font-semibold transition-colors hover:bg-[#0A0A0A] hover:text-white sm:[&:nth-child(2n)]:border-l lg:[&:nth-child(3n+2)]:border-l lg:[&:nth-child(3n)]:border-l"
                    >
                      {topic}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          BRAND STATEMENT
      ===================================================== */}

      <section className="w-full bg-[#0A0A0A] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="py-12 md:py-16 lg:py-20">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                The Next Angle
              </p>

              <blockquote className="mt-5 max-w-6xl text-4xl font-black leading-[1.03] tracking-[-0.04em] sm:text-5xl md:text-6xl lg:text-[72px]">
                “Don't just tell me what happened.
                <span className="text-[#F22B2B]">
                  {" "}
                  help me understand it.
                </span>
                ”
              </blockquote>

              <p className="mt-7 max-w-2xl text-base leading-7 text-white/55">
                We aim to make every story clearer, more thoughtful and more
                useful — without pretending that every question has a simple
                answer.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          WHAT MAKES US DIFFERENT
      ===================================================== */}

      <section
        className="w-full border-b border-black/15"
        aria-labelledby="different"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <div className="py-10 md:py-12">
            <Reveal>
              <div className="mb-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Our Journalism
                </p>

                <h2
                  id="different"
                  className="mt-2 text-3xl font-black tracking-[-0.03em] md:text-4xl"
                >
                  What makes The Next Angle different
                </h2>
              </div>
            </Reveal>

            <div className="grid gap-3 md:grid-cols-2">
              {differentiators.map((item, index) => (
                <Reveal
                  key={item.number}
                  delay={index * 0.05}
                >
                  <article className="group border border-black/15 bg-white p-6 transition-colors duration-200 hover:bg-[#0A0A0A] hover:text-white md:p-7">
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-black tracking-[0.16em] text-[#F22B2B]">
                        {item.number}
                      </span>

                      <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/30 transition-colors group-hover:text-white/35">
                        Perspective
                      </span>
                    </div>

                    <h3 className="mt-10 text-2xl font-black tracking-[-0.025em]">
                      {item.title}
                    </h3>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-black/60 transition-colors group-hover:text-white/65">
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
          EDITORIAL STANDARDS
      ===================================================== */}

      <section
        className="w-full"
        aria-labelledby="editorial-standards"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-3 py-10 md:grid-cols-2 md:py-12">
              <article className="border border-black/15 bg-white p-6 md:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Accuracy
                </p>

                <h2
                  id="editorial-standards"
                  className="mt-3 text-2xl font-black tracking-[-0.025em]"
                >
                  Facts come first.
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/60">
                  We distinguish reporting from interpretation and aim to make
                  the difference clear to readers.
                </p>
              </article>

              <article className="border border-black/15 bg-white p-6 md:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Transparency
                </p>

                <h2 className="mt-3 text-2xl font-black tracking-[-0.025em]">
                  Context matters.
                </h2>

                <p className="mt-4 text-sm leading-6 text-black/60">
                  We want readers to understand where information comes from,
                  what is known and what remains uncertain.
                </p>
              </article>
            </div>

            <div className="pb-10 text-center md:pb-12">
              <Link
                href="/editorial-standards"
                className="inline-flex border border-[#0A0A0A] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
              >
                Read Our Editorial Standards →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          READER RELATIONSHIP
      ===================================================== */}

      <section className="w-full border-y border-black/15 bg-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-8 py-10 md:py-12 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F22B2B]">
                  Our Readers
                </p>

                <h2 className="mt-2 max-w-sm text-3xl font-black leading-tight tracking-[-0.03em] md:text-4xl">
                  Journalism is a conversation.
                </h2>
              </div>

              <div className="max-w-3xl">
                <p className="text-lg leading-8 text-black/65">
                  We believe readers should be able to question, challenge and
                  engage with journalism. Questions and thoughtful feedback can
                  help identify information that needs clarification or
                  correction.
                </p>

                <div className="mt-6">
                  <Link
                    href="/about"
                    className="inline-flex border border-black/20 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors hover:bg-[#0A0A0A] hover:text-white"
                  >
                    Get in touch →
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
              className="text-[#0A0A0A]"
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
              href="/privacy"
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