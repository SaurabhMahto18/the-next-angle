
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[calc(100svh-70px)] bg-[#F7F6F0] text-[#171717]">
      <div className="mx-auto flex min-h-[calc(100svh-70px)] max-w-[1340px] flex-col px-5 sm:px-8 lg:px-10">

    

        {/* 404 content */}
        <section className="flex flex-1 flex-col justify-center py-14 sm:py-20 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">

            <div>
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-8 bg-[#D52B2B]" />
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#D52B2B]">
                  Error / 404
                </p>
              </div>

              <h1 className="mt-7 font-serif text-[clamp(5.5rem,17vw,13rem)] font-black leading-[0.76] tracking-[-0.09em]">
                LOST
                <br />
                <span className="text-[#D52B2B]">ANGLE.</span>
              </h1>

              <div className="mt-9 max-w-lg border-l-[3px] border-[#D52B2B] pl-5 sm:mt-12 sm:pl-6">
                <h2 className="text-xl font-bold tracking-[-0.04em] sm:text-2xl">
                  This story took an unexpected turn.
                </h2>
                <p className="mt-3 text-[12px] leading-6 text-black/55 sm:text-sm sm:leading-7">
                  The page you're looking for doesn't exist, may have moved,
                  or the link might be incorrect. But there's always another
                  angle to explore.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 sm:mt-10">
                <Link
                  href="/"
                  className="inline-flex min-h-12 items-center gap-3 bg-[#171717] px-6 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#D52B2B]"
                >
                  <ArrowLeft size={15} />
                  Back to homepage
                </Link>

                <Link
                  href="/latest"
                  className="inline-flex min-h-12 items-center gap-3 border border-black/20 bg-transparent px-6 text-[9px] font-extrabold uppercase tracking-[0.14em] transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
                >
                  Latest stories
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>

            {/* Editorial side panel */}
            <aside className="relative overflow-hidden border-t-[4px] border-[#D52B2B] bg-[#171717] px-6 py-8 text-white sm:px-9 sm:py-10 lg:min-h-[390px] lg:flex lg:flex-col lg:justify-between">
              <div className="absolute -right-5 -top-12 select-none font-serif text-[220px] font-black leading-none text-white/[0.035]">
                404
              </div>

              <div className="relative">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#E13A3A]">
                  The Next Angle
                </p>
                <h3 className="mt-5 max-w-sm font-serif text-[32px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[42px]">
                  Every story has another side.
                </h3>
                <p className="mt-4 max-w-sm text-[12px] leading-6 text-white/55 sm:text-[13px]">
                  Don't stop here. Explore the latest reporting, discover
                  new perspectives and see the story differently.
                </p>
              </div>

              <div className="relative mt-9 border-t border-white/15 pt-5">
                <Link
                  href="/trending"
                  className="flex items-center justify-between gap-4 text-[10px] font-extrabold uppercase tracking-[0.15em] transition-colors hover:text-[#F04444]"
                >
                  Explore trending stories
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </aside>

          </div>
        </section>

        {/* Footer strip */}
        <footer className="flex flex-col gap-2 border-t border-black/15 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-black/40">
            The Next Angle / See The Story Differently
          </p>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-black/55 transition-colors hover:text-[#D52B2B]"
          >
            <Search size={13} />
            Search stories
          </Link>
        </footer>

      </div>
    </main>
  );
}
