type ArticleTimeProps = {
  publishedAt: string | null;
  showExact?: boolean;
};

function getRelativeTime(date: string | null) {
  if (!date) return "";

  const diff = Date.now() - new Date(date).getTime();

  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 1) return "Just now";
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  }

  const weeks = Math.floor(days / 7);

  if (weeks < 4) {
    return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return `${months} ${months === 1 ? "month" : "months"} ago`;
  }

  const years = Math.floor(days / 365);

  return `${years} ${years === 1 ? "year" : "years"} ago`;
}

function getExactTime(date: string | null) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

export default function ArticleTime({
  publishedAt,
  showExact = true,
}: ArticleTimeProps) {
  if (!publishedAt) return null;

  return (
    <time
      dateTime={publishedAt}
      className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#666666]"
    >
      {showExact && (
        <>
          <span>Posted {getExactTime(publishedAt)}</span>
          <span aria-hidden="true">·</span>
        </>
      )}

      <span>{getRelativeTime(publishedAt)}</span>
    </time>
  );
}