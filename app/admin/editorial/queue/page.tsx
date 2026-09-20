"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    CalendarClock,
    CheckCircle2,
    Clock3,
    Edit3,
    FileText,
    Loader2,
    RefreshCw,
} from "lucide-react";

type ArticleStatus =
    | "draft"
    | "scheduled"
    | "published"
    | "archived";

type Category = {
    name: string;
    slug: string;
};

type Article = {
    id: string;
    title: string;
    slug: string;
    status: ArticleStatus;
    published_at: string | null;
    scheduled_at: string | null;
    created_at: string | null;
    updated_at: string | null;
    is_featured: boolean | null;
    is_trending: boolean | null;
    is_daily: boolean | null;
    categories:
    | Category[]
    | Category
    | null;
};

type Filter =
    | "all"
    | "draft"
    | "scheduled"
    | "published";

export default function EditorialQueuePage() {
    const [articles, setArticles] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<Filter>("all");
    const [error, setError] = useState("");

    async function loadQueue(showLoader = true) {
        try {
            if (showLoader) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            const response = await fetch(
                "/api/admin/editorial/queue",
                {
                    method: "GET",
                    cache: "no-store",
                }
            );

            const data = await response.json();

            if (!response.ok || !data.ok) {
                throw new Error(
                    data.error || "Failed to load Editorial Queue."
                );
            }

            setArticles(data.articles ?? []);
        } catch (err) {
            console.error(err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load Editorial Queue."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    useEffect(() => {
        loadQueue();
    }, []);

    const filteredArticles = useMemo(() => {
        if (filter === "all") {
            return articles;
        }

        return articles.filter(
            (article) => article.status === filter
        );
    }, [articles, filter]);

    const counts = useMemo(
        () => ({
            all: articles.length,
            draft: articles.filter(
                (article) => article.status === "draft"
            ).length,
            scheduled: articles.filter(
                (article) => article.status === "scheduled"
            ).length,
            published: articles.filter(
                (article) => article.status === "published"
            ).length,
        }),
        [articles]
    );

    return (
        <main className="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#0A0A0A] sm:px-6 sm:py-8 lg:px-10">
            <div className="mx-auto w-full max-w-7xl">

                {/* HEADER */}
                <div className="border-b-2 border-[#0A0A0A] pb-7">
                    <Link
                        href="/admin/dashboard"
                        className="mb-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#666] transition-colors hover:text-[#F22B2B]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Dashboard
                    </Link>

                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                        <div>
                            <div className="mb-3 flex items-center gap-2">
                                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

                                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F22B2B] sm:text-xs">
                                    Editorial
                                </p>
                            </div>

                            <h1 className="text-3xl font-bold tracking-[-0.04em] sm:text-5xl">
                                Editorial Queue
                            </h1>

                            <p className="mt-3 max-w-2xl text-sm leading-6 font-medium text-[#666]">
                                Review stories moving through the editorial
                                workflow before and after publication.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => loadQueue(false)}
                            disabled={refreshing}
                            className="inline-flex items-center justify-center gap-2 border border-[#0A0A0A] bg-white px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors hover:bg-[#0A0A0A] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {refreshing ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <RefreshCw className="h-4 w-4" />
                            )}

                            Refresh
                        </button>
                    </div>
                </div>

                {/* ERROR */}
                {error && (
                    <div className="mt-6 border border-[#F22B2B]/30 bg-[#F22B2B]/5 px-4 py-4">
                        <p className="text-sm font-bold text-[#C21F1F]">
                            {error}
                        </p>
                    </div>
                )}

                {/* STATS */}
                <section className="mt-8 grid gap-px border border-[#0A0A0A]/10 bg-[#0A0A0A]/10 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="All Stories"
                        value={counts.all}
                        icon={FileText}
                        active={filter === "all"}
                        onClick={() => setFilter("all")}
                    />

                    <StatCard
                        label="Drafts"
                        value={counts.draft}
                        icon={Edit3}
                        active={filter === "draft"}
                        onClick={() => setFilter("draft")}
                    />

                    <StatCard
                        label="Scheduled"
                        value={counts.scheduled}
                        icon={CalendarClock}
                        active={filter === "scheduled"}
                        onClick={() => setFilter("scheduled")}
                    />

                    <StatCard
                        label="Published"
                        value={counts.published}
                        icon={CheckCircle2}
                        active={filter === "published"}
                        onClick={() => setFilter("published")}
                    />
                </section>

                {/* FILTERS */}
                <section className="mt-8">
                    <div className="flex flex-wrap gap-2">
                        <FilterButton
                            label={`All (${counts.all})`}
                            active={filter === "all"}
                            onClick={() => setFilter("all")}
                        />

                        <FilterButton
                            label={`Drafts (${counts.draft})`}
                            active={filter === "draft"}
                            onClick={() => setFilter("draft")}
                        />

                        <FilterButton
                            label={`Scheduled (${counts.scheduled})`}
                            active={filter === "scheduled"}
                            onClick={() => setFilter("scheduled")}
                        />

                        <FilterButton
                            label={`Published (${counts.published})`}
                            active={filter === "published"}
                            onClick={() => setFilter("published")}
                        />
                    </div>
                </section>

                {/* QUEUE */}
                <section className="mt-6">
                    {loading ? (
                        <LoadingBox />
                    ) : filteredArticles.length > 0 ? (
                        <div className="overflow-hidden border border-[#0A0A0A]/10 bg-white">

                            {/* TABLE HEADER */}
                            <div className="hidden grid-cols-[minmax(0,1fr)_140px_180px_120px] border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.15em] text-[#777] lg:grid">
                                <span>Article</span>
                                <span>Status</span>
                                <span>Publication</span>
                                <span>Action</span>
                            </div>

                            {filteredArticles.map((article, index) => (
                                <QueueRow
                                    key={article.id}
                                    article={article}
                                    index={index}
                                />
                            ))}
                        </div>
                    ) : (
                        <EmptyState filter={filter} />
                    )}
                </section>

                <div className="h-10" />
            </div>
        </main>
    );
}

/* =================================
   QUEUE ROW
================================= */

function QueueRow({
    article,
    index,
}: {
    article: Article;
    index: number;
}) {
    const category = Array.isArray(article.categories)
        ? article.categories[0]
        : article.categories;

    return (
        <div className="grid gap-4 border-b border-[#0A0A0A]/10 px-4 py-5 last:border-0 sm:px-5 lg:grid-cols-[minmax(0,1fr)_140px_180px_120px] lg:items-center">

            {/* ARTICLE */}
            <div className="min-w-0">
                <div className="flex min-w-0 gap-3">
                    <span className="mt-1 shrink-0 text-[10px] font-bold text-[#F22B2B]">
                        {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0">
                        <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#0A0A0A] sm:text-base">
                            {article.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="inline-flex border border-[#0A0A0A]/10 bg-[#F7F5F0] px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#777]">
                                {category?.name ?? "Uncategorized"}
                            </span>

                            {article.is_featured && (
                                <span className="border border-[#0A0A0A]/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#777]">
                                    Featured
                                </span>
                            )}

                            {article.is_trending && (
                                <span className="border border-[#F22B2B]/20 bg-[#F22B2B]/5 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#C21F1F]">
                                    Trending
                                </span>
                            )}

                            {article.is_daily && (
                                <span className="border border-[#0A0A0A]/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#777]">
                                    Daily Angle
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* STATUS */}
            <div>
                <StatusBadge status={article.status} />
            </div>

            {/* PUBLICATION */}
            <div className="text-xs text-[#777]">
                <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#999]">
                    {article.status === "scheduled"
                        ? "Scheduled"
                        : article.status === "published"
                            ? "Published"
                            : "Created"}
                </p>

                <p className="font-medium text-[#555]">
                    {formatPublicationDate(article)}
                </p>
            </div>

            {/* ACTION */}
            <div>
                <Link
                    href={`/admin/articles/${article.id}/edit`}
                    className="inline-flex items-center justify-center gap-2 border border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:border-[#F22B2B] hover:bg-[#F22B2B]"
                >
                    <Edit3 className="h-3.5 w-3.5" />
                    Review
                </Link>
            </div>
        </div>
    );
}

/* =================================
   STAT CARD
================================= */

function StatCard({
    label,
    value,
    icon: Icon,
    active,
    onClick,
}: {
    label: string;
    value: number;
    icon: typeof FileText;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="group relative flex items-center justify-between bg-white px-5 py-5 text-left transition-colors hover:bg-[#FAF9F6]"
        >
            {/* Active indicator */}
            {active && (
                <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#F22B2B]" />
            )}

            <div>
                <p
                    className={`text-[9px] font-bold uppercase tracking-[0.15em] ${active
                            ? "text-[#F22B2B]"
                            : "text-[#888]"
                        }`}
                >
                    {label}
                </p>

                <p className="mt-1 text-2xl font-black text-[#0A0A0A]">
                    {value}
                </p>
            </div>

            <Icon
                className={`h-5 w-5 ${active
                        ? "text-[#F22B2B]"
                        : "text-[#999] group-hover:text-[#0A0A0A]"
                    }`}
            />
        </button>
    );
}
/* =================================
   FILTER BUTTON
================================= */

function FilterButton({
    label,
    active,
    onClick,
}: {
    label: string;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`border px-4 py-2 text-[9px] font-bold uppercase tracking-[0.1em] transition-colors ${active
                    ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                    : "border-[#0A0A0A]/15 bg-white text-[#666] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                }`}
        >
            {label}
        </button>
    );
}

/* =================================
   STATUS BADGE
================================= */

function StatusBadge({
    status,
}: {
    status: ArticleStatus;
}) {
    const config: Record<
        ArticleStatus,
        {
            label: string;
            className: string;
        }
    > = {
        draft: {
            label: "Draft",
            className:
                "border-[#0A0A0A]/15 bg-[#F7F5F0] text-[#666]",
        },
        scheduled: {
            label: "Scheduled",
            className:
                "border-[#D97706]/20 bg-[#D97706]/5 text-[#A15C05]",
        },
        published: {
            label: "Published",
            className:
                "border-[#15803D]/20 bg-[#15803D]/5 text-[#166534]",
        },
        archived: {
            label: "Archived",
            className:
                "border-[#0A0A0A]/10 bg-[#0A0A0A]/5 text-[#777]",
        },
    };

    const item = config[status];

    return (
        <span
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.1em] ${item.className}`}
        >
            {status === "scheduled" && (
                <Clock3 className="h-3 w-3" />
            )}

            {status === "published" && (
                <CheckCircle2 className="h-3 w-3" />
            )}

            {item.label}
        </span>
    );
}

/* =================================
   EMPTY STATE
================================= */

function EmptyState({
    filter,
}: {
    filter: Filter;
}) {
    const message =
        filter === "draft"
            ? "No draft stories in the queue."
            : filter === "scheduled"
                ? "No scheduled stories in the queue."
                : filter === "published"
                    ? "No published stories found."
                    : "No stories found in the editorial queue.";

    return (
        <div className="border border-[#0A0A0A]/10 bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                <FileText className="h-5 w-5 text-[#888]" />
            </div>

            <h3 className="mt-5 text-sm font-bold">
                Queue is clear
            </h3>

            <p className="mt-2 text-sm text-[#777]">
                {message}
            </p>

            <Link
                href="/admin/articles/new"
                className="mt-6 inline-flex bg-[#0A0A0A] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#F22B2B]"
            >
                Create Article
            </Link>
        </div>
    );
}

/* =================================
   LOADING
================================= */

function LoadingBox() {
    return (
        <div className="flex min-h-[220px] items-center justify-center border border-[#0A0A0A]/10 bg-white">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] text-[#777]">
                <Loader2 className="h-4 w-4 animate-spin text-[#F22B2B]" />
                Loading Editorial Queue
            </div>
        </div>
    );
}

/* =================================
   DATE
================================= */

function formatPublicationDate(article: Article) {
    const date =
        article.status === "scheduled"
            ? article.scheduled_at
            : article.status === "published"
                ? article.published_at
                : article.created_at;

    if (!date) {
        return "Not available";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
    }).format(new Date(date));
}