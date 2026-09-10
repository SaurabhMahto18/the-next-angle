"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ArticleViewTracker({
  articleId,
}: {
  articleId: string;
}) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;

    tracked.current = true;

    const trackView = async () => {
      const supabase = createClient();

      const { error } = await supabase.rpc(
        "increment_article_views",
        {
          article_id: articleId,
        }
      );

      if (error) {
        console.error("Failed to track article view:", error);
      }
    };

    trackView();
  }, [articleId]);

  return null;
}