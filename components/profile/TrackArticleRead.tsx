
"use client";

import { useEffect, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";

type TrackArticleReadProps = {
  articleId: string;
};

export default function TrackArticleRead({
  articleId,
}: TrackArticleReadProps) {
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let active = true;

    async function trackArticle() {
      if (!articleId) return;

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active || authError || !user) return;

      const { error } = await supabase
        .from("reading_history")
        .upsert(
          {
            user_id: user.id,
            article_id: articleId,
            read_at: new Date().toISOString(),
          },
          {
            onConflict: "user_id,article_id",
          }
        );

      if (error) {
        console.error("Reading history error:", error);
      }
    }

    trackArticle();

    return () => {
      active = false;
    };
  }, [articleId, supabase]);

  return null;
}
