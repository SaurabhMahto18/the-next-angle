"use client";

import type { ReactNode } from "react";
import { useState } from "react";

type ArticleContentRevealProps = {
  children: ReactNode;
};

export default function ArticleContentReveal({
  children,
}: ArticleContentRevealProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="w-full">
      <div className="relative">
        <div
          className={
            expanded
              ? "max-h-none"
              : "relative max-h-[320px] overflow-hidden sm:max-h-[380px] lg:max-h-[440px]"
          }
        >
          {children}

          {!expanded && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent via-[#F3F4F6]/85 to-[#F3F4F6]"
            />
          )}
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
          className={[
            "inline-flex min-h-12 items-center justify-center gap-3",
            "border-0 bg-[#D52B2B] px-8 py-3",
            "text-center font-sans text-[11px] font-extrabold uppercase tracking-[0.12em] text-white",
            "shadow-[0_8px_24px_rgba(213,43,43,0.32)]",
            "transition-colors hover:bg-[#B91F27]",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D52B2B]",
            !expanded && "animate-bounce [animation-duration:1.8s]",
            "motion-reduce:animate-none",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span>{expanded ? "Show Less" : "Read Full Story"}</span>
          <span aria-hidden="true">{expanded ? "↑" : "↓"}</span>
        </button>
      </div>
    </section>
  );
}
