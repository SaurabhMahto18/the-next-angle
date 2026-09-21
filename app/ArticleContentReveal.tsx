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
    <div className="w-full">
      <div
        className={`relative overflow-hidden ${
          expanded ? "max-h-none" : "max-h-[650px]"
        }`}
      >
        {children}

        {!expanded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#F7F5F0] via-[#F7F5F0]/90 to-transparent"
          />
        )}
      </div>

      {!expanded && (
        <div className="mt-2 border-t border-black/15 pt-5">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="group inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.14em] text-black transition-colors hover:text-[#F22B2B]"
          >
            <span>Read Full Story</span>

            <span className="text-[16px] transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      )}

      {expanded && (
        <div className="mt-8 border-t border-black/15 pt-5">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-black/50 transition-colors hover:text-[#F22B2B]"
          >
            <span>Show Less</span>

            <span className="transition-transform duration-300 group-hover:-translate-y-0.5">
              ↑
            </span>
          </button>
        </div>
      )}
    </div>
  );
}