
"use client";

import dynamic from "next/dynamic";

type Edition = {
  title: string;
  slug: string;
  description: string | null;
  city: string | null;
  editionDate: string;
  pageCount: number;
  pdfUrl: string;
};

type EditionOption = {
  title: string;
  slug: string;
  city: string | null;
  editionDate: string;
};

const EpaperViewerContent = dynamic(
  () => import("./EpaperViewerContent"),
  {
    ssr: false,
    loading: () => (
      <main className="flex min-h-screen items-center justify-center bg-[#dedfe1]">
        <div className="w-full max-w-sm border border-black/10 bg-white p-6 text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin border-2 border-black/15 border-t-[#c62828]" />

          <p className="text-xs font-bold text-black/60">
            Loading newspaper...
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Preparing your digital edition
          </p>
        </div>
      </main>
    ),
  }
);

export default function EpaperViewer({
  edition,
  availableEditions,
}: {
  edition: Edition;
  availableEditions: EditionOption[];
}) {
  return (
    <EpaperViewerContent
      edition={edition}
      availableEditions={availableEditions}
    />
  );
}
