"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ArrowUp, Mail } from "lucide-react";


/* =========================================================
   FOOTER DATA — ORIGINAL ROUTES PRESERVED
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
   REUSABLE FOOTER LINK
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
      className="group inline-flex min-h-8 items-center gap-2 text-[12px] leading-5 text-[#A5A9B1] transition-colors duration-200 hover:text-white sm:text-[13px]"
    >
      <span className="h-px w-0 shrink-0 bg-[#D52B2B] transition-all duration-300 group-hover:w-3" />
      <span>{children}</span>
    </Link>
  );
}

function FooterColumn({
  eyebrow,
  title,
  links,
}: {
  eyebrow: string;
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title} className="hidden min-w-0 sm:block">
      <div className="mb-4 border-b border-white/10 pb-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-[19px] font-bold leading-tight text-white sm:text-[21px]">
          {title}
        </h2>
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-1 sm:gap-y-1.5">
        {links.map((link) => (
          <li key={link.href}>
            <FooterLink href={link.href}>{link.label}</FooterLink>
          </li>
        ))}
      </ul>
    </nav>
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
      className="w-full overflow-hidden border-t border-white/10 bg-black text-[#F7F6F2]"
    >
      {/* MAIN FOOTER — BRAND + THREE SIMPLE COLUMNS */}
      <div className="mx-auto grid w-full max-w-[1340px] grid-cols-2 gap-x-5 gap-y-6 px-4 py-7 sm:gap-x-7 sm:gap-y-9 sm:px-6 sm:py-10 lg:grid-cols-[1.35fr_0.8fr_0.9fr_1fr] lg:gap-12 lg:px-8 lg:py-11">
        {/* BRAND */}
        <div className="col-span-2 min-w-0 lg:col-span-1">
          <Link
            href="/"
            aria-label="The Next Angle homepage"
            className="inline-flex border border-white/10 px-2.5 py-2 sm:border-0 sm:px-3"
          >
            <Image
              src="/logo/logo-white.png"
              alt="The Next Angle"
              width={240}
              height={110}
              className="block h-auto w-[145px] object-contain sm:w-[174px]"
            />
          </Link>

          <p className="mt-3 max-w-[340px] text-[11px] leading-[1.65] text-[#A9ADB5] sm:mt-4 sm:text-[13px]">
            The Next Angle is an independent publication bringing you
            meaningful stories, context and perspectives from India and
            around the world — beyond the headlines.
          </p>

          <a
            href="mailto:hello.thenextangle@gmail.com"
            className="group mt-3 inline-flex min-h-9 max-w-full items-center gap-2 text-[11px] text-[#C3C7CE] transition-colors hover:text-white sm:mt-4 sm:text-[13px]"
          >
            <Mail
              size={15}
              className="shrink-0 text-[#D52B2B]"
              aria-hidden="true"
            />
            <span className="break-all">hello.thenextangle@gmail.com</span>
            <ArrowUpRight
              size={14}
              className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>

          <div className="mt-4 sm:mt-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
              Follow Us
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
                        className="group flex h-9 w-9 items-center justify-center border border-white/15 text-[#B9BEC6] transition-colors duration-200 hover:border-[#D52B2B] hover:bg-[#D52B2B] hover:text-white"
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

        {/* MOBILE FOOTER NAV — compact expandable rows */}
        <div className="col-span-2 grid grid-cols-1 gap-2 sm:hidden">
          {[
            { title: "Explore", links: storyLinks },
            {
              title: "Quick Links",
              links: [
                { label: "Latest Stories", href: "/latest" },
                { label: "Trending Now", href: "/trending" },
                { label: "The Daily Angle", href: "/daily-angle" },
                { label: "Photo Stories", href: "/photo-stories" },
                { label: "Visual Stories", href: "/visual-stories" },
              ],
            },
            { title: "Company", links: informationLinks },
          ].map((group, index) => (
            <details
              key={group.title}
              className="group border-y border-white/15"
              open={index === 0}
            >
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-white marker:hidden [&::-webkit-details-marker]:hidden">
                <span>{group.title}</span>
                <span className="text-lg font-normal leading-none text-[#D52B2B] transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1 pb-4">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <FooterLink href={link.href}>{link.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>

        <FooterColumn
          eyebrow="Explore"
          title="Categories"
          links={storyLinks}
        />

        <FooterColumn
          eyebrow="Navigate"
          title="Quick Links"
          links={[
            { label: "Latest Stories", href: "/latest" },
            { label: "Trending Now", href: "/trending" },
            { label: "The Daily Angle", href: "/daily-angle" },
            { label: "Photo Stories", href: "/photo-stories" },
            { label: "Visual Stories", href: "/visual-stories" },
          ]}
        />

        <FooterColumn
          eyebrow="The Next Angle"
          title="Company"
          links={informationLinks}
        />
      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-white/10 bg-black">
        <div className="mx-auto flex w-full max-w-[1340px] flex-col gap-3 px-5 py-5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="text-center text-[10px] leading-5 text-[#858B95] md:text-left sm:text-[11px]">
            © {currentYear}{" "}
            <span className="font-semibold text-[#C5C9D0]">
              The Next Angle.
            </span>{" "}
            All rights reserved.
          </p>

          <p className="text-center text-[9px] font-bold uppercase tracking-[0.16em] text-[#D52B2B] sm:text-[10px]">
            Stories. Context. Perspectives.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#858B95] md:justify-end sm:text-[10px]">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-white"
            >
              Privacy
            </Link>
            <span className="text-[#D52B2B]" aria-hidden="true">
              /
            </span>
            <Link
              href="/terms"
              className="transition-colors hover:text-white"
            >
              Terms
            </Link>
            <span className="text-[#D52B2B]" aria-hidden="true">
              /
            </span>
            <Link
              href="/contact"
              className="transition-colors hover:text-white"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>

      {/* SMALL SQUARE BACK-TO-TOP BUTTON */}
      <button
        type="button"
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-[calc(82px+env(safe-area-inset-bottom))] right-4 z-50 flex h-9 w-9 items-center justify-center border border-white/15 bg-[#D52B2B] text-white shadow-md transition-colors hover:bg-[#B91F1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D52B2B] sm:bottom-5 sm:right-15"
      >
        <ArrowUp size={17} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </footer>
  );
}

/* =========================================================
   SOCIAL ICONS — ORIGINAL ICONS PRESERVED
========================================================= */

function InstagramIcon({ className = "" }: { className?: string }) {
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

function YouTubeIcon({ className = "" }: { className?: string }) {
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

function FacebookIcon({ className = "" }: { className?: string }) {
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

function XIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.1L5.7 22H2.5l7.3-8.4L2 2h6.5l4.5 6.5L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
    </svg>
  );
}

function LinkedInIcon({ className = "" }: { className?: string }) {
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
