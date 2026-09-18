"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ArticleContentProps = {
  content: string;
};

export default function ArticleContent({
  content,
}: ArticleContentProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="w-full">
      {/* =================================================
          ARTICLE CONTENT
      ================================================== */}

      <div
        className={`relative overflow-hidden ${
          expanded ? "max-h-none" : "max-h-[650px]"
        }`}
      >
        <div
          className="
            prose
            prose-neutral
            max-w-none

            prose-headings:font-bold
            prose-headings:tracking-[-0.02em]
            prose-headings:text-black

            prose-p:text-[16px]
            prose-p:leading-[1.8]
            prose-p:text-black/85

            prose-a:text-[#F22B2B]
            prose-a:no-underline
            hover:prose-a:underline

            prose-strong:text-black

            prose-img:w-full
            prose-img:object-cover

            prose-blockquote:border-l-2
            prose-blockquote:border-[#F22B2B]
            prose-blockquote:text-black/70

            prose-li:text-black/85

            sm:prose-p:text-[17px]
            sm:prose-p:leading-[1.85]
          "
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
          >
            {content}
          </ReactMarkdown>
        </div>

        {/* =================================================
            FADE OVERLAY
        ================================================== */}

        {!expanded && (
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#F7F5F0] via-[#F7F5F0]/90 to-transparent" />
        )}
      </div>

      {/* =================================================
          READ FULL STORY
      ================================================== */}

      {!expanded && (
        <div className="mt-2 border-t border-black/15 pt-5">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="group inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.14em] text-black transition-colors hover:text-[#F22B2B]"
          >
            <span>
              Read Full Story
            </span>

            <span className="text-[16px] transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      )}

      {/* =================================================
          SHOW LESS
      ================================================== */}

      {expanded && (
        <div className="mt-8 border-t border-black/15 pt-5">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-black/50 transition-colors hover:text-[#F22B2B]"
          >
            <span>
              Show Less
            </span>

            <span className="transition-transform duration-300 group-hover:-translate-y-0.5">
              ↑
            </span>
          </button>
        </div>
      )}
    </div>
  );
}