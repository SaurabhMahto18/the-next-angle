import Link from "next/link";

import Reveal from "@/app/Reveal";

export const metadata = {
  title: "About",
  description:
    "The Next Angle is built around a simple idea: every important story deserves more than one way of looking at it.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      {/* =====================================
          HERO
      ====================================== */}

      <section className="border-b border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

          <Reveal>
            <div className="max-w-5xl">

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                About The Next Angle
              </p>

              <h1 className="text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl lg:text-8xl">
                The headline is
                <br />
                only the beginning.
              </h1>

              <p className="mt-8 max-w-3xl text-xl leading-9 text-[#666666] sm:text-2xl">
                We believe the most interesting part
                of a story begins after you know what
                happened.
              </p>

            </div>
          </Reveal>

        </div>
      </section>

      {/* =====================================
          OUR IDEA
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">

          <Reveal>
            <div>

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                The Idea
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                See the story differently.
              </h2>

            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="max-w-3xl">

              <p className="text-xl leading-9">
                We live in a world where information
                is everywhere. Headlines arrive
                instantly. Opinions arrive even faster.
              </p>

              <p className="mt-7 text-base leading-8 text-[#666666]">
                But having more information does not
                always mean having more understanding.
                Sometimes the hardest part is knowing
                what to make of it.
              </p>

              <p className="mt-6 text-base leading-8 text-[#666666]">
                The Next Angle was created around a
                simple idea: important stories deserve
                context, perspective and curiosity.
              </p>

              <p className="mt-6 text-base leading-8 text-[#666666]">
                We look beyond the obvious headline
                to explore why something matters,
                what different perspectives reveal,
                and what might happen next.
              </p>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          EDITORIAL PRINCIPLES
      ====================================== */}

      <section className="border-y border-black/10 bg-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

          <Reveal>
            <div className="mb-12 max-w-3xl">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Our Approach
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                How we look at stories.
              </h2>

            </div>
          </Reveal>

          <div className="grid border-l border-t border-black/10 md:grid-cols-2">

            {[
              {
                number: "01",
                title: "What happened",
                text: "Start with the facts. Understand the event before jumping to conclusions.",
              },
              {
                number: "02",
                title: "Why it matters",
                text: "Put the story into context and understand why it deserves your attention.",
              },
              {
                number: "03",
                title: "The other side",
                text: "Look beyond the dominant narrative and consider perspectives that may be missing.",
              },
              {
                number: "04",
                title: "What's next",
                text: "Explore the implications, possibilities and questions that remain unanswered.",
              },
            ].map((item, index) => (
              <Reveal
                key={item.number}
                delay={index * 0.05}
              >
                <div className="min-h-[240px] border-b border-r border-black/10 p-7 sm:p-9 lg:p-10">

                  <span className="text-sm font-semibold text-[#F22B2B]">
                    {item.number}
                  </span>

                  <h3 className="mt-8 text-2xl font-bold tracking-tight">
                    {item.title}
                  </h3>

                  <p className="mt-4 max-w-md text-sm leading-7 text-[#666666]">
                    {item.text}
                  </p>

                </div>
              </Reveal>
            ))}

          </div>

        </div>

      </section>

      {/* =====================================
          WHAT WE COVER
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-12 lg:grid-cols-[0.65fr_1.35fr] lg:gap-20">

          <Reveal>
            <div>

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                What We Cover
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Curiosity has no category.
              </h2>

            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div>

              <p className="max-w-3xl text-lg leading-8 text-[#666666]">
                From technology and business to
                science, culture, history and ideas,
                we follow stories that help us
                understand the world a little better.
              </p>

              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-5 border-y border-black/10 py-7">

                {[
                  "Technology",
                  "AI",
                  "Business",
                  "Science",
                  "Career",
                  "Culture",
                  "History",
                  "Ideas",
                  "Explainers",
                  "Perspectives",
                ].map((topic) => (
                  <span
                    key={topic}
                    className="text-sm font-medium"
                  >
                    {topic}
                  </span>
                ))}

              </div>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          EDITORIAL PROMISE
      ====================================== */}

      <section className="bg-[#0A0A0A] text-white">

        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">

          <Reveal>
            <div className="max-w-5xl">

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                Our Promise
              </p>

              <blockquote className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-7xl">
                “Don't just tell me what happened.
                <span className="text-[#F22B2B]">
                  {" "}help me understand it.
                </span>”
              </blockquote>

              <p className="mt-8 max-w-2xl text-base leading-8 text-white/55">
                We aim to make every story clearer,
                more thoughtful and more useful —
                without pretending that every question
                has a simple answer.
              </p>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          EDITORIAL STANDARDS
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">

          <Reveal>
            <div className="border border-black/10 p-8 sm:p-10">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Accuracy
              </p>

              <h2 className="mt-4 text-2xl font-bold tracking-tight">
                Facts come first.
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#666666]">
                We distinguish reporting from
                interpretation and aim to make the
                difference clear to readers.
              </p>

            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="border border-black/10 p-8 sm:p-10">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Transparency
              </p>

              <h2 className="mt-4 text-2xl font-bold tracking-tight">
                Context matters.
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#666666]">
                We want readers to understand where
                information comes from, what is known,
                and what remains uncertain.
              </p>

            </div>
          </Reveal>

        </div>

        <Reveal delay={0.12}>
          <div className="mt-8 text-center">

            <Link
              href="/editorial-standards"
              className="inline-flex border border-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
            >
              Read Our Editorial Standards →
            </Link>

          </div>
        </Reveal>

      </section>

      {/* =====================================
          FINAL CTA
      ====================================== */}

      <section className="border-t border-black/10 bg-[#F22B2B]">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

          <Reveal>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-3xl">

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-black/60">
                  the next angle.
                </p>

                <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                  There is always another way
                  to look at the story.
                </h2>

              </div>

              <div className="flex flex-wrap gap-3">

                <Link
                  href="/latest"
                  className="border border-[#0A0A0A] bg-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-[#0A0A0A]"
                >
                  Explore Stories →
                </Link>

                <Link
                  href="/daily-angle"
                  className="border border-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:bg-white"
                >
                  Daily Angle
                </Link>

              </div>

            </div>
          </Reveal>

        </div>

      </section>

    </main>
  );
}