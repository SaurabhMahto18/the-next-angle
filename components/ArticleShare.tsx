"use client";

import { useState } from "react";

interface ArticleShareProps {
  title: string;
  url: string;
}

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-[15px] w-[15px] fill-current"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.657l-5.214-6.817-5.964 6.817H1.684l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-[15px] w-[15px] fill-current"
    >
      <path d="M13.5 21v-8h2.75l.5-3h-3.25V8.05c0-.87.24-1.55 1.58-1.55H17V3.82c-.34-.04-1.5-.15-2.7-.15-2.67 0-4.5 1.63-4.5 4.63V10H7v3h2.8v8z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-[15px] w-[15px] fill-current"
    >
      <path d="M6.5 8.25A1.75 1.75 0 1 1 6.5 4.75a1.75 1.75 0 0 1 0 3.5M5 9.5h3v9H5zm4.5 0h2.88v1.23h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.6v4.73h-3v-4.2c0-1 0-2.28-1.39-2.28-1.39 0-1.6 1.08-1.6 2.2v4.28h-3z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-[17px] w-[17px] fill-current"
    >
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.09 0C5.54 0 .21 5.32.21 11.88c0 2.09.55 4.13 1.6 5.93L.1 24l6.33-1.66a11.86 11.86 0 0 0 5.66 1.44h.01c6.55 0 11.89-5.33 11.89-11.88 0-3.17-1.23-6.15-3.47-8.42M12.1 21.82h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.67-.23-.38a9.86 9.86 0 0 1-1.5-5.29C2.21 6.44 6.64 2 12.09 2a9.82 9.82 0 0 1 6.99 2.9 9.87 9.87 0 0 1 2.91 7c0 5.45-4.44 9.92-9.89 9.92m5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 fill-none stroke-current stroke-2"
    >
      <circle cx="18" cy="5" r="2" />
      <circle cx="6" cy="12" r="2" />
      <circle cx="18" cy="19" r="2" />
      <path d="m8 11 8-5M8 13l8 5" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 fill-none stroke-current stroke-2"
    >
      <rect x="9" y="9" width="11" height="11" rx="1" />
      <path d="M15 9V5H4a1 1 0 0 0-1 1v11h6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 fill-none stroke-current stroke-2"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export default function ArticleShare({
  title,
  url,
}: ArticleShareProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
    }
  };

  const shareArticle = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Read this story on The Next Angle: ${title}`,
          url,
        });

        setShared(true);

        window.setTimeout(() => {
          setShared(false);
        }, 2000);
      } catch {
        // User closed the share menu.
      }

      return;
    }

    await copyLink();
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium text-[#666666]">
        Share this story
      </span>

      <div className="flex items-center gap-2">
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          className="flex h-9 w-9 items-center justify-center border border-black/10 text-[#666666] transition hover:border-black hover:bg-black hover:text-white"
        >
          <XIcon />
        </a>

        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          className="flex h-9 w-9 items-center justify-center border border-black/10 text-[#666666] transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
        >
          <FacebookIcon />
        </a>

        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          className="flex h-9 w-9 items-center justify-center border border-black/10 text-[#666666] transition hover:border-blue-700 hover:bg-blue-700 hover:text-white"
        >
          <LinkedInIcon />
        </a>

        <a
          href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
            `${title}\n\n${url}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp"
          className="flex h-9 w-9 items-center justify-center border border-black/10 text-[#666666] transition hover:border-green-600 hover:bg-green-600 hover:text-white"
        >
          <WhatsAppIcon />
        </a>

        <button
          type="button"
          onClick={shareArticle}
          aria-label="Share article"
          className="flex h-9 w-9 items-center justify-center border border-black/10 text-[#666666] transition hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white"
        >
          <ShareIcon />
        </button>

        <button
          type="button"
          onClick={copyLink}
          aria-label="Copy article link"
          className="flex h-9 w-9 items-center justify-center border border-black/10 text-[#666666] transition hover:border-black hover:bg-black hover:text-white"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>

      {copied && (
        <span className="text-xs font-medium text-emerald-600">
          Link copied
        </span>
      )}

      {shared && (
        <span className="text-xs font-medium text-emerald-600">
          Shared successfully
        </span>
      )}
    </div>
  );
}