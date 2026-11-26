
"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type SafeImageProps = Omit<ImageProps, "src"> & {
  src: string | null;
  dark?: boolean;
};

export default function SafeImage({
  src,
  alt,
  dark = false,
  className = "",
  onError,
  ...props
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  const fallbackClass = dark
    ? "bg-white/10 text-white/25"
    : "bg-[#E8E5DE] text-black/25";

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || "Image unavailable"}
        className={`absolute inset-0 flex items-center justify-center ${fallbackClass}`}
      >
        <span className="px-3 text-center text-[8px] font-black uppercase tracking-[0.14em]">
          The Next Angle
        </span>
      </div>
    );
  }

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      className={className}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}
