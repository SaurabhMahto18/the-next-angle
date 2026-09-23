import Link from "next/link";
import {
    Archive,
    ArrowUpRight,
    CalendarDays,
    ChevronRight,
    Eye,
    Image as ImageIcon,
    Plus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type PhotoStory = {
    id: string;
    title: string;
    slug: string;
    subtitle: string | null;
    cover_image_url: string | null;
    status: "draft" | "scheduled" | "published" | "archived";
    published_at: string | null;
    scheduled_at: string | null;
    updated_at: string | null;
    category: {
        name: string;
    }[];
    author: {
        name: string;
    }[];
};

function formatDate(date: string | null) {
    if (!date) return "Not published";

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(date));
}

function StatusBadge({
    status,
}: {
    status: PhotoStory["status"];
}) {
    const styles = {
        published:
            "bg-green-50 text-green-700 border-green-200",
        scheduled:
            "bg-orange-50 text-orange-700 border-orange-200",
        draft:
            "bg-[#0A0A0A]/5 text-[#555] border-[#0A0A0A]/10",
        archived:
            "bg-red-50 text-red-700 border-red-200",
    };

    return (
        <span
            className={`inline-flex border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] ${styles[status]}`}
        >
            {status}
        </span>
    );
}

export default async function PhotoStoriesPage() {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("articles")
        .select(`
            id,
            title,
            slug,
            subtitle,
            cover_image_url,
            status,
            published_at,
            scheduled_at,
            updated_at,
            category:categories(name),
            author:authors(name)
        `)
        .eq("is_photo_story", true)
        .neq("status", "archived")
        .order("updated_at", {
            ascending: false,
        });

    if (error) {
        console.error(
            "Photo Stories fetch error:",
            error
        );
    }

    const stories = (data ?? []) as PhotoStory[];

    const publishedCount = stories.filter(
        (story) => story.status === "published"
    ).length;

    const scheduledCount = stories.filter(
        (story) => story.status === "scheduled"
    ).length;

    const draftCount = stories.filter(
        (story) => story.status === "draft"
    ).length;

    const { count: archivedCount } = await supabase
        .from("articles")
        .select("id", {
            count: "exact",
            head: true,
        })
        .eq("is_photo_story", true)
        .eq("status", "archived");

    return (
        <div className="min-h-screen bg-[#F7F5F0]">
            <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">

                {/* HEADER */}

                <div className="border-b border-[#0A0A0A]/10 pb-7">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

                        <div>
                            <div className="mb-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#888]">
                                <span>Editorial</span>

                                <ChevronRight className="h-3 w-3" />

                                <span className="text-[#F22B2B]">
                                    Photo Stories
                                </span>
                            </div>

                            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                                Photo Stories
                            </h1>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666]">
                                Image-led stories curated and published
                                separately from standard articles.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                            {/* ARCHIVED */}

                            <Link
                                href="/admin/photo-stories/archived"
                                className="inline-flex items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
                            >
                                <Archive className="h-4 w-4" />
                                Archived
                            </Link>

                            {/* NEW */}

                            <Link
                                href="/admin/articles/new/photo-story"
                                className="inline-flex items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
                            >
                                <Plus className="h-4 w-4" />
                                New Photo Story
                            </Link>

                        </div>
                    </div>
                </div>

                {/* STATS */}

                <div className="grid border-x border-b border-[#0A0A0A]/10 bg-white sm:grid-cols-2 lg:grid-cols-5">

                    {/* TOTAL */}

                    <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">
                        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                            Active Stories
                        </p>

                        <p className="mt-2 text-3xl font-black">
                            {stories.length}
                        </p>
                    </div>

                    {/* PUBLISHED */}

                    <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">
                        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                            Published
                        </p>

                        <p className="mt-2 text-3xl font-black">
                            {publishedCount}
                        </p>
                    </div>

                    {/* SCHEDULED */}

                    <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">
                        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                            Scheduled
                        </p>

                        <p className="mt-2 text-3xl font-black">
                            {scheduledCount}
                        </p>
                    </div>

                    {/* DRAFT */}

                    <div className="border-b border-[#0A0A0A]/10 p-5 sm:border-r lg:border-b-0">
                        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                            Drafts
                        </p>

                        <p className="mt-2 text-3xl font-black">
                            {draftCount}
                        </p>
                    </div>

                    {/* ARCHIVED */}

                    <Link
                        href="/admin/photo-stories/archived"
                        className="p-5 transition-colors hover:bg-[#0A0A0A] hover:text-white"
                    >
                        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                            Archived
                        </p>

                        <p className="mt-2 text-3xl font-black">
                            {archivedCount ?? 0}
                        </p>
                    </Link>
                </div>

                {/* CONTENT */}

                <div className="mt-8">

                    {/* SECTION HEADER */}

                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                                Editorial Directory
                            </p>

                            <h2 className="mt-1 text-xl font-black">
                                Curated Photo Stories
                            </h2>
                        </div>

                        <span className="text-xs text-[#888]">
                            {stories.length}{" "}
                            {stories.length === 1
                                ? "story"
                                : "stories"}
                        </span>
                    </div>

                    {/* EMPTY */}

                    {stories.length === 0 ? (
                        <div className="border border-dashed border-[#0A0A0A]/20 bg-white px-6 py-20 text-center">

                            <ImageIcon className="mx-auto h-10 w-10 text-[#F22B2B]" />

                            <h3 className="mt-5 text-lg font-black">
                                No Photo Stories yet
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777]">
                                Create your first dedicated Photo Story
                                and build its gallery from the editorial
                                uploader.
                            </p>

                            <Link
                                href="/admin/articles/new/photo-story"
                                className="mt-6 inline-flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white hover:bg-[#F22B2B]"
                            >
                                <Plus className="h-4 w-4" />
                                Create Photo Story
                            </Link>
                        </div>
                    ) : (

                        /* STORY LIST */

                        <div className="space-y-px border border-[#0A0A0A]/10 bg-[#0A0A0A]/10">

                            {stories.map((story, index) => (
                                <article
                                    key={story.id}
                                    className="group bg-white transition-colors hover:bg-[#0A0A0A] hover:text-white"
                                >

                                    <div className="grid lg:grid-cols-[80px_220px_1fr_auto]">

                                        {/* NUMBER */}

                                        <div className="hidden border-r border-[#0A0A0A]/10 p-5 lg:block group-hover:border-white/10">
                                            <span className="text-xs font-black text-[#F22B2B]">
                                                {String(index + 1).padStart(
                                                    2,
                                                    "0"
                                                )}
                                            </span>
                                        </div>

                                        {/* IMAGE */}

                                        <div className="relative aspect-[16/10] overflow-hidden bg-[#111] lg:aspect-auto lg:min-h-[150px]">

                                            {story.cover_image_url ? (
                                                <img
                                                    src={story.cover_image_url}
                                                    alt={story.title}
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full min-h-[150px] items-center justify-center">
                                                    <ImageIcon className="h-8 w-8 text-white/30" />
                                                </div>
                                            )}

                                            <div className="absolute left-3 top-3">
                                                <span className="bg-[#F22B2B] px-2 py-1 text-[8px] font-black uppercase tracking-[0.12em] text-white">
                                                    Photo Story
                                                </span>
                                            </div>
                                        </div>

                                        {/* CONTENT */}

                                        <div className="p-5 lg:px-7 lg:py-6">

                                            <div className="flex flex-wrap items-center gap-2">

                                                <StatusBadge
                                                    status={story.status}
                                                />

                                                {story.category?.[0]?.name && (
                                                    <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#888] group-hover:text-white/50">
                                                        {
                                                            story.category[0]
                                                                .name
                                                        }
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="mt-3 max-w-3xl text-xl font-black leading-tight lg:text-2xl">
                                                {story.title}
                                            </h3>

                                            {story.subtitle && (
                                                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666] group-hover:text-white/60">
                                                    {story.subtitle}
                                                </p>
                                            )}

                                            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#999] group-hover:text-white/40">

                                                {story.author?.[0]?.name && (
                                                    <span>
                                                        By{" "}
                                                        {
                                                            story.author[0]
                                                                .name
                                                        }
                                                    </span>
                                                )}

                                                {story.status === "scheduled" &&
                                                    story.scheduled_at && (
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <CalendarDays className="h-3 w-3" />

                                                            {formatDate(
                                                                story.scheduled_at
                                                            )}
                                                        </span>
                                                    )}

                                                {story.status === "published" &&
                                                    story.published_at && (
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <CalendarDays className="h-3 w-3" />

                                                            {formatDate(
                                                                story.published_at
                                                            )}
                                                        </span>
                                                    )}
                                            </div>
                                        </div>

                                        {/* ACTIONS */}

                                        <div className="flex items-center border-t border-[#0A0A0A]/10 p-4 lg:border-l lg:border-t-0 lg:p-5 group-hover:border-white/10">

                                            <div className="flex flex-wrap items-center gap-2">

                                                {/* VIEW */}

                                                {story.status === "published" && (
                                                    <Link
                                                        href={`/story/${story.slug}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 border border-[#0A0A0A]/15 px-3 py-3 text-[10px] font-black uppercase tracking-[0.1em] transition-colors hover:bg-[#0A0A0A] hover:text-white group-hover:border-white/20"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        View
                                                    </Link>
                                                )}

                                                {/* EDIT */}

                                                <Link
                                                    href={`/admin/photo-stories/${story.id}/edit`}
                                                    className="inline-flex items-center gap-2 border border-[#0A0A0A]/15 px-3 py-3 text-[10px] font-black uppercase tracking-[0.1em] transition-colors hover:bg-[#F22B2B] hover:text-white group-hover:border-white/20"
                                                >
                                                    Edit

                                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                                </Link>

                                                {/* ARCHIVE */}

                                                <form
                                                    action={`/api/admin/articles/${story.id}/archive`}
                                                    method="POST"
                                                >
                                                    <button
                                                        type="submit"
                                                        className="inline-flex items-center gap-2 border border-[#0A0A0A]/15 px-3 py-3 text-[10px] font-black uppercase tracking-[0.1em] transition-colors hover:bg-[#0A0A0A] hover:text-white group-hover:border-white/20"
                                                    >
                                                        <Archive className="h-3.5 w-3.5" />
                                                        Archive
                                                    </button>
                                                </form>

                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}