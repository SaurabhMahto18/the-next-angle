import Image from "next/image";
import Link from "next/link";

import {
  ArrowUpRight,
  Mail,
} from "lucide-react";

/* =========================================================
   CATEGORY LINKS
========================================================= */

const categoryLinks = [
  {
    label: "AI & Technology",
    href: "/category/ai-and-technology",
  },
  {
    label: "Business & Economy",
    href: "/category/business-economy",
  },
  {
    label: "Career",
    href: "/category/career",
  },
  {
    label: "Culture",
    href: "/category/culture",
  },
  {
    label: "Education",
    href: "/category/education",
  },
  {
    label: "Entertainment",
    href: "/category/entertainment",
  },
  {
    label: "History",
    href: "/category/history",
  },
  {
    label: "Ideas",
    href: "/category/ideas",
  },
  {
    label: "Geopolitics",
    href: "/category/geopolitics",
  },
  {
    label: "News & Trends",
    href: "/category/news-trends",
  },
  {
    label: "Science",
    href: "/category/science",
  },
  {
    label: "Travel",
    href: "/category/travel",
  },
  {
    label: "Food",
    href: "/category/food",
  },
  {
    label: "Village & Rural India",
    href: "/category/village-and-rural",
  },
];

/* =========================================================
   EXPLORE LINKS
========================================================= */

const exploreLinks = [
  {
    label: "Latest Stories",
    href: "/latest",
  },
  {
    label: "Trending",
    href: "/trending",
  },
  {
    label: "Editor's Picks",
    href: "/editors-picks",
  },
  {
    label: "Most Read",
    href: "/most-read",
  },
  {
    label: "Daily Brief",
    href: "/daily-brief",
  },
  {
    label: "Special Stories",
    href: "/special-stories",
  },
];

/* =========================================================
   INFORMATION LINKS
========================================================= */

const informationLinks = [
  {
    label: "About Us",
    href: "/about",
  },
  {
    label: "Contact Us",
    href: "/contact",
  },
  {
    label: "Editorial Standards",
    href: "/editorial-standards",
  },
  {
    label: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    label: "Terms & Conditions",
    href: "/terms",
  },
  {
    label: "Disclaimer",
    href: "/disclaimer",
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
    <footer className="border-t border-white/10 bg-[#0A0A0A] text-[#F8F6F2]">

      {/* =====================================================
          MAIN FOOTER CONTENT
      ====================================================== */}

      <div className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-6 lg:px-8 lg:py-14">

        <div className="grid gap-12 lg:grid-cols-[1.35fr_1.25fr_1fr_1fr] lg:gap-12">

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
                className="h-auto w-[180px] object-contain sm:w-[220px]"
              />
            </Link>

            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E10600]">
              See The Story Differently
            </p>

            <p className="mt-5 max-w-sm text-sm leading-6 text-white/60">
              The Next Angle is a modern editorial platform bringing you
              meaningful stories, fresh perspectives and thoughtful
              conversations across news, ideas, people and culture.
            </p>

          </div>

          {/* =================================================
              CATEGORIES
          ================================================== */}

          <div className="min-w-0">

            <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E10600]">
              Categories
            </p>

            <ul className="grid grid-cols-2 gap-x-5 gap-y-3.5">

              {categoryLinks.map((link) => (
                <li
                  key={link.href}
                  className="min-w-0"
                >
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-white/70 transition-colors duration-200 hover:text-white"
                  >
                    <span className="h-px w-0 shrink-0 bg-[#E10600] transition-all duration-300 group-hover:w-3" />

                    <span>
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}

            </ul>

          </div>

          {/* =================================================
              EXPLORE
          ================================================== */}

          <div>

            <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E10600]">
              Explore
            </p>

            <ul className="space-y-3.5">

              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-white/70 transition-colors duration-200 hover:text-white"
                  >
                    <span className="h-px w-0 bg-[#E10600] transition-all duration-300 group-hover:w-3" />

                    <span>
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}

            </ul>

          </div>

          {/* =================================================
              INFORMATION
          ================================================== */}

          <div>

            <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E10600]">
              Information
            </p>

            <ul className="space-y-3.5">

              {informationLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-white/70 transition-colors duration-200 hover:text-white"
                  >
                    <span className="h-px w-0 bg-[#E10600] transition-all duration-300 group-hover:w-3" />

                    <span>
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}

            </ul>

            <Link
              href="/about"
              className="group mt-7 inline-flex items-center gap-2 border-b border-white/25 pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:border-[#E10600] hover:text-[#E10600]"
            >
              About Us

              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>

          </div>

        </div>

      </div>

      {/* =====================================================
          CONTACT + SOCIAL
      ====================================================== */}

      <div className="border-t border-white/15">

        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-7 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">

          {/* CONTACT */}

          <div className="flex items-start gap-3">

            <Mail
              className="mt-1 h-5 w-5 shrink-0 text-[#E10600]"
              strokeWidth={1.8}
            />

            <div>

              <p className="text-[11px] uppercase tracking-[0.22em] text-white/45">
                Get In Touch
              </p>

              <a
                href="mailto:hello.thenextangle@gmail.com"
                className="mt-2 block text-sm text-white/80 transition-colors duration-200 hover:text-[#E10600]"
              >
                hello.thenextangle@gmail.com
              </a>

            </div>

          </div>

          {/* SOCIAL ICONS */}

          <div className="flex items-center gap-3">

            {socialLinks.map((social) => {
              const Icon = social.icon;

              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`The Next Angle on ${social.label}`}
                  className="group flex h-11 w-11 items-center justify-center border border-white/20 text-white/65 transition-all duration-300 hover:border-[#E10600] hover:bg-[#E10600] hover:text-white"
                >
                  <Icon
                    className="h-[18px] w-[18px] transition-transform duration-300 group-hover:scale-110"
                  />
                </a>
              );
            })}

          </div>

        </div>

      </div>

      {/* =====================================================
          BOTTOM BAR
      ====================================================== */}

      <div className="border-t border-white/15">

        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 py-5 text-center sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">

          {/* COPYRIGHT */}

          <p className="text-[10px] uppercase tracking-[0.13em] text-white/35">
            © {currentYear} The Next Angle. All rights reserved.
          </p>

          {/* TAGLINE */}

          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/40">
            See The Story Differently
          </p>

          {/* BOTTOM LINKS */}

          <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] uppercase tracking-[0.12em] text-white/35 sm:justify-end">

            <Link
              href="/privacy-policy"
              className="transition-colors duration-200 hover:text-[#E10600]"
            >
              Privacy
            </Link>

            <span className="text-[#E10600]">
              |
            </span>

            <Link
              href="/terms"
              className="transition-colors duration-200 hover:text-[#E10600]"
            >
              Terms
            </Link>

            <span className="text-[#E10600]">
              |
            </span>

            <Link
              href="/contact"
              className="transition-colors duration-200 hover:text-[#E10600]"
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
   Lightweight inline SVGs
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
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.4L2.8 2h6.4l4.4 5.8L18.9 2Zm-1.1 17.9h1.7L8.3 4H6.5l11.3 15.9Z" />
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