import Image from "next/image";
import Link from "next/link";

import { ArrowUpRight, Mail } from "lucide-react";

import NewsletterForm from "@/app/newsletter/NewsletterForm";

/* =========================================================
   INFORMATION LINKS
========================================================= */

const informationLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Editorial Standards", href: "/editorial-standards" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Disclaimer", href: "/disclaimer" },
];

/* =========================================================
   STORY LINKS
========================================================= */

const storyLinks = [
  {
    label: "Photo Stories",
    href: "/photo-stories",
  },
  {
    label: "Visual Stories",
    href: "/visual-stories",
  },
];

/* =========================================================
   SOCIAL LINKS
========================================================= */

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/thenextangle.in/",
    icon: InstagramIcon,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@thenextanglenews",
    icon: YouTubeIcon,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61594060691938",
    icon: FacebookIcon,
  },
  {
    label: "X",
    href: "https://x.com/thenextangle",
    icon: XIcon,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/the-next-angle",
    icon: LinkedInIcon,
  },
];

/* =========================================================
   FOOTER
========================================================= */

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      aria-label="The Next Angle footer"
      className="border-t border-white/10 bg-[#0A0A0A] text-[#F7F5F0]"
    >
      {/* =====================================================
          MAIN FOOTER
      ====================================================== */}

      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-6 lg:px-8">

        {/* ===================================================
            BRAND + NEWSLETTER
        ==================================================== */}

        <div className="border-b border-white/10 py-10 sm:py-12 lg:py-10">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16 xl:gap-24">

            {/* =================================================
                BRAND
            ================================================== */}

            <div className="min-w-0">

              <Link
                href="/"
                aria-label="The Next Angle homepage"
                className="inline-block"
              >
                <Image
                  src="/logo/logo-white.svg"
                  alt="The Next Angle"
                  width={220}
                  height={80}
                  className="h-auto w-[160px] sm:w-[185px]"
                />
              </Link>

              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B] sm:text-[11px]">
                See The Story Differently
              </p>

              <p className="mt-4 max-w-md text-[13px] leading-6 text-white/50 sm:text-sm sm:leading-7">
                Meaningful stories, fresh perspectives and
                thoughtful reporting across news, ideas,
                people, culture and the world around us.
              </p>

              {/* EMAIL */}

              <a
                href="mailto:hello.thenextangle@gmail.com"
                className="group mt-6 inline-flex max-w-full items-center gap-2 text-[13px] text-white/60 transition-colors duration-200 hover:text-[#F22B2B] sm:text-sm"
              >
                <Mail
                  className="h-4 w-4 shrink-0 text-[#F22B2B]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

                <span className="break-all">
                  hello.thenextangle@gmail.com
                </span>

                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

            </div>

            {/* =================================================
                NEWSLETTER
            ================================================== */}

            <div className="border-t border-white/10 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">

              <div className="max-w-2xl">

                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B]">
                  The Daily Angle
                </p>

                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">

                  <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.03em] text-white sm:text-[25px]">
                    Stories worth knowing.
                  </h2>

                  <Link
                    href="/newsletter"
                    className="inline-flex w-fit items-center gap-1 border-b border-white/20 pb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/40 transition-colors duration-200 hover:border-[#F22B2B] hover:text-[#F22B2B]"
                  >
                    Newsletter
                    <ArrowUpRight
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  </Link>

                </div>

                <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/45 sm:text-sm">
                  Get meaningful stories and important
                  updates directly in your inbox.
                </p>

                {/* NEWSLETTER FORM */}

                <div className="mt-6">
                  <NewsletterForm />
                </div>

              </div>

            </div>

          </div>
        </div>

        {/* ===================================================
            INFORMATION + SOCIAL
        ==================================================== */}

        <div className="border-b border-white/10 py-9 sm:py-10 lg:py-12">

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr] lg:gap-12 xl:gap-16">
            {/* =================================================
                INFORMATION
            ================================================== */}

            <nav
              aria-labelledby="footer-information-title"
              className="min-w-0"
            >
              <div className="mb-5 border-b border-white/10 pb-3">
                <h2
                  id="footer-information-title"
                  className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]"
                >
                  Information
                </h2>
              </div>

              <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-1 sm:gap-y-3">
                {informationLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-[13px] text-white/50 transition-colors duration-200 hover:text-white sm:text-sm"
                    >
                      <span
                        className="h-px w-0 shrink-0 bg-[#F22B2B] transition-all duration-300 group-hover:w-3"
                        aria-hidden="true"
                      />

                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* =================================================
    STORIES
================================================== */}

            <nav
              aria-labelledby="footer-stories-title"
              className="min-w-0"
            >
              <div className="mb-5 border-b border-white/10 pb-3">
                <h2
                  id="footer-stories-title"
                  className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]"
                >
                  Stories
                </h2>
              </div>

              <ul className="space-y-3">
                {storyLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-[13px] text-white/50 transition-colors duration-200 hover:text-white sm:text-sm"
                    >
                      <span
                        className="h-px w-0 shrink-0 bg-[#F22B2B] transition-all duration-300 group-hover:w-3"
                        aria-hidden="true"
                      />

                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* =================================================
                EDITORIAL MESSAGE
            ================================================== */}

            <div className="hidden max-w-sm lg:block">

              <div className="mb-5 border-b border-white/10 pb-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]">
                  Our Approach
                </p>
              </div>

              <p className="text-[13px] leading-6 text-white/40">
                We look beyond the obvious to bring context,
                perspective and stories that help you see
                what matters from a different angle.
              </p>

              <Link
                href="/editorial-standards"
                className="group mt-5 inline-flex items-center gap-2 border-b border-white/20 pb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45 transition-colors duration-200 hover:border-[#F22B2B] hover:text-[#F22B2B]"
              >
                Editorial Standards

                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

            </div>

            {/* =================================================
                SOCIAL
            ================================================== */}

            <div className="min-w-0">

              <div className="mb-5 border-b border-white/10 pb-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]">
                  Follow Us
                </p>
              </div>

              <nav
                aria-label="The Next Angle social media"
              >
                <ul className="flex flex-wrap items-center gap-2.5">

                  {socialLinks.map((social) => {
                    const Icon = social.icon;

                    return (
                      <li key={social.label}>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`The Next Angle on ${social.label}`}
                          className="group flex h-10 w-10 items-center justify-center border border-white/15 text-white/50 transition-all duration-300 hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white sm:h-11 sm:w-11"
                        >
                          <Icon
                            className="h-[17px] w-[17px] transition-transform duration-300 group-hover:scale-110"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    );
                  })}

                </ul>
              </nav>

              <p className="mt-4 max-w-[260px] text-[10px] leading-5 text-white/30">
                Follow The Next Angle for stories,
                perspectives and updates.
              </p>

            </div>

          </div>
        </div>

      </div>

      {/* =====================================================
          BOTTOM BAR
      ====================================================== */}

      <div>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 py-5 text-center sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:text-left">

          {/* COPYRIGHT */}

          <p className="text-[9px] uppercase tracking-[0.14em] text-white/30 sm:text-[10px]">
            © {currentYear} The Next Angle. All rights
            reserved.
          </p>

          {/* TAGLINE */}

          <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/30 sm:text-[10px]">
            See The Story Differently
          </p>

          {/* BOTTOM LINKS */}

          <div className="flex flex-wrap items-center justify-center gap-3 text-[9px] uppercase tracking-[0.12em] text-white/30 lg:justify-end sm:text-[10px]">

            <Link
              href="/privacy-policy"
              className="transition-colors duration-200 hover:text-[#F22B2B]"
            >
              Privacy
            </Link>

            <span
              className="text-[#F22B2B]"
              aria-hidden="true"
            >
              /
            </span>

            <Link
              href="/terms"
              className="transition-colors duration-200 hover:text-[#F22B2B]"
            >
              Terms
            </Link>

            <span
              className="text-[#F22B2B]"
              aria-hidden="true"
            >
              /
            </span>

            <Link
              href="/contact"
              className="transition-colors duration-200 hover:text-[#F22B2B]"
            >
              Contact
            </Link>

          </div>

        </div>
      </div>
    </footer>
  );
}

/* =========================================================
   SOCIAL ICONS
========================================================= */

function InstagramIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />

      <circle
        cx="12"
        cy="12"
        r="4"
      />

      <circle
        cx="17.5"
        cy="6.5"
        r="0.8"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function YouTubeIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.8V8.2l6.4 3.8-6.4 3.8Z" />
    </svg>
  );
}

function FacebookIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.7-1.6h1.8V3.8c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.5v3h2.8v8h3.2Z" />
    </svg>
  );
}

function XIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l7.3-8.4L2.8 2h6.4l4.4 5.8L18.9 2Zm-1.1 17.9h1.7L8.3 4H6.5l11.3 15.9Z" />
    </svg>
  );
}

function LinkedInIcon({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M5.2 3.2a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM3.3 9h3.8v11.7H3.3V9Zm6.2 0H13v1.6h.1c.5-.9 1.7-2 3.7-2 4 0 4.7 2.6 4.7 6v6.1h-3.8v-5.4c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.5H9.5V9Z" />
    </svg>
  );
}