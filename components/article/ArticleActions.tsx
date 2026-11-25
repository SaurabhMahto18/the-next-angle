
"use client";

import BookmarkButton from "@/components/profile/BookmarkButton";
import TrackArticleRead from "@/components/profile/TrackArticleRead";

type ArticleActionsProps = {
  articleId: string;
};

export default function ArticleActions({
  articleId,
}: ArticleActionsProps) {
  return (
    <div className="my-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#D9DCE1] py-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D52B2B]">
          The Next Angle
        </p>
        <p className="mt-1 text-sm font-semibold text-[#24262B]">
          Save this story for later.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <TrackArticleRead articleId={articleId} />
        <BookmarkButton articleId={articleId} />
      </div>
    </div>
  );
}
