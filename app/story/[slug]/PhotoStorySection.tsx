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

  const description = photo.description?.trim() || photo.caption?.trim() || "";
  const photoNumber = String(index + 1).padStart(2, "0");
  const totalNumber = String(total).padStart(2, "0");

  useEffect(() => {
    const element = descriptionRef.current;

    if (!element || !description) {
      setHasMore(false);
      return;
    }

    const checkOverflow = () => {
      setHasMore(
        expanded || element.scrollHeight > element.clientHeight + 2,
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

  return (
    <article className="group overflow-hidden border border-[#24262B]/10 bg-white">
      {/* Image */}
      <figure className="m-0">
        <div className="relative w-full overflow-hidden bg-[#EDEAE0]">
          <Image
            src={photo.image_url}
            alt={photo.title || description || `Photo ${index + 1}`}
            width={1600}
            height={1000}
            unoptimized
            sizes="(max-width: 768px) 100vw, 760px"
            className="block h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
          />
          <div className="absolute bottom-0 left-0 flex items-center gap-1.5 bg-[#24262B] px-3.5 py-2.5 text-white">
            <span className="text-[10px] font-bold tabular-nums tracking-[0.12em]">
              {photoNumber}
            </span>
            <span className="text-[10px] text-white/45">/</span>
            <span className="text-[10px] font-medium tabular-nums text-white/65">
              {totalNumber}
            </span>
          </div>
        </div>
      </figure>

      {/* Caption and context */}
      {(photo.title || description || photo.credit) && (
        <div className="px-5 py-5 sm:px-7 sm:py-6">
          {photo.title && (
            <h3 className="max-w-[680px] font-serif text-[21px] font-semibold leading-[1.22] tracking-[-0.025em] text-[#24262B] sm:text-[24px]">
              {photo.title}
            </h3>
          )}

          {description && (
            <div className={photo.title ? "mt-3" : ""}>
              <p
                ref={descriptionRef}
                className={`max-w-[680px] text-[14px] leading-[1.8] text-[#555750] sm:text-[15px] sm:leading-[1.85] ${
                  expanded ? "" : "line-clamp-4"
                }`}
              >
                {description}
              </p>

              {hasMore && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((value) => !value)}
                  className="mt-3 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#D52B2B] transition-colors hover:text-[#24262B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D52B2B]"
                >
                  {expanded ? "Show less" : "Read more"}
                  <span aria-hidden="true">{expanded ? "−" : "+"}</span>
                </button>
              )}
            </div>
          )}

          {photo.credit && (
            <p className="mt-5 border-t border-[#24262B]/10 pt-3 text-[9px] font-medium uppercase tracking-[0.12em] text-[#85857E]">
              Photograph: {photo.credit}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default function PhotoStorySection({
  story,
}: {
  story: PhotoStoryData;
}) {
  const photos = [...story.items].sort((a, b) => a.sort_order - b.sort_order);

  if (!photos.length) return null;

  return (
    <section className="my-12 sm:my-14" aria-labelledby="photo-story-heading">
      <header className="flex items-end justify-between gap-4 border-t border-[#24262B] pt-4">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.19em] text-[#D52B2B]">
            The visual report
          </p>
          <h2
            id="photo-story-heading"
            className="mt-2 font-serif text-[28px] font-semibold leading-[1.05] tracking-[-0.035em] text-[#24262B] sm:text-[34px]"
          >
            The story in pictures
          </h2>
        </div>

        <span className="shrink-0 pb-1 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#77776F]">
          {photos.length} {photos.length === 1 ? "photograph" : "photographs"}
        </span>
      </header>

      <div className="mt-6 space-y-6 sm:mt-8 sm:space-y-8">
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
