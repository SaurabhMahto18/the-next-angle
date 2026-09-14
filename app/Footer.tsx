import Link from "next/link";
import Image from "next/image";

import {
  FaInstagram,
  FaYoutube,
  FaFacebookF,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

import {
  FiArrowUpRight,
  FiArrowRight,
  FiMail,
} from "react-icons/fi";

/* =========================================================
   CATEGORY LINKS

   Future mein category add karni ho toh yahin add karein.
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

   Future mein Latest, Trending, Most Read etc. yahan add karein.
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
   IMPORTANT PAGES

   Future mein new pages add karne ho toh yahan add karein.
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
    label: "Editorial Policy",
    href: "/editorial-policy",
  },
  {
    label: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    label: "Terms & Conditions",
    href: "/terms-and-conditions",
  },
  {
    label: "Disclaimer",
    href: "/disclaimer",
  },
];

/* =========================================================
   SOCIAL LINKS

   Apne actual social media URLs yahan update karein.
========================================================= */

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/thenextangle.in/",
    icon: FaInstagram,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@thenextanglenews",
    icon: FaYoutube,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61594060691938",
    icon: FaFacebookF,
  },
  {
    label: "X",
    href: "https://x.com/thenextangle",
    icon: FaXTwitter,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/the-next-angle",
    icon: FaLinkedinIn,
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#0A0A0A] text-[#F8F6F2]">
      {/* =====================================================
          MAIN FOOTER CONTENT
      ====================================================== */}

      <div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-8 lg:py-14">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_1.25fr_1fr_1fr] lg:gap-12">
          {/* =================================================
              BRAND + DESCRIPTION + NEWSLETTER
          ================================================== */}

          <div className="min-w-0">
            {/* Brand Logo */}
            <Link
              href="/"
              aria-label="The Next Angle homepage"
              className="group inline-block"
            >
              <div className="relative inline-block">
                <Image
                  src="/logo/logo-white.svg"
                  alt="The Next Angle"
                  width={220}
                  height={80}
                  priority
                  className="h-auto w-[180px] object-contain sm:w-[220px]"
                />

              </div>
            </Link>

            {/* Tagline */}
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E10600]">
              See The Story Differently
            </p>

            {/* Short Description */}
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

            <ul className="grid grid-cols-2 gap-x-5 gap-y-3.5 sm:grid-cols-2">
              {categoryLinks.map((link) => (
                <li key={link.href} className="min-w-0">
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-white/70 transition-colors duration-200 hover:text-white"
                  >
                    <span className="h-px w-0 shrink-0 bg-[#E10600] transition-all duration-300 group-hover:w-3" />

                    <span className="transition-colors duration-200 group-hover:text-white">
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

                    <span>{link.label}</span>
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

                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>

            {/* About Button */}
            <Link
              href="/about"
              className="group mt-7 inline-flex items-center gap-2 border-b border-white/25 pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:border-[#E10600] hover:text-[#E10600]"
            >
              About Us

              <FiArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      

      {/* =====================================================
          CONTACT + SOCIAL MEDIA
      ====================================================== */}

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-7 px-6 py-7 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          {/* Contact */}
          <div className="flex items-start gap-3">
            <FiMail className="mt-1 h-5 w-5 shrink-0 text-[#E10600]" />

            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/45">
                Get In Touch
              </p>

              <a
                href="mailto:contact@thenextangle.in"
                className="mt-2 block text-sm text-white/80 transition-colors hover:text-[#E10600]"
              >
                contact@thenextangle.in
              </a>
            </div>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3">
            {socialLinks.map((social) => {
              const Icon = social.icon;

              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="group flex h-11 w-11 items-center justify-center border border-white/20 text-white/65 transition-all duration-300 hover:border-[#E10600] hover:bg-[#E10600] hover:text-white"
                >
                  <Icon className="h-[18px] w-[18px] transition-transform duration-300 group-hover:scale-110" />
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
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-6 py-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left lg:px-8">
          {/* Copyright */}
          <p className="text-[10px] uppercase tracking-[0.13em] text-white/35">
            © {currentYear} The Next Angle. All rights reserved.
          </p>

          {/* Tagline */}
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/40">
            See The Story Differently
          </p>

          {/* Bottom Links */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] uppercase tracking-[0.12em] text-white/35 sm:justify-end">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#E10600]"
            >
              Privacy
            </Link>

            <span className="text-[#E10600]">|</span>

            <Link
              href="/terms-and-conditions"
              className="transition-colors hover:text-[#E10600]"
            >
              Terms
            </Link>

            <span className="text-[#E10600]">|</span>

            <Link
              href="/contact"
              className="transition-colors hover:text-[#E10600]"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}