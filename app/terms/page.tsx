import Reveal from "@/app/Reveal";

export const metadata = {
  title: "Terms of Use",
};

export default function TermsPage() {
  return (
    <main className="bg-[#F7F5F0] text-[#0A0A0A]">
      <section className="border-b border-black/10">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <Reveal>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
              Legal
            </p>

            <h1 className="mt-5 text-4xl font-black tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Terms of Use
            </h1>

            <p className="mt-5 text-sm text-[#888888]">
              Last updated: September 2026
            </p>
          </Reveal>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-16 lg:py-20">
          <div className="space-y-12">
            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  1. Using the website
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  By accessing The Next Angle, you agree to use the website
                  lawfully and in a way that does not interfere with the
                  operation or security of the service.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  2. Editorial content
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  Articles and other editorial material published by The Next
                  Angle are provided for informational and educational
                  purposes. Content should not automatically be treated as
                  professional, financial, legal, medical or other specialized
                  advice.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  3. Intellectual property
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  Unless otherwise indicated, original content published by
                  The Next Angle belongs to The Next Angle or its respective
                  rights holders. Content may not be reproduced, republished
                  or redistributed commercially without appropriate
                  permission.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  4. External links
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  Our website may contain links to external websites. We are
                  not responsible for the content, availability or policies of
                  third-party websites.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  5. Accuracy
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  We make reasonable efforts to provide accurate information,
                  but we do not guarantee that every piece of content will
                  always be complete, current or free from errors.
                </p>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  Our approach to accuracy, corrections and editorial
                  responsibility is described in our Editorial Standards.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  6. Changes to the website
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  We may modify, update or discontinue parts of the website or
                  its content at any time without prior notice.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  7. Limitation of liability
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  To the extent permitted by applicable law, The Next Angle
                  will not be responsible for losses arising from reliance on
                  website content or interruptions to website availability.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  8. Changes to these terms
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  These Terms of Use may be updated from time to time. The
                  latest version will be available on this page.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  9. Contact
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  For questions regarding these Terms of Use, please contact
                  The Next Angle.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}