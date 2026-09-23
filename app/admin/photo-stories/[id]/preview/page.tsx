// app/admin/photo-stories/[id]/preview/page.tsx

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Edit3 } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
    params: Promise<{
        id: string;
    }>;
};

type Article = {
    id: string;
    title: string;
    slug: string;
    subtitle: string | null;
    excerpt: string | null;
    cover_image_url: string | null;
    status: "draft" | "scheduled" | "published" | "archived";
    published_at: string | null;
    scheduled_at: string | null;
    reading_time: number | null;
    seo_title: string | null;
    seo_description: string | null;
};

type PhotoStory = {
    id: string;
    article_id: string;
};

type PhotoItem = {
    id: string;
    image_url: string;
    title: string | null;
    description: string | null;
    caption: string | null;
    credit: string | null;
    sort_order: number;
};

function formatIndiaDate(value: string | null) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

function formatStatus(status: Article["status"]) {
    switch (status) {
        case "published":
            return "Published";

        case "scheduled":
            return "Scheduled";

        case "archived":
            return "Archived";

        default:
            return "Draft";
    }
}

function getDescription(
    item: PhotoItem
) {
    const description =
        item.description?.trim();

    if (description) {
        return description;
    }

    return item.caption?.trim() || "";
}

export default async function PhotoStoryPreviewPage({
    params,
}: PageProps) {
    const { id } = await params;

    const supabase = await createClient();

    /* =========================================================
       ARTICLE
    ========================================================= */

    const {
        data: article,
        error: articleError,
    } = await supabase
        .from("articles")
        .select(`
            id,
            title,
            slug,
            subtitle,
            excerpt,
            category_id,
            author_id,
            reading_time,
            cover_image_url,
            seo_title,
            seo_description,
            status,
            published_at,
            scheduled_at,
            is_photo_story,
            is_featured,
            is_trending,
            is_daily
            `)
        .eq("id", id)
        .eq("is_photo_story", true)
        .maybeSingle();

    if (articleError) {
        console.error(
            "Photo Story preview article error:",
            articleError
        );
    }

    if (!article) {
        notFound();
    }

    /* =========================================================
       PHOTO STORY
    ========================================================= */

    const {
        data: photoStory,
        error: photoStoryError,
    } = await supabase
        .from("photo_stories")
        .select(`
      id,
      article_id
    `)
        .eq("article_id", id)
        .maybeSingle();

    if (photoStoryError) {
        console.error(
            "Photo Story preview record error:",
            photoStoryError
        );
    }

    if (!photoStory) {
        notFound();
    }

    /* =========================================================
       PHOTO ITEMS
    ========================================================= */

    const {
        data: items,
        error: itemsError,
    } = await supabase
        .from("photo_story_items")
        .select(`
      id,
      image_url,
      title,
      description,
      caption,
      credit,
      sort_order
    `)
        .eq(
            "photo_story_id",
            photoStory.id
        )
        .order("sort_order", {
            ascending: true,
        });

    if (itemsError) {
        console.error(
            "Photo Story preview items error:",
            itemsError
        );
    }

    const photos =
        (items ?? []) as PhotoItem[];

    /* =========================================================
       PREVIEW
    ========================================================= */

    return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

            {/* =====================================================
          TOP ADMIN BAR
      ===================================================== */}

            <div className="border-b border-black/10 bg-white">

                <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">

                    <Link
                        href="/admin/photo-stories"
                        className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[#666] hover:text-[#F22B2B]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Photo Stories
                    </Link>

                    <div className="flex items-center gap-2">

                        <span
                            className={[
                                "border px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em]",
                                article.status ===
                                    "published"
                                    ? "border-green-200 bg-green-50 text-green-700"
                                    : article.status ===
                                        "scheduled"
                                        ? "border-orange-200 bg-orange-50 text-orange-700"
                                        : article.status ===
                                            "archived"
                                            ? "border-black/10 bg-black/5 text-[#777]"
                                            : "border-[#F22B2B]/20 bg-[#F22B2B]/5 text-[#F22B2B]",
                            ].join(" ")}
                        >
                            {formatStatus(
                                article.status
                            )}
                        </span>

                        <Link
                            href={`/admin/photo-stories/${article.id}/edit`}
                            className="inline-flex items-center gap-2 bg-[#0A0A0A] px-4 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-white hover:bg-[#F22B2B]"
                        >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                        </Link>

                    </div>

                </div>

            </div>

            {/* =====================================================
          PREVIEW AREA
      ===================================================== */}

            <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

                {/* ===================================================
            STORY HEADER
        =================================================== */}

                <header className="border-b border-black/10 pb-8">

                    <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#F22B2B]">
                        The Next Angle
                    </p>

                    <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

                        <div className="max-w-4xl">

                            <h1 className="text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
                                {article.title}
                            </h1>

                            {article.subtitle && (
                                <p className="mt-4 max-w-3xl text-base leading-7 text-[#555] sm:text-lg">
                                    {article.subtitle}
                                </p>
                            )}

                        </div>

                        <div className="shrink-0 text-left lg:text-right">

                            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                                Photo Story
                            </p>

                            <p className="mt-1 text-sm font-black">
                                {photos.length}{" "}
                                {photos.length === 1
                                    ? "PHOTO"
                                    : "PHOTOS"}
                            </p>

                            {article.status ===
                                "published" &&
                                article.published_at && (
                                    <p className="mt-1 text-[10px] text-[#888]">
                                        {formatIndiaDate(
                                            article.published_at
                                        )}
                                    </p>
                                )}

                        </div>

                    </div>

                    {article.excerpt && (
                        <p className="mt-6 max-w-3xl text-sm leading-7 text-[#666]">
                            {article.excerpt}
                        </p>
                    )}

                </header>

                {/* ===================================================
            PHOTO STORY SEQUENCE
        =================================================== */}

                <section className="mt-10">

                    <div className="mx-auto max-w-[1100px] space-y-12">

                        {photos.map(
                            (
                                photo,
                                index
                            ) => {
                                const description =
                                    getDescription(
                                        photo
                                    );

                                const photoTitle =
                                    photo.title?.trim();

                                /*
                                 * Approximate long-text threshold.
                                 *
                                 * The visible description is limited to
                                 * 3 lines. Longer descriptions receive
                                 * READ MORE.
                                 */
                                const hasReadMore =
                                    description.length >
                                    170;

                                return (
                                    <PhotoPreviewCard
                                        key={photo.id}
                                        photo={photo}
                                        index={index}
                                        total={
                                            photos.length
                                        }
                                        title={
                                            photoTitle ||
                                            ""
                                        }
                                        description={
                                            description
                                        }
                                        hasReadMore={
                                            hasReadMore
                                        }
                                    />
                                );
                            }
                        )}

                        {!photos.length && (
                            <div className="border border-black/10 bg-white px-6 py-20 text-center">

                                <p className="text-sm font-black uppercase tracking-[0.16em] text-[#F22B2B]">
                                    Photo Story
                                </p>

                                <h2 className="mt-2 text-2xl font-black">
                                    No photos added yet
                                </h2>

                                <p className="mt-2 text-sm text-[#777]">
                                    Add photos from the
                                    Photo Story editor.
                                </p>

                            </div>
                        )}

                    </div>

                </section>

            </main>

            {/* =====================================================
          PREVIEW FOOTER
      ===================================================== */}

            <div className="border-t border-black/10 bg-white">

                <div className="mx-auto flex max-w-[1100px] flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                            Preview Mode
                        </p>

                        <p className="mt-1 text-xs text-[#777]">
                            This is the editorial preview
                            of the Photo Story.
                        </p>

                    </div>

                    <Link
                        href={`/admin/photo-stories/${article.id}/edit`}
                        className="inline-flex items-center justify-center gap-2 border border-black/15 px-5 py-3 text-[10px] font-black uppercase tracking-[0.14em] hover:border-[#F22B2B] hover:text-[#F22B2B]"
                    >
                        <Edit3 className="h-4 w-4" />
                        Continue Editing
                    </Link>

                </div>

            </div>

        </div>
    );
}

/* ===========================================================
   PHOTO PREVIEW CARD
=========================================================== */

function PhotoPreviewCard({
    photo,
    index,
    total,
    title,
    description,
    hasReadMore,
}: {
    photo: PhotoItem;
    index: number;
    total: number;
    title: string;
    description: string;
    hasReadMore: boolean;
}) {
    return (
        <article className="border border-black/10 bg-white">

            {/* =====================================================
          IMAGE
      ===================================================== */}

            <div className="relative">

                {photo.image_url ? (
                    <img
                        src={photo.image_url}
                        alt={
                            title ||
                            `Photo ${index + 1
                            }`
                        }
                        className="block aspect-[16/9] w-full object-cover"
                    />
                ) : (
                    <div className="flex aspect-[16/9] w-full items-center justify-center bg-[#111] text-white/40">
                        No Image
                    </div>
                )}

                {/* PHOTO COUNTER */}

                <div className="absolute bottom-0 left-0 bg-[#0A0A0A] px-4 py-3 text-[11px] font-black tracking-[0.08em] text-white">

                    {String(
                        index + 1
                    ).padStart(2, "0")}

                    <span className="mx-1 text-white/40">
                        /
                    </span>

                    {String(
                        total
                    ).padStart(2, "0")}

                </div>

            </div>

            {/* =====================================================
          TEXT
      ===================================================== */}

            <div className="px-7 py-7 sm:px-8 sm:py-8">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div className="min-w-0 flex-1">

                        {/* PHOTO TITLE */}

                        {title && (
                            <h2 className="text-lg font-black leading-7 sm:text-xl">
                                {title}
                            </h2>
                        )}

                        {/* DESCRIPTION */}

                        {description && (
                            <p
                                className={[
                                    "mt-2 max-w-[780px] text-sm font-medium leading-6 text-[#222] sm:text-base",
                                    hasReadMore
                                        ? "line-clamp-3"
                                        : "",
                                ].join(" ")}
                            >
                                {description}
                            </p>
                        )}

                        {/* CREDIT */}

                        {photo.credit && (
                            <p className="mt-4 text-[9px] font-medium uppercase tracking-[0.1em] text-[#999]">
                                Photo:{" "}
                                {photo.credit}
                            </p>
                        )}

                    </div>

                    {/* =================================================
              READ MORE
          ================================================= */}

                    {hasReadMore && (
                        <button
                            type="button"
                            className="shrink-0 self-start whitespace-nowrap pt-1 text-[9px] font-black uppercase tracking-[0.14em] text-[#F22B2B] hover:text-[#0A0A0A]"
                        >
                            ... Read More
                        </button>
                    )}

                </div>

            </div>

        </article>
    );
}