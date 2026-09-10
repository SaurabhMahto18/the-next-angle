"use client";

import Image from "next/image";
import { useState } from "react";

type ArticleCoverProps = {
  src: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

export default function ArticleCover({
  src,
  alt,
  sizes = "100vw",
  priority = false,
  className = "",
}: ArticleCoverProps) {
  const [hasError, setHasError] = useState(false);

  const showFallback = !src || hasError;

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#E8E5DE] ${className}`}
    >
      {showFallback ? (
        <div className="flex h-full min-h-[220px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-3 h-px w-10 bg-[#F22B2B]" />

            <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#999]">
              The Next Angle
            </p>
          </div>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setHasError(true)}
          className="object-cover"
        />
      )}
    </div>
  );
}