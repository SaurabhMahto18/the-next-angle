"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Images } from "lucide-react";

type Slide = {
  id: string;
  image_url: string;
};

export default function VisualStoryCoverCarousel({
  slides,
  title,
}: {
  slides: Slide[];
  title: string;
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const interval = window.setInterval(() => {
      setCurrent((previous) => {
        return (previous + 1) % slides.length;
      });
    }, 3000);

    return () => {
      window.clearInterval(interval);
    };
  }, [slides.length]);

  /* =======================================================
     NO SLIDES
  ======================================================= */

  if (slides.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-[#111]">

        <div className="text-center">

          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-white/10">

            <Images className="h-5 w-5 text-white/20" />

          </div>

          <p className="mt-3 text-[8px] font-black uppercase tracking-[0.14em] text-white/30">
            No Slides
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#111]">

      {/* =================================================
          SLIDES
      ================================================= */}

      {slides.map((slide, index) => (

        <div
          key={slide.id}
          className={[
            "absolute inset-0",
            "transition-opacity duration-700 ease-in-out",
            index === current
              ? "opacity-100"
              : "opacity-0",
          ].join(" ")}
        >

          <Image
            src={slide.image_url}
            alt={`${title} — Slide ${index + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover"
            priority={index === 0}
          />

        </div>

      ))}

      {/* =================================================
          GRADIENT
      ================================================= */}

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-black/10" />

      {/* =================================================
          STORY TYPE
      ================================================= */}

      <div className="absolute left-4 top-4 z-20">

        <span className="bg-[#F22B2B] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.14em] text-white">
          Visual Story
        </span>

      </div>

      {/* =================================================
          SLIDE COUNTER
      ================================================= */}

      <div className="absolute right-4 top-4 z-20">

        <span className="bg-[#0A0A0A]/90 px-2.5 py-1.5 text-[9px] font-black tracking-[0.1em] text-white">

          {String(
            current + 1
          ).padStart(2, "0")}

          <span className="mx-1 text-white/40">
            /
          </span>

          {String(
            slides.length
          ).padStart(2, "0")}

        </span>

      </div>

      {/* =================================================
          BOTTOM INFO
      ================================================= */}

      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-end justify-between gap-4">

        <span className="text-[8px] font-black uppercase tracking-[0.14em] text-white">
          Slide{" "}
          {current + 1}
        </span>

        {/* =================================================
            PROGRESS
        ================================================= */}

        <div className="flex max-w-[60%] items-center gap-1">

          {slides.map(
            (slide, index) => (

              <span
                key={slide.id}
                className={[
                  "h-[2px] transition-all duration-500",
                  index === current
                    ? "w-5 bg-white"
                    : "w-2 bg-white/30",
                ].join(" ")}
              />

            )
          )}

        </div>

      </div>

    </div>
  );
}