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
  ],
  alternates: { canonical: PAGE_URL },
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

const sectionLabel =
  "text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D92D2D]";
const sectionHeading =
  "mt-2 text-2xl font-bold tracking-[-0.035em] text-[#171717] sm:text-3xl";
const bodyCopy = "text-[15px] leading-6 text-[#626262]";

export default function AboutPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "About", item: PAGE_URL },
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
    <main className="min-h-screen bg-[#FAFAF8] text-[#171717]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webpageSchema) }}
      />

      {/* Breadcrumb */}
      <div className="border-b border-black/[0.08] bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-3 sm:px-7 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-xs text-[#777]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#D92D2D]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#D92D2D]">/</li>
              <li aria-current="page" className="font-medium text-[#222]">
                About
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* About page masthead */}
      <header className="border-b border-black/[0.09] bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-7 sm:py-9 lg:px-8 lg:py-10">
          <Reveal>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-stretch lg:gap-10">
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="h-[2px] w-7 bg-[#D92D2D]" />
                    <p className={sectionLabel}>About The Next Angle</p>
                  </div>
                  <h1 className="mt-4 max-w-[760px] text-[clamp(2.25rem,5vw,4.15rem)] font-bold leading-[1.02] tracking-[-0.055em]">
                    The headline is only the beginning.
                  </h1>
                  <p className="mt-4 max-w-[620px] text-base leading-7 text-[#666] sm:text-[17px]">
                    We believe the most interesting part of a story begins
                    after you know what happened.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-black/[0.08] pt-4 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#777]">
                  <span>News</span>
                  <span className="text-[#D92D2D]">/</span>
                  <span>Analysis</span>
                  <span className="text-[#D92D2D]">/</span>
                  <span>Explainers</span>
                  <span className="text-[#D92D2D]">/</span>
                  <span>Perspectives</span>
                </div>
              </div>

              <aside className="flex flex-col justify-between border border-black/[0.09] bg-[#F8F7F4] p-5 sm:p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#777]">
                      Our purpose
                    </p>
                    <span className="text-xs font-semibold text-[#D92D2D]">TNA / 01</span>
                  </div>
                  <p className="mt-4 text-lg font-semibold leading-7 tracking-[-0.02em] text-[#292929]">
                    Make important stories clearer, more contextual and more
                    useful.
                  </p>
                </div>
                <div className="mt-6 border-t border-black/[0.1] pt-4">
                  <p className="text-xs leading-5 text-[#777]">
                    Independent thinking. Clear reporting. A wider perspective.
                  </p>
                </div>
              </aside>
            </div>

            <nav aria-label="About page sections" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-black/[0.08] pt-4 text-xs font-medium text-[#666]">
              <a href="#our-story" className="transition-colors hover:text-[#D92D2D]">Our story</a>
              <a href="#our-approach" className="transition-colors hover:text-[#D92D2D]">Our approach</a>
              <a href="#what-we-cover" className="transition-colors hover:text-[#D92D2D]">Coverage</a>
              <a href="#different" className="transition-colors hover:text-[#D92D2D]">Our journalism</a>
              <a href="#editorial-standards" className="transition-colors hover:text-[#D92D2D]">Standards</a>
            </nav>
          </Reveal>
        </div>
      </header>

      {/* Our story */}
      <section aria-labelledby="our-story" className="border-b border-black/[0.08]">
        <div className="mx-auto grid max-w-[1180px] gap-5 px-5 py-12 sm:px-7 sm:py-16 lg:grid-cols-[0.7fr_1.3fr] lg:gap-10 lg:px-8">
          <Reveal>
            <p className={sectionLabel}>The idea</p>
            <h2 id="our-story" className={sectionHeading}>
              See the story differently.
            </h2>
          </Reveal>
          <Reveal>
            <article className="max-w-[740px]">
              <p className="text-lg leading-8 text-[#303030] sm:text-xl sm:leading-9">
                We live in a world where information is everywhere. Headlines
                arrive instantly. Opinions arrive even faster.
              </p>
              <p className={`mt-3 ${bodyCopy}`}>
                But having more information does not always mean having more
                understanding. Sometimes the hardest part is knowing what to
                make of it.
              </p>
              <p className={`mt-4 ${bodyCopy}`}>
                The Next Angle was created around a simple idea: important
                stories deserve context, perspective and curiosity.
              </p>
              <p className={`mt-4 ${bodyCopy}`}>
                We look beyond the obvious headline to explore why something
                matters, what different perspectives reveal and what might
                happen next.
              </p>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Our approach */}
      <section aria-labelledby="our-approach" className="bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-7 sm:py-16 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-3 border-b border-black/[0.08] pb-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className={sectionLabel}>Our approach</p>
                <h2 id="our-approach" className={sectionHeading}>
                  How we look at stories.
                </h2>
              </div>
              <p className="max-w-[420px] text-sm leading-6 text-[#777]">
                Four questions help shape the way we move from a headline to a
                deeper understanding of the story.
              </p>
            </div>
          </Reveal>
          <div className="mt-3 grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
            {approach.map((item, index) => (
              <Reveal key={item.number} delay={index * 0.04}>
                <article className="h-full border-b border-black/[0.09] py-4 sm:px-5 sm:first:pl-0 sm:nth-[2]:border-l sm:nth-[2]:pl-5 lg:border-b-0 lg:border-l lg:first:border-l-0 lg:first:pl-0">
                  <span className="text-xs font-bold tracking-[0.12em] text-[#D92D2D]">
                    {item.number}
                  </span>
                  <h3 className="mt-3 text-lg font-bold tracking-[-0.02em]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#707070]">
                    {item.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage */}
      <section aria-labelledby="what-we-cover" className="border-y border-black/[0.08]">
        <div className="mx-auto grid max-w-[1180px] gap-5 px-5 py-12 sm:px-7 sm:py-16 lg:grid-cols-[0.7fr_1.3fr] lg:gap-10 lg:px-8">
          <Reveal>
            <p className={sectionLabel}>Coverage</p>
            <h2 id="what-we-cover" className={sectionHeading}>
              Curiosity has no category.
            </h2>
          </Reveal>
          <Reveal>
            <div>
              <p className="max-w-[700px] text-base leading-7 text-[#666]">
                From India and world affairs to technology, business, science,
                culture and ideas, we follow stories that help us understand
                the world a little better.
              </p>
              <div className="mt-4 grid grid-cols-2 border-l border-t border-black/[0.09] sm:grid-cols-3">
                {coverage.map((topic) => (
                  <Link
                    key={topic}
                    href="/latest"
                    className="border-b border-r border-black/[0.09] px-4 py-3 text-sm font-medium text-[#444] transition-colors hover:bg-[#F3F1ED] hover:text-[#D92D2D]"
                  >
                    {topic}
                    <span aria-hidden="true" className="float-right text-[#aaa]">↗</span>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Brand statement */}
      <section className="bg-[#171717] text-white">
        <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-7 sm:py-16 lg:px-8 lg:py-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F06A6A]">
              The Next Angle
            </p>
            <blockquote className="mt-3 max-w-[950px] text-3xl font-semibold leading-[1.15] tracking-[-0.04em] sm:text-4xl lg:text-5xl">
              “Don&apos;t just tell me what happened.
              <span className="text-[#F06A6A]"> Help me understand it.</span>”
            </blockquote>
            <p className="mt-4 max-w-[650px] text-sm leading-7 text-white/60 sm:text-base">
              We aim to make every story clearer, more thoughtful and more
              useful — without pretending that every question has a simple
              answer.
            </p>
          </Reveal>
        </div>
      </section>

      {/* What makes us different */}
      <section aria-labelledby="different" className="border-b border-black/[0.08] bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-7 sm:py-16 lg:px-8">
          <Reveal>
            <p className={sectionLabel}>Our journalism</p>
            <h2 id="different" className={sectionHeading}>
              What makes The Next Angle different.
            </h2>
          </Reveal>
          <div className="mt-3 grid gap-x-12 md:grid-cols-2">
            {differentiators.map((item, index) => (
              <Reveal key={item.number} delay={index * 0.04}>
                <article className="flex gap-5 border-t border-black/[0.09] py-4">
                  <span className="pt-1 text-xs font-bold tracking-[0.12em] text-[#D92D2D]">
                    {item.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.02em]">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-[470px] text-sm leading-6 text-[#707070]">
                      {item.text}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial standards */}
      <section aria-labelledby="editorial-standards">
        <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-7 sm:py-16 lg:px-8">
          <Reveal>
            <div className="grid gap-5 md:grid-cols-2 md:gap-12">
              <article className="border-t-2 border-[#D92D2D] pt-5">
                <p className={sectionLabel}>Accuracy</p>
                <h2 id="editorial-standards" className="mt-2 text-xl font-bold tracking-[-0.025em]">
                  Facts come first.
                </h2>
                <p className={`mt-3 max-w-[480px] ${bodyCopy}`}>
                  We distinguish reporting from interpretation and aim to make
                  the difference clear to readers.
                </p>
              </article>
              <article className="border-t-2 border-[#D92D2D] pt-5">
                <p className={sectionLabel}>Transparency</p>
                <h2 className="mt-2 text-xl font-bold tracking-[-0.025em]">
                  Context matters.
                </h2>
                <p className={`mt-3 max-w-[480px] ${bodyCopy}`}>
                  We want readers to understand where information comes from,
                  what is known and what remains uncertain.
                </p>
              </article>
            </div>
            <div className="mt-3 border-t border-black/[0.08] pt-4">
              <Link
                href="/editorial-standards"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#222] underline decoration-[#D92D2D] underline-offset-4 transition-colors hover:text-[#D92D2D]"
              >
                Read our Editorial Standards <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Reader relationship */}
      <section className="border-y border-black/[0.08] bg-white">
        <div className="mx-auto grid max-w-[1180px] gap-6 px-5 py-12 sm:px-7 sm:py-14 lg:grid-cols-[0.7fr_1.3fr] lg:gap-10 lg:px-8">
          <Reveal>
            <p className={sectionLabel}>Our readers</p>
            <h2 className={sectionHeading}>Journalism is a conversation.</h2>
          </Reveal>
          <Reveal>
            <div className="max-w-[700px]">
              <p className="text-base leading-6 text-[#626262]">
                We believe readers should be able to question, challenge and
                engage with journalism. Questions and thoughtful feedback can
                help identify information that needs clarification or
                correction.
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#222] underline decoration-[#D92D2D] underline-offset-4 transition-colors hover:text-[#D92D2D]"
              >
                Get in touch <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    
    </main>
  );
}
