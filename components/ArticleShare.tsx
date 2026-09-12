"use client";

import { useEffect, useState } from "react";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaXTwitter,
  FaWhatsapp,
} from "react-icons/fa6";
import { FiCopy, FiCheck, FiShare2 } from "react-icons/fi";

interface ArticleShareProps {
  title: string;
  slug: string;
}

export default function ArticleShare({
  title,
  slug,
}: ArticleShareProps) {
  const [articleUrl, setArticleUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setArticleUrl(
      `${window.location.origin}/story/${encodeURIComponent(slug)}`
    );
  }, [slug]);

  const encodedUrl = encodeURIComponent(articleUrl);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    if (!articleUrl) return;

    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
    }
  };

  const shareArticle = async () => {
    if (!articleUrl) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Read this story on The Next Angle: ${title}`,
          url: articleUrl,
        });

        setShared(true);

        setTimeout(() => {
          setShared(false);
        }, 2000);
      } catch (error) {
        // User closed the share menu
        console.log("Share cancelled");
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
        {/* X / Twitter */}
        <a
          href={
            articleUrl
              ? `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`
              : "#"
          }
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          onClick={(event) => {
            if (!articleUrl) event.preventDefault();
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#666666] transition hover:border-black hover:bg-black hover:text-white"
        >
          <FaXTwitter size={15} />
        </a>

        {/* Facebook */}
        <a
          href={
            articleUrl
              ? `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
              : "#"
          }
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          onClick={(event) => {
            if (!articleUrl) event.preventDefault();
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#666666] transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
        >
          <FaFacebookF size={15} />
        </a>

        {/* LinkedIn */}
        <a
          href={
            articleUrl
              ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
              : "#"
          }
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          onClick={(event) => {
            if (!articleUrl) event.preventDefault();
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#666666] transition hover:border-blue-700 hover:bg-blue-700 hover:text-white"
        >
          <FaLinkedinIn size={15} />
        </a>

        {/* WhatsApp */}
        <a
          href={
            articleUrl
              ? `https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `${title}\n\n${articleUrl}`
                )}`
              : "#"
          }
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp"
          onClick={(event) => {
            if (!articleUrl) event.preventDefault();
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#666666] transition hover:border-green-600 hover:bg-green-600 hover:text-white"
        >
          <FaWhatsapp size={17} />
        </a>

        {/* Native Share */}
        <button
          type="button"
          onClick={shareArticle}
          disabled={!articleUrl}
          aria-label="Share article"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#666666] transition hover:border-[#F22B2B] hover:bg-[#F22B2B] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FiShare2 size={16} />
        </button>

        {/* Copy Link */}
        <button
          type="button"
          onClick={copyLink}
          disabled={!articleUrl}
          aria-label="Copy article link"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#666666] transition hover:border-black hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copied ? <FiCheck size={16} /> : <FiCopy size={16} />}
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