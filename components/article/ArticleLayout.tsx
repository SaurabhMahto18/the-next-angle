import Image from "next/image";
import Link from "next/link";
import {
  FiArrowLeft,
  FiCalendar,
  FiFacebook,
  FiInstagram,
  FiLinkedin,
  FiTwitter,
} from "react-icons/fi";

import RelatedReading from "./RelatedReading";

type ArticleLayoutProps = {
  title: string;
  excerpt?: string;
  publishedAt?: string;
  category: string;
  author: string;
  authorRole?: string;
  authorImage?: string;
  featuredImage: string;
  imageCaption?: string;
  children: React.ReactNode;
};

export default function ArticleLayout({
  title,
  excerpt,
  publishedAt,
  category,
  author,
  authorRole = "Writer",
  authorImage = "/images/author-placeholder.jpg",
  featuredImage,
  imageCaption,
  children,
}: ArticleLayoutProps) {
  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date unavailable";

  return (
    <main className="bg-[#f8f7f4] text-[#171717]">
      {/* Back Navigation */}
      <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-red-600"
        >
          <FiArrowLeft />
          Back to home
        </Link>
      </div>

      {/* Article Header */}
      <header className="mx-auto max-w-5xl px-5 pb-10 pt-10 text-center sm:px-8 lg:pt-16">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-red-600">
          {category}
        </p>

        <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-7xl">
          {title}
        </h1>

        {excerpt && (
          <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-gray-600 sm:text-lg">
            {excerpt}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-2">
            <FiCalendar />
            {formattedDate}
          </span>

          <span className="hidden h-4 w-px bg-gray-300 sm:block" />

          <span>
            By{" "}
            <span className="font-semibold text-gray-800">{author}</span>
          </span>
        </div>
      </header>

      {/* Featured Image */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <figure>
          <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-gray-200">
            <Image
              src={featuredImage}
              alt={title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 1200px"
            />
          </div>

          {imageCaption && (
            <figcaption className="mt-3 text-center text-xs italic text-gray-500">
              {imageCaption}
            </figcaption>
          )}
        </figure>
      </section>

      {/* Main Article Area */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[220px_minmax(0,760px)] lg:px-10 lg:py-20">
        {/* Author Sidebar */}
        <aside className="h-fit lg:sticky lg:top-8">
          <div className="flex items-center gap-4 lg:block">
            <div className="relative h-16 w-16 overflow-hidden rounded-full bg-gray-200 lg:h-24 lg:w-24">
              <Image
                src={authorImage}
                alt={author}
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>

            <div className="mt-0 lg:mt-4">
              <p className="text-sm font-bold">{author}</p>
              <p className="mt-1 text-sm text-gray-500">{authorRole}</p>
            </div>
          </div>

          {/* Social Links */}
          <div className="mt-5 flex gap-3">
            <a
              href="#"
              aria-label="Facebook"
              className="rounded-full border border-gray-300 p-2 text-gray-600 transition hover:border-red-600 hover:text-red-600"
            >
              <FiFacebook size={15} />
            </a>

            <a
              href="#"
              aria-label="Twitter"
              className="rounded-full border border-gray-300 p-2 text-gray-600 transition hover:border-red-600 hover:text-red-600"
            >
              <FiTwitter size={15} />
            </a>

            <a
              href="#"
              aria-label="Instagram"
              className="rounded-full border border-gray-300 p-2 text-gray-600 transition hover:border-red-600 hover:text-red-600"
            >
              <FiInstagram size={15} />
            </a>

            <a
              href="#"
              aria-label="LinkedIn"
              className="rounded-full border border-gray-300 p-2 text-gray-600 transition hover:border-red-600 hover:text-red-600"
            >
              <FiLinkedin size={15} />
            </a>
          </div>
        </aside>

        {/* Article Content */}
        <article className="min-w-0">
          <div
            className="
              article-content
              font-serif
              text-lg
              leading-[1.9]
              text-[#292929]

              [&>p:first-child:first-letter]:float-left
              [&>p:first-child:first-letter]:mr-3
              [&>p:first-child:first-letter]:mt-2
              [&>p:first-child:first-letter]:text-7xl
              [&>p:first-child:first-letter]:font-semibold
              [&>p:first-child:first-letter]:leading-[0.8]
              [&>p:first-child:first-letter]:text-red-600

              [&>p]:mb-7
              [&>h2]:mb-5
              [&>h2]:mt-12
              [&>h2]:font-serif
              [&>h2]:text-3xl
              [&>h2]:font-semibold
              [&>h2]:leading-tight

              [&>h3]:mb-4
              [&>h3]:mt-10
              [&>h3]:font-serif
              [&>h3]:text-2xl
              [&>h3]:font-semibold

              [&>blockquote]:my-10
              [&>blockquote]:border-l-4
              [&>blockquote]:border-red-600
              [&>blockquote]:pl-6
              [&>blockquote]:font-serif
              [&>blockquote]:text-2xl
              [&>blockquote]:italic
              [&>blockquote]:leading-relaxed
              [&>blockquote]:text-gray-700

              [&>ul]:mb-7
              [&>ul]:list-disc
              [&>ul]:space-y-2
              [&>ul]:pl-6

              [&>ol]:mb-7
              [&>ol]:list-decimal
              [&>ol]:space-y-2
              [&>ol]:pl-6

              [&>figure]:my-10
              [&>figure>img]:h-auto
              [&>figure>img]:w-full
              [&>figure>img]:rounded-sm
            "
          >
            {children}
          </div>

          {/* Article Footer */}
          <div className="mt-14 border-t border-gray-300 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-gray-500">
                Published by <strong>{author}</strong>
              </p>

              <div className="flex gap-3">
                <a
                  href="#"
                  className="text-sm font-medium text-gray-600 hover:text-red-600"
                >
                  Share on Facebook
                </a>

                <a
                  href="#"
                  className="text-sm font-medium text-gray-600 hover:text-red-600"
                >
                  Share on X
                </a>
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Related Articles */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-10">
        <RelatedReading />
      </section>
    </main>
  );
}