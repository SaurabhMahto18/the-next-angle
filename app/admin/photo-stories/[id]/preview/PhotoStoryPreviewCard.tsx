"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  index: number;
  total: number;
  imageUrl: string;
  title: string | null;
  description: string | null;
  credit: string | null;
};

export default function PhotoStoryPreviewCard({
  index,
  total,
  imageUrl,
  title,
  description,
  credit,
}: Props) {
  const descriptionRef =
    useRef<HTMLParagraphElement>(null);

  const [expanded, setExpanded] =
    useState(false);

  const [hasMore, setHasMore] =
    useState(false);

  useEffect(() => {
    const element =
      descriptionRef.current;

    if (!element) {
      return;
    }

    const checkOverflow = () => {
      setHasMore(
        element.scrollHeight >
          element.clientHeight + 2
      );
    };

    checkOverflow();

    window.addEventListener(
      "resize",
      checkOverflow
    );

    return () => {
      window.removeEventListener(
        "resize",
        checkOverflow
      );
    };
  }, [description]);

  return (
    <article className="overflow-hidden border border-black/10 bg-white">

      {/* IMAGE */}

      <div className="relative bg-black">

        <img
          src={imageUrl}
          alt={
            title ||
            `Photo ${index + 1}`
          }
          className="block h-auto w-full object-cover"
        />

        {/* COUNTER */}

        <div className="absolute bottom-0 left-0 bg-black px-3 py-4 text-[11px] font-black text-white">
          {String(index + 1).padStart(2, "0")}
          /
          {total}
        </div>

      </div>

      {/* TEXT */}

      <div className="relative px-7 py-7 sm:px-8 sm:py-8">

        {title && (
          <h2 className="max-w-3xl text-xl font-black leading-7 tracking-[-0.01em] sm:text-2xl">
            {title}
          </h2>
        )}

        {description && (
          <div className="relative mt-3">

            <p
              ref={descriptionRef}
              className={`max-w-3xl text-[15px] leading-7 text-[#333] ${
                !expanded
                  ? "line-clamp-3"
                  : ""
              }`}
            >
              {description}
            </p>

            {/* READ MORE */}

            {hasMore && (
              <button
                type="button"
                onClick={() =>
                  setExpanded(
                    (value) =>
                      !value
                  )
                }
                className="mt-2 text-[9px] font-black uppercase tracking-[0.13em] text-[#F22B2B] hover:text-[#0A0A0A]"
              >
                {expanded
                  ? "Read Less"
                  : "...Read More"}
              </button>
            )}

          </div>
        )}

        {credit && (
          <p className="mt-5 text-[9px] font-medium uppercase tracking-[0.08em] text-[#999]">
            Photo: {credit}
          </p>
        )}

      </div>

    </article>
  );
}