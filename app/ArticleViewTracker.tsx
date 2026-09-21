"use client";

import { useEffect, useRef } from "react";

export default function ArticleViewTracker({
  articleId,
}: {
  articleId: string;
}) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;

    tracked.current = true;

    fetch("/api/articles/view", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        articleId,
      }),
      keepalive: true,
    }).catch((error) => {
      console.error("Failed to track article view:", error);
    });
  }, [articleId]);

  return null;
}