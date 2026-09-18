"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowUpRight, Mail } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

/* =========================================================
   CATEGORY LINKS
========================================================= */

const categoryLinks = [
  { label: "AI & Technology", href: "/category/ai-and-technology" },
  { label: "Business & Economy", href: "/category/business-economy" },
  { label: "Career & Jobs", href: "/category/career" },
  { label: "Culture", href: "/category/culture" },
  { label: "Education", href: "/category/education" },
  { label: "Entertainment", href: "/category/entertainment" },
  { label: "Environment", href: "/category/environment" },
  { label: "Explainers", href: "/category/explainers" },
  { label: "Food", href: "/category/food" },
  { label: "Geopolitics", href: "/category/geopolitics" },
  { label: "Health & Wellness", href: "/category/health-and-wellness" },
  { label: "History", href: "/category/history" },
  { label: "Ideas", href: "/category/ideas" },
  { label: "Innovation", href: "/category/innovation" },
  { label: "Lifestyle", href: "/category/lifestyle" },
  { label: "News & Trends", href: "/category/news-trends" },
  { label: "Science", href: "/category/science" },
  { label: "Society", href: "/category/society" },
  { label: "Startups", href: "/category/startups" },
  { label: "Travel", href: "/category/travel" },
  { label: "Village and Rural", href: "/category/village-and-rural" },
];

/* =========================================================
   EXPLORE LINKS
========================================================= */

const exploreLinks = [
  { label: "Latest Stories", href: "/latest" },
  { label: "Trending", href: "/trending" },
  { label: "The Daily Angle", href: "/daily-angle" },
  { label: "Categories", href: "/categories" },
  { label: "Newsletter", href: "/newsletter" },
];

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
   NEWSLETTER STATUS
========================================================= */

type NewsletterStatus =
  | "idle"
  | "loading"
  | "success"
  | "already"
  | "error";

/* =========================================================
   FOOTER
========================================================= */

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] =
    useState<NewsletterStatus>("idle");

  /* =======================================================
     NEWSLETTER SUBMIT
  ======================================================== */

  async function handleNewsletterSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !consent) {
      setStatus("error");
      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setStatus("error");
      return;
    }

    setStatus("loading");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({
          email: cleanEmail,
        });

      if (error) {
        if (error.code === "23505") {
          setStatus("already");
          return;
        }

        console.error(
          "Newsletter subscription error:",
          error
        );

        setStatus("error");
        return;
      }

      setEmail("");
      setConsent(false);
      setStatus("success");
    } catch (error) {
      console.error(
        "Newsletter subscription error:",
        error
      );

      setStatus("error");
    }
  }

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

        <div className="border-b border-white/10 py-10 sm:py-12 lg:py-14">

          <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">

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
                  className="h-auto w-[165px] sm:w-[195px]"
                />
              </Link>

              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B] sm:text-[11px]">
                See The Story Differently
              </p>

              <p className="mt-4 max-w-xl text-sm leading-6 text-white/55 sm:text-[15px] sm:leading-7">
                Meaningful stories, fresh perspectives and
                thoughtful reporting across news, ideas,
                people, culture and the world around us.
              </p>

              {/* CONTACT */}

              <a
                href="mailto:hello.thenextangle@gmail.com"
                className="group mt-6 inline-flex max-w-full items-center gap-2 text-sm text-white/65 transition-colors duration-200 hover:text-[#F22B2B]"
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
                COMPACT NEWSLETTER
            ================================================== */}

            <div className="border-t border-white/10 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">

              <div className="flex items-start justify-between gap-5">

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F22B2B]">
                    The Daily Angle
                  </p>

                  <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.03em] text-white sm:text-[25px]">
                    Stories worth knowing.
                  </h2>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-white/45">
                    Get meaningful stories and important
                    updates directly in your inbox.
                  </p>
                </div>

                <Link
                  href="/newsletter"
                  aria-label="Learn more about The Next Angle newsletter"
                  className="hidden shrink-0 border-b border-white/20 pb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/40 transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] sm:inline-flex"
                >
                  Learn More
                </Link>
              </div>

              {/* FORM */}

              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="mt-6"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-2">

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="footer-newsletter-email"
                      className="sr-only"
                    >
                      Enter your email address
                    </label>

                    <input
                      id="footer-newsletter-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      placeholder="Enter your email address"
                      onChange={(event) => {
                        setEmail(event.target.value);

                        if (status !== "idle") {
                          setStatus("idle");
                        }
                      }}
                      aria-describedby="footer-newsletter-message"
                      className="h-12 w-full border border-white/15 bg-white px-4 font-serif text-[14px] text-[#0A0A0A] outline-none placeholder:text-[#666] transition-colors duration-200 focus:border-[#F22B2B]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="group flex h-12 shrink-0 items-center justify-center gap-3 bg-[#F22B2B] px-6 text-[10px] font-bold uppercase tracking-[0.17em] text-white transition-colors duration-200 hover:bg-white hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[145px]"
                  >
                    <span>
                      {status === "loading"
                        ? "SUBSCRIBING"
                        : "SUBSCRIBE"}
                    </span>

                    <span
                      className="text-base leading-none transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </button>
                </div>

                {/* CONSENT */}

                <label className="mt-4 flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => {
                      setConsent(event.target.checked);

                      if (status !== "idle") {
                        setStatus("idle");
                      }
                    }}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#F22B2B]"
                  />

                  <span className="text-[11px] leading-[1.55] text-white/45">
                    I agree to receive emails and other content
                    from The Next Angle. I understand that I
                    may withdraw my consent at any time. See
                    our{" "}
                    <Link
                      href="/privacy-policy"
                      className="underline underline-offset-2 hover:text-white"
                    >
                      Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/terms"
                      className="underline underline-offset-2 hover:text-white"
                    >
                      Terms of Use
                    </Link>
                    .
                  </span>
                </label>

                {/* STATUS */}

                <div
                  id="footer-newsletter-message"
                  className="mt-3 min-h-[16px]"
                  aria-live="polite"
                >
                  {status === "success" && (
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#49C878]">
                      You&apos;re subscribed. Welcome to The
                      Next Angle.
                    </p>
                  )}

                  {status === "already" && (
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">
                      This email is already subscribed.
                    </p>
                  )}

                  {status === "error" && (
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F22B2B]">
                      Enter a valid email and accept the
                      consent checkbox.
                    </p>
                  )}

                  {status === "idle" && (
                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
                      No spam. Only meaningful stories and
                      updates.
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* ===================================================
            NAVIGATION
        ==================================================== */}

        <div className="border-b border-white/10 py-10 sm:py-12 lg:py-14">

          <div className="grid gap-10 lg:grid-cols-[1.8fr_0.7fr_0.7fr] lg:gap-14">

            {/* =================================================
                CATEGORIES
            ================================================== */}

            <nav
              aria-labelledby="footer-categories-title"
              className="min-w-0"
            >
              <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                <h2
                  id="footer-categories-title"
                  className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]"
                >
                  Categories
                </h2>

                <Link
                  href="/categories"
                  className="group inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.15em] text-white/35 transition-colors hover:text-[#F22B2B]"
                >
                  View All

                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <ul className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-3.5">
                {categoryLinks.map((link) => (
                  <li key={link.href} className="min-w-0">
                    <Link
                      href={link.href}
                      className="group flex min-w-0 items-center gap-2 text-[13px] leading-5 text-white/55 transition-colors duration-200 hover:text-white sm:text-sm"
                    >
                      <span
                        className="h-px w-0 shrink-0 bg-[#F22B2B] transition-all duration-300 group-hover:w-3"
                        aria-hidden="true"
                      />

                      <span className="truncate">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* =================================================
                EXPLORE
            ================================================== */}

            <nav
              aria-labelledby="footer-explore-title"
              className="min-w-0"
            >
              <h2
                id="footer-explore-title"
                className="mb-6 border-b border-white/10 pb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]"
              >
                Explore
              </h2>

              <ul className="space-y-3.5">
                {exploreLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-white/55 transition-colors duration-200 hover:text-white"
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
                INFORMATION
            ================================================== */}

            <nav
              aria-labelledby="footer-information-title"
              className="min-w-0"
            >
              <h2
                id="footer-information-title"
                className="mb-6 border-b border-white/10 pb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]"
              >
                Information
              </h2>

              <ul className="space-y-3.5">
                {informationLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-white/55 transition-colors duration-200 hover:text-white"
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
          </div>
        </div>
      </div>

      {/* =====================================================
          SOCIAL
      ====================================================== */}

      <div className="border-b border-white/10">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 py-7 sm:px-6 sm:py-8 lg:flex-row lg:items-center lg:justify-between lg:px-8">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F22B2B]">
              The Next Angle
            </p>

            <p className="mt-2 text-sm text-white/40">
              Different stories. Different perspectives.
              A different angle.
            </p>
          </div>

          <nav aria-label="The Next Angle social media">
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
        </div>
      </div>

      {/* =====================================================
          BOTTOM BAR
      ====================================================== */}

      <div>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 py-5 text-center sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:text-left">

          <p className="text-[9px] uppercase tracking-[0.14em] text-white/30 sm:text-[10px]">
            © {currentYear} The Next Angle. All rights
            reserved.
          </p>

          <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/30 sm:text-[10px]">
            See The Story Differently
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[9px] uppercase tracking-[0.12em] text-white/30 lg:justify-end sm:text-[10px]">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#F22B2B]"
            >
              Privacy
            </Link>

            <span className="text-[#F22B2B]" aria-hidden="true">
              /
            </span>

            <Link
              href="/terms"
              className="transition-colors hover:text-[#F22B2B]"
            >
              Terms
            </Link>

            <span className="text-[#F22B2B]" aria-hidden="true">
              /
            </span>

            <Link
              href="/contact"
              className="transition-colors hover:text-[#F22B2B]"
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
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9 6.4L6.4 22H3.3l7.3-8.4L2.8 2h6.4l4.4 5.8L18.9 2Zm-1.1 17.9h1.7L8.3 4H6.5l11.3 15.9Z" />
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