import Link from "next/link";

const categories = [
  { label: "AI & Technology", href: "/category/ai-technology" },
  { label: "Business", href: "/category/business" },
  { label: "Career", href: "/category/career" },
  { label: "Science", href: "/category/science" },
  { label: "Culture", href: "/category/culture" },
  { label: "History", href: "/category/history" },
  { label: "Ideas", href: "/category/ideas" },
];

export default function Footer() {
  return (
    <footer className="bg-[#0A0A0A] text-white">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">

        {/* Main footer */}
        <div className="grid gap-12 border-b border-white/15 py-14 sm:py-16 lg:grid-cols-[1.2fr_1fr_1fr] lg:py-20">

          {/* Brand */}
          <div>
            <Link
              href="/"
              className="inline-block text-2xl font-black tracking-[-0.04em]"
            >
              the next <span className="text-white">angle<span className="text-[#F22B2B]">.</span></span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-6 text-white/55">
              Stories, ideas and perspectives that help you see the story
              differently.
            </p>

            <p className="mt-8 text-[9px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
              See the story differently
            </p>
          </div>

          {/* Explore */}
          <div>
            <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">
              Explore
            </p>

            <div className="grid gap-3">
              {categories.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  className="w-fit text-sm text-white/70 transition-colors hover:text-[#F22B2B]"
                >
                  {category.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Company / Editorial */}
          <div>
            <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">
              The Next Angle
            </p>

            <div className="grid gap-3">
              <Link
                href="/about"
                className="w-fit text-sm text-white/70 transition-colors hover:text-[#F22B2B]"
              >
                About
              </Link>

              <Link
                href="/editorial-standards"
                className="w-fit text-sm text-white/70 transition-colors hover:text-[#F22B2B]"
              >
                Editorial Standards
              </Link>

              <Link
                href="/newsletter"
                className="w-fit text-sm text-white/70 transition-colors hover:text-[#F22B2B]"
              >
                Newsletter
              </Link>

              <Link
                href="/search"
                className="w-fit text-sm text-white/70 transition-colors hover:text-[#F22B2B]"
              >
                Search
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
            © {new Date().getFullYear()} The Next Angle. All rights reserved.
          </p>

          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-white"
            >
              Privacy
            </Link>

            <Link
              href="/terms"
              className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-white"
            >
              Terms
            </Link>
          </div>

        </div>
      </div>
    </footer>
  );
}