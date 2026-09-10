import Reveal from "@/app/Reveal";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <main className="bg-[#F7F5F0] text-[#0A0A0A]">
      <section className="border-b border-black/10">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <Reveal>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
              Legal
            </p>

            <h1 className="mt-5 text-4xl font-black tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Privacy Policy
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
                  1. About this policy
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  This Privacy Policy explains how The Next Angle may collect,
                  use and protect information when you visit or interact with
                  our website.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  2. Information we collect
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  We may collect information that you voluntarily provide,
                  such as your email address when you subscribe to our
                  newsletter or contact us.
                </p>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  We may also receive basic technical information, such as
                  browser type, device information and general usage data,
                  depending on the services used to operate the website.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  3. How we use information
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  Information may be used to provide and improve our services,
                  communicate with subscribers, understand website usage and
                  maintain the security and reliability of the website.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  4. Newsletter
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  If you subscribe to our newsletter, your email address may
                  be used to send editorial updates and other communications
                  related to The Next Angle. You can unsubscribe from these
                  communications at any time.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  5. Cookies and analytics
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  The website may use cookies or similar technologies to
                  maintain functionality, understand usage and improve the
                  reader experience.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  6. Third-party services
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  Some website functions may rely on third-party services.
                  Those services may process information according to their
                  own privacy policies and terms.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  7. Data security
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  We take reasonable measures to protect information handled
                  through the website. However, no internet transmission or
                  storage system can be guaranteed to be completely secure.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  8. Changes to this policy
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  We may update this Privacy Policy from time to time. Any
                  changes will be reflected on this page with an updated
                  revision date.
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                  9. Contact
                </h2>

                <p className="mt-4 text-base leading-8 text-[#555555]">
                  If you have questions about this Privacy Policy or how your
                  information is handled, please contact The Next Angle.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}