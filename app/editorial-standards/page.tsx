import Link from "next/link";

import Reveal from "@/app/Reveal";

export const metadata = {
  title: "Editorial Standards",
  description:
    "How The Next Angle researches, verifies, writes and corrects its stories.",
};

export default function EditorialStandardsPage() {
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
                The Next Angle · Standards
              </p>

              <h1 className="text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl lg:text-8xl">
                How we
                <br />
                do the work.
              </h1>

              <p className="mt-8 max-w-3xl text-xl leading-9 text-[#666666] sm:text-2xl">
                Good journalism starts with curiosity,
                but it earns trust through accuracy,
                transparency and accountability.
              </p>

            </div>
          </Reveal>

        </div>
      </section>

      {/* =====================================
          INTRO
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">

          <Reveal>
            <div>

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Our Standard
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Trust is built one story at a time.
              </h2>

            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="max-w-3xl">

              <p className="text-xl leading-9">
                The Next Angle exists to help readers
                understand the world, not simply react
                to it.
              </p>

              <p className="mt-7 text-base leading-8 text-[#666666]">
                That means separating facts from
                interpretation, questioning assumptions,
                looking for context and being honest
                about what we do and do not know.
              </p>

              <p className="mt-6 text-base leading-8 text-[#666666]">
                These standards describe the principles
                we use when researching, writing,
                publishing and correcting our work.
              </p>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          PRINCIPLES
      ====================================== */}

      <section className="border-y border-black/10 bg-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

          <Reveal>
            <div className="mb-12 max-w-3xl">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Our Principles
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                Six rules behind every story.
              </h2>

            </div>
          </Reveal>

          <div className="grid border-l border-t border-black/10 md:grid-cols-2">

            {[
              {
                number: "01",
                title: "Accuracy",
                text: "We aim to publish information that is accurate, relevant and supported by reliable evidence.",
              },
              {
                number: "02",
                title: "Context",
                text: "A fact without context can create a misleading picture. We try to explain the background that helps readers understand significance.",
              },
              {
                number: "03",
                title: "Independence",
                text: "Editorial decisions should be driven by the value of a story to readers, not by outside pressure or commercial interests.",
              },
              {
                number: "04",
                title: "Fairness",
                text: "When meaningful competing perspectives exist, we try to represent them honestly and avoid presenting disagreement as certainty.",
              },
              {
                number: "05",
                title: "Transparency",
                text: "We distinguish reporting, analysis and opinion, and we aim to make uncertainty clear when the available evidence is incomplete.",
              },
              {
                number: "06",
                title: "Accountability",
                text: "When we make a meaningful mistake, we believe readers deserve a clear correction rather than silence.",
              },
            ].map((item, index) => (
              <Reveal
                key={item.number}
                delay={index * 0.04}
              >
                <div className="min-h-[250px] border-b border-r border-black/10 p-7 sm:p-9 lg:p-10">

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
          FACT VS OPINION
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-10 lg:grid-cols-2">

          <Reveal>
            <div className="border border-black/10 p-8 sm:p-10">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Reporting
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                What we know.
              </h2>

              <p className="mt-5 text-sm leading-7 text-[#666666]">
                Factual claims should be based on
                evidence and credible sources. We try
                to distinguish confirmed information
                from allegations, estimates or claims
                that remain disputed.
              </p>

              <div className="mt-7 border-t border-black/10 pt-5">

                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#999999]">
                  The goal
                </p>

                <p className="mt-2 text-sm font-medium">
                  Give readers a reliable foundation
                  before interpretation begins.
                </p>

              </div>

            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="border border-black/10 p-8 sm:p-10">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Analysis & Opinion
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                What we think.
              </h2>

              <p className="mt-5 text-sm leading-7 text-[#666666]">
                Analysis involves interpretation.
                Opinion involves judgment. Neither should
                be disguised as objective fact.
              </p>

              <div className="mt-7 border-t border-black/10 pt-5">

                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#999999]">
                  The goal
                </p>

                <p className="mt-2 text-sm font-medium">
                  Help readers understand the difference
                  between evidence and interpretation.
                </p>

              </div>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          SOURCES & VERIFICATION
      ====================================== */}

      <section className="border-y border-black/10 bg-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

          <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">

            <Reveal>
              <div>

                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Sources
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Evidence matters.
                </h2>

              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="max-w-3xl">

                <p className="text-base leading-8 text-[#666666]">
                  We prefer primary sources whenever
                  practical — official documents, research
                  papers, direct statements, public records
                  and original data.
                </p>

                <p className="mt-6 text-base leading-8 text-[#666666]">
                  Secondary sources can also provide useful
                  context, especially when reporting on
                  complex or developing stories.
                </p>

                <p className="mt-6 text-base leading-8 text-[#666666]">
                  Anonymous sources, when used, should
                  provide information that is genuinely
                  difficult to obtain otherwise and should
                  be treated with appropriate caution.
                </p>

                <div className="mt-8 border-l-2 border-[#F22B2B] pl-5">

                  <p className="text-sm font-medium leading-7">
                    The aim is not to collect the largest
                    number of sources. It is to find the
                    strongest evidence available.
                  </p>

                </div>

              </div>
            </Reveal>

          </div>

        </div>

      </section>

      {/* =====================================
          CORRECTIONS
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-10 lg:grid-cols-2">

          <Reveal>
            <div>

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Corrections
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                We can get things wrong.
              </h2>

            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="max-w-2xl">

              <p className="text-base leading-8 text-[#666666]">
                No editorial process is perfect. If we
                publish a factual error, we aim to correct
                it promptly and clearly.
              </p>

              <p className="mt-6 text-base leading-8 text-[#666666]">
                Minor spelling or formatting changes may
                be made without a correction notice when
                they do not alter the meaning of a story.
              </p>

              <p className="mt-6 text-base leading-8 text-[#666666]">
                Substantive factual corrections should be
                acknowledged so readers can understand
                what changed.
              </p>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          AI POLICY
      ====================================== */}

      <section className="bg-[#0A0A0A] text-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

          <Reveal>
            <div className="max-w-5xl">

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F22B2B]">
                Artificial Intelligence
              </p>

              <h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                AI can assist the work.
                <br />
                It does not replace responsibility.
              </h2>

              <div className="mt-8 grid gap-8 lg:grid-cols-2">

                <div>
                  <p className="text-base leading-8 text-white/65">
                    AI tools may be useful for research
                    assistance, brainstorming, organization,
                    transcription or editing workflows.
                  </p>
                </div>

                <div>
                  <p className="text-base leading-8 text-white/65">
                    Published factual claims remain subject
                    to human editorial judgment and
                    verification. AI-generated output should
                    not be treated as a source of truth by
                    itself.
                  </p>
                </div>

              </div>

              <div className="mt-10 border-t border-white/10 pt-6">

                <p className="text-sm leading-7 text-white/45">
                  As our use of AI evolves, we will update
                  this policy to reflect how these tools are
                  actually used in our editorial workflow.
                </p>

              </div>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          CONFLICTS OF INTEREST
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">

        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">

          <Reveal>
            <div>

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                Independence
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Conflicts should be visible.
              </h2>

            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="max-w-3xl">

              <p className="text-base leading-8 text-[#666666]">
                Editorial decisions should not be
                influenced by undisclosed financial,
                personal or commercial relationships.
              </p>

              <p className="mt-6 text-base leading-8 text-[#666666]">
                When a meaningful conflict could affect
                how a story is understood, transparency is
                preferable to leaving readers to guess.
              </p>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          FEEDBACK
      ====================================== */}

      <section className="border-y border-black/10 bg-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

          <Reveal>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-3xl">

                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Reader Feedback
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Think we missed something?
                </h2>

                <p className="mt-5 text-base leading-8 text-[#666666]">
                  If you spot a factual error, have
                  additional evidence or believe important
                  context is missing, we want to hear from
                  you.
                </p>

              </div>

              <Link
                href="/about"
                className="inline-flex w-fit shrink-0 border border-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
              >
                Contact The Next Angle →
              </Link>

            </div>
          </Reveal>

        </div>

      </section>

      {/* =====================================
          FINAL CTA
      ====================================== */}

      <section className="border-t border-black/10 bg-[#F22B2B]">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">

          <Reveal>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-4xl">

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-black/60">
                  the next angle.
                </p>

                <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                  Better stories start with
                  better questions.
                </h2>

              </div>

              <Link
                href="/latest"
                className="inline-flex w-fit shrink-0 border border-[#0A0A0A] bg-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-[#0A0A0A]"
              >
                Read Our Stories →
              </Link>

            </div>
          </Reveal>

        </div>

      </section>

    </main>
  );
}