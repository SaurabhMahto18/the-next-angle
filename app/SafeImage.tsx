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
    ? "bg-[#2A2A2A] text-white/80"
    : "bg-[#EAE7E0] text-[#3F3F3F]";

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || "Image unavailable"}
        className={`absolute inset-0 flex items-center justify-center ${fallbackClass}`}
      >
        <span className="px-3 text-center text-[10px] font-bold uppercase tracking-[0.16em]">
          The Next Angle
        </span>
      </div>
    );
  }

  return (
    <Image
      key={src}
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