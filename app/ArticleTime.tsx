"use client";

import { useEffect, useState } from "react";

type ArticleTimeProps = {
  publishedAt: string | null;
  showExact?: boolean;
};

function getRelativeTime(
  date: string | null
) {
  if (!date) return "";

  const published =
    new Date(date).getTime();

  const now = Date.now();

  const difference = Math.max(
    0,
    now - published
  );

  const minutes = Math.floor(
    difference / (1000 * 60)
  );

  const hours = Math.floor(
    difference / (1000 * 60 * 60)
  );

  const days = Math.floor(
    difference / (1000 * 60 * 60 * 24)
  );

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} ${
      minutes === 1 ? "min" : "mins"
    } ago`;
  }

  if (hours < 24) {
    return `${hours} ${
      hours === 1 ? "hour" : "hours"
    } ago`;
  }

  if (days < 7) {
    return `${days} ${
      days === 1 ? "day" : "days"
    } ago`;
  }

  return new Date(date).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function getExactTime(
  date: string | null
) {
  if (!date) return "";

  return new Date(date).toLocaleString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }
  );
}

export default function ArticleTime({
  publishedAt,
  showExact = true,
}: ArticleTimeProps) {
  const [relativeTime, setRelativeTime] =
    useState(() =>
      getRelativeTime(publishedAt)
    );

  useEffect(() => {
    function updateTime() {
      setRelativeTime(
        getRelativeTime(publishedAt)
      );
    }

    updateTime();

    const interval = setInterval(
      updateTime,
      60 * 1000
    );

    return () => clearInterval(interval);
  }, [publishedAt]);

  if (!publishedAt) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#666666]">
      {showExact && (
        <>
          <span>
            Posted{" "}
            {getExactTime(publishedAt)}
          </span>

          <span aria-hidden="true">
            ·
          </span>
        </>
      )}

      <span>{relativeTime}</span>
    </div>
  );
}