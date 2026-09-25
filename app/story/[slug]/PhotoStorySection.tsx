"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type PhotoStoryItem = {
  id: string;
  image_url: string;
  title?: string | null;
  description?: string | null;
  caption?: string | null;
  credit?: string | null;
  sort_order: number;
};

type PhotoStoryData = {
  id: string;
  article_id: string;
  items: PhotoStoryItem[];
};

function PhotoStoryCard({
  photo,
  index,
  total,
}: {
  photo: PhotoStoryItem;
  index: number;
  total: number;
}) {
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  const [expanded, setExpanded] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const description =
    photo.description?.trim() ||
    photo.caption?.trim() ||
    "";

  useEffect(() => {
    if (!descriptionRef.current || !description) {
      setHasMore(false);
      return;
    }

    const element = descriptionRef.current;

    const checkOverflow = () => {
      if (expanded) {
        setHasMore(true);
        return;
      }

      setHasMore(
        element.scrollHeight > element.clientHeight + 2
      );
    };

    const timeout = window.setTimeout(checkOverflow, 50);

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(element);

    return () => {
      window.clearTimeout(timeout);
      observer.disconnect();
    };
  }, [description, expanded]);

  const photoNumber = String(index + 1).padStart(2, "0");
  const totalNumber = String(total).padStart(2, "0");

  return (
    <article className="overflow-hidden border border-black/10 bg-white">
      {/* IMAGE */}
      <div className="relative w-full bg-black">
        <Image
          src={photo.image_url}
          alt={
            photo.title ||
            description ||
            `Photo ${index + 1}`
          }
          width={1600}
          height={1000}
          sizes="(max-width: 768px) 100vw, 760px"
          className="block h-auto w-full object-cover"
        />

        {/* PHOTO NUMBER */}
        <div className="absolute bottom-0 left-0 bg-[#0A0A0A] px-4 py-3 text-white">
          <span className="text-[10px] font-black tracking-[0.12em]">
            {photoNumber}
          </span>

          <span className="mx-1 text-white/40">
            /
          </span>

          <span className="text-[10px] font-bold text-white/60">
            {totalNumber}
          </span>
        </div>
      </div>

      {/* CONTENT */}
      <div className="px-6 py-6 sm:px-8 sm:py-7">
        {/* TITLE */}
        {photo.title && (
          <h3 className="text-[20px] font-black leading-[1.15] tracking-[-0.025em] text-[#0A0A0A] sm:text-[25px]">
            {photo.title}
          </h3>
        )}

        {/* DESCRIPTION */}
        {description && (
          <div className={photo.title ? "mt-3" : ""}>
            <p
              ref={descriptionRef}
              className={`max-w-[680px] text-[15px] leading-[1.7] text-black/70 sm:text-[16px] sm:leading-[1.75] ${
                !expanded ? "line-clamp-4" : ""
              }`}
            >
              {description}
            </p>

            {/* VIEW MORE / VIEW LESS */}
            {hasMore && (
              <button
                type="button"
                onClick={() =>
                  setExpanded((value) => !value)
                }
                className="mt-3 text-[9px] font-black uppercase tracking-[0.15em] text-[#F22B2B] transition-colors hover:text-black"
              >
                {expanded ? "View Less" : "View More"}
              </button>
            )}
          </div>
        )}

        {/* CREDIT */}
        {photo.credit && (
          <p className="mt-5 text-[8px] font-medium uppercase tracking-[0.1em] text-black/40">
            Photo: {photo.credit}
          </p>
        )}
      </div>
    </article>
  );
}

export default function PhotoStorySection({
  story,
}: {
  story: PhotoStoryData;
}) {
  const photos = [...story.items].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  if (!photos.length) {
    return null;
  }

  return (
    <section className="mt-12 sm:mt-16">
      {/* SECTION HEADER */}
      <div className="border-t-2 border-black pt-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
              Photo Story
            </p>

            <h2 className="mt-2 text-[26px] font-black leading-none tracking-[-0.04em] sm:text-[34px]">
              In Pictures
            </h2>
          </div>

          <span className="shrink-0 text-[9px] font-bold uppercase tracking-[0.14em] text-black/40">
            {photos.length}{" "}
            {photos.length === 1 ? "Photo" : "Photos"}
          </span>
        </div>
      </div>

      {/* PHOTO CARDS */}
      <div className="mt-8 space-y-8 sm:mt-10 sm:space-y-10">
        {photos.map((photo, index) => (
          <PhotoStoryCard
            key={photo.id}
            photo={photo}
            index={index}
            total={photos.length}
          />
        ))}
      </div>
    </section>
  );
}