
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Mail } from "lucide-react";

import NewsletterForm from "@/app/newsletter/NewsletterForm";

/* =========================================================
   FOOTER DATA
========================================================= */

const informationLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Editorial Standards", href: "/editorial-standards" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Disclaimer", href: "/disclaimer" },
];

const storyLinks = [
  { label: "Photo Stories", href: "/photo-stories" },
  { label: "Visual Stories", href: "/visual-stories" },
  { label: "Latest Stories", href: "/latest" },
  { label: "Trending Now", href: "/trending" },
  { label: "The Daily Angle", href: "/daily-angle" },
];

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
   FOOTER LINK
========================================================= */

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 text-[12px] text-white/55 transition-colors duration-200 hover:text-white sm:text-[13px]"
    >
      <span className="h-px w-0 shrink-0 bg-[#D52B2B] transition-all duration-300 group-hover:w-3" />
      <span>{children}</span>
    </Link>
  );
}

/* =========================================================
   FOOTER
========================================================= */

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      aria-label="The Next Angle footer"
      className="w-full overflow-hidden bg-[#090909] text-white"
    >
      {/* ================================================
          SECTION 1 — BRAND & NEWSLETTER
      ================================================= */}

      <div className="relative border-b border-white/[0.09] bg-[#0D0D0D]">
        <div className="relative mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
          <div className="grid gap-8 py-9 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:py-8">

            {/* BRAND */}

            <div className="flex flex-col items-start">
              <Link
                href="/"
                aria-label="The Next Angle homepage"
                className="inline-block"
              >
                <Image
                  src="/logo/logo-white.svg"
                  alt="The Next Angle"
                  width={240}
                  height={110}
                  className="block h-auto w-[150px] max-h-[154px] py-10 object-contain object-left sm:w-[175px] sm:max-h-[162px]"
                />
              </Link>

              <div className="mt-2 flex items-center gap-3">
                <span className="h-[2px] w-6 bg-[#D52B2B]" />

                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F07878]">
                  Independent Journalism
                </p>
              </div>

              <h2 className="mt-3 max-w-md font-serif text-[23px] leading-[1.2] tracking-[-0.02em] text-white sm:text-[27px] lg:text-[30px]">
                See beyond the headlines.
                <span className="text-[#D52B2B]">
                  {" "}Find the bigger picture.
                </span>
              </h2>

              <p className="mt-3 max-w-md text-[12px] leading-[1.8] text-white/50 sm:text-[13px]">
                Meaningful stories, fresh perspectives and
                thoughtful reporting across news, ideas,
                people, culture and the world around us.
              </p>

              <a
                href="mailto:hello.thenextangle@gmail.com"
                className="group mt-4 inline-flex max-w-full items-center gap-2 text-[12px] text-white/65 transition-colors hover:text-white sm:text-[13px]"
              >
                <Mail
                  size={15}
                  className="shrink-0 text-[#D52B2B]"
                />

                <span className="break-all">
                  hello.thenextangle@gmail.com
                </span>

                <ArrowUpRight
                  size={14}
                  className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>

            {/* NEWSLETTER */}

            <div className="flex flex-col justify-center border-t border-white/10 pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div className="max-w-xl">
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-6 bg-[#D52B2B]" />

                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F07878]">
                    The Daily Angle
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                  <h2 className="font-serif text-[24px] leading-tight text-white sm:text-[29px]">
                    Stories worth knowing.
                  </h2>

                  <Link
                    href="/newsletter"
                    className="group inline-flex items-center gap-2 pb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white/50 transition-colors hover:text-white"
                  >
                    Explore Newsletter

                    <ArrowUpRight
                      size={13}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>

                <p className="mt-2 max-w-lg text-[12px] leading-6 text-white/45 sm:text-[13px]">
                  Get meaningful stories and important updates
                  delivered directly to your inbox. Stay informed,
                  without the noise.
                </p>

                <div className="mt-4">
                  <NewsletterForm />
                </div>

                <p className="mt-2 text-[9px] leading-5 text-white/30">
                  Thoughtful journalism. No unnecessary noise.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================
          SECTION 2 — LINKS & EDITORIAL INFORMATION
      ================================================= */}

      <div className="border-b border-white/[0.09] bg-[#090909]">
        <div className="mx-auto max-w-[1320px] px-5 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-10">
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.1fr_1fr] lg:gap-12 xl:gap-16">

            {/* INFORMATION */}

            <nav aria-labelledby="footer-information-title">
              <div className="mb-5">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  01 / Information
                </p>

                <h3
                  id="footer-information-title"
                  className="mt-2 font-serif text-[19px] font-bold text-white sm:text-[21px]"
                >
                  About Us
                </h3>
              </div>

              <ul className="space-y-3">
                {informationLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink href={link.href}>
                      {link.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* STORIES */}

            <nav aria-labelledby="footer-stories-title">
              <div className="mb-5">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  02 / Discover
                </p>

                <h3
                  id="footer-stories-title"
                  className="mt-2 font-serif text-[19px] font-bold text-white sm:text-[21px]"
                >
                  Stories
                </h3>
              </div>

              <ul className="space-y-3">
                {storyLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink href={link.href}>
                      {link.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* OUR APPROACH */}

            <div>
              <div className="mb-5">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  03 / Our Approach
                </p>

                <h3 className="mt-2 font-serif text-[19px] font-bold text-white sm:text-[21px]">
                  A Different Angle
                </h3>
              </div>

              <p className="max-w-xs text-[12px] leading-6 text-white/45 sm:text-[13px] sm:leading-7">
                We look beyond the obvious to bring context,
                perspective and stories that help you see
                what matters from a different angle.
              </p>

              <Link
                href="/editorial-standards"
                className="group mt-5 inline-flex items-center gap-2 border-b border-white/20 pb-1 text-[9px] font-bold uppercase tracking-[0.13em] text-white/75 transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
              >
                Our Editorial Standards

                <ArrowUpRight
                  size={13}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            {/* SOCIAL */}

            <div>
              <div className="mb-5">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                  04 / Stay Connected
                </p>

                <h3 className="mt-2 font-serif text-[19px] font-bold text-white sm:text-[21px]">
                  Follow Us
                </h3>
              </div>

              <p className="mb-5 max-w-[230px] text-[12px] leading-6 text-white/45">
                Join our community and follow the stories
                that shape the conversation.
              </p>

              <nav aria-label="The Next Angle social media">
                <ul className="flex flex-wrap gap-2">
                  {socialLinks.map((social) => {
                    const Icon = social.icon;

                    return (
                      <li key={social.label}>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`The Next Angle on ${social.label}`}
                          className="group flex h-9 w-9 items-center justify-center border border-white/15 text-white/60 transition-all duration-200 hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white sm:h-10 sm:w-10"
                        >
                          <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================
          SECTION 3 — BOTTOM BAR
      ================================================= */}

      <div className="bg-[#050505]">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p className="text-center text-[9px] uppercase tracking-[0.12em] text-white/40 sm:text-[10px] lg:text-left">
            © {currentYear} The Next Angle. All rights reserved.
          </p>

          <p className="text-center text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B] sm:text-[10px]">
            Stories. Context. Perspectives.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-white/40 sm:text-[10px] lg:justify-end">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-white"
            >
              Privacy
            </Link>

            <span className="text-[#D52B2B]">/</span>

            <Link
              href="/terms"
              className="transition-colors hover:text-white"
            >
              Terms
            </Link>

            <span className="text-[#D52B2B]">/</span>

            <Link
              href="/contact"
              className="transition-colors hover:text-white"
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
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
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
