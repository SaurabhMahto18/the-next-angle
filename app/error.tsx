"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col justify-between px-5 py-8 sm:px-8 lg:px-10">

        <header className="border-b border-[#0A0A0A]/15 pb-5">
          <Link
            href="/"
            className="text-lg font-black tracking-[-0.04em] transition-colors hover:text-[#F22B2B]"
          >
            the next <span>angle<span className="text-[clamp(1.5rem,2vw,1rem)] text-[#F22B2B] font-red">.</span></span>
          </Link>
        </header>

        <section className="py-20">

          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
            Something went wrong
          </p>

          <h1 className="mt-5 max-w-4xl text-[clamp(4rem,12vw,10rem)] font-black leading-[0.8] tracking-[-0.08em]">
            Wrong
            <br />
            angle<span className="text-[clamp(4rem,12vw,10rem)] text-[#F22B2B] font-red">.</span>
          </h1>

          <div className="mt-10 max-w-xl border-l-2 border-[#F22B2B] pl-5">
            <p className="text-lg font-medium leading-7 text-[#555]">
              Something unexpected happened while loading
              this page. Try again, or head back to the
              publication.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">

            <button
              onClick={() => reset()}
              className="bg-[#0A0A0A] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#F22B2B]"
            >
              Try again
            </button>

            <Link
              href="/"
              className="border border-[#0A0A0A]/20 bg-white px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
            >
              Back to home
            </Link>

          </div>

        </section>

        <footer className="border-t border-[#0A0A0A]/15 pt-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
            See the story differently
          </p>
        </footer>

      </div>
    </main>
  );
}