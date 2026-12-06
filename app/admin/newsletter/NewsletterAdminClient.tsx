
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  Users,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Subscriber = {
  id: string;
  email: string;
  subscribed_at: string;
  is_active: boolean;
};

export default function NewsletterAdminClient() {
  const supabase = useMemo(() => createClient(), []);

  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [realtimeConnected, setRealtimeConnected] = useState(false);

  const fetchSubscribers = useCallback(
    async (showLoader = false) => {
      if (showLoader) setRefreshing(true);

      setErrorMessage("");

      try {
        const { data, error } = await supabase
          .from("newsletter_subscribers")
          .select("id, email, subscribed_at, is_active")
          .order("subscribed_at", { ascending: false });

        if (error) {
          console.error("Failed to fetch subscribers:", error);
          setErrorMessage(
            "Unable to load subscribers. Please check your Supabase permissions."
          );
          return;
        }

        setSubscribers((data ?? []) as Subscriber[]);
      } catch (error) {
        console.error("Unexpected subscriber fetch error:", error);
        setErrorMessage("Something went wrong while loading subscribers.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [supabase]
  );

  useEffect(() => {
    void fetchSubscribers();
  }, [fetchSubscribers]);

  // Supabase Realtime
  useEffect(() => {
    const channel = supabase
      .channel("newsletter-subscribers-admin")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "newsletter_subscribers",
        },
        (payload) => {
          const subscriber = payload.new as Subscriber;

          if (!subscriber?.id) return;

          setSubscribers((current) => {
            if (current.some((item) => item.id === subscriber.id)) {
              return current;
            }

            return [subscriber, ...current];
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "newsletter_subscribers",
        },
        (payload) => {
          const subscriber = payload.new as Subscriber;

          if (!subscriber?.id) return;

          setSubscribers((current) =>
            current.map((item) =>
              item.id === subscriber.id
                ? { ...item, ...subscriber }
                : item
            )
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "newsletter_subscribers",
        },
        (payload) => {
          const deletedId = payload.old?.id;

          if (!deletedId) return;

          setSubscribers((current) =>
            current.filter((item) => item.id !== deletedId)
          );
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeConnected(true);
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setRealtimeConnected(false);
        }
      });

    return () => {
      setRealtimeConnected(false);
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return subscribers;

    return subscribers.filter((subscriber) =>
      subscriber.email.toLowerCase().includes(query)
    );
  }, [subscribers, search]);

  const totalSubscribers = subscribers.length;

  const activeSubscribers = subscribers.filter(
    (subscriber) => subscriber.is_active
  ).length;

  const inactiveSubscribers = totalSubscribers - activeSubscribers;

  const activePercentage =
    totalSubscribers > 0
      ? Math.round((activeSubscribers / totalSubscribers) * 100)
      : 0;

  function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  async function toggleSubscriber(subscriber: Subscriber) {
    if (updatingId || deletingId) return;

    setUpdatingId(subscriber.id);
    setErrorMessage("");

    try {
      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .update({ is_active: !subscriber.is_active })
        .eq("id", subscriber.id)
        .select("id, email, subscribed_at, is_active")
        .single();

      if (error) {
        console.error("Failed to update subscriber:", error);
        setErrorMessage(
          "Unable to update subscriber status. Please check your permissions."
        );
        return;
      }

      if (data) {
        setSubscribers((current) =>
          current.map((item) =>
            item.id === subscriber.id ? (data as Subscriber) : item
          )
        );
      }
    } catch (error) {
      console.error("Unexpected subscriber update error:", error);
      setErrorMessage("Something went wrong while updating subscriber status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteSubscriber(subscriber: Subscriber) {
    if (deletingId || updatingId) return;

    const confirmed = window.confirm(
      `Delete "${subscriber.email}" permanently?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(subscriber.id);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .delete()
        .eq("id", subscriber.id);

      if (error) {
        console.error("Failed to delete subscriber:", error);
        setErrorMessage(
          "Unable to delete subscriber. Please check your permissions."
        );
        return;
      }

      setSubscribers((current) =>
        current.filter((item) => item.id !== subscriber.id)
      );
    } catch (error) {
      console.error("Unexpected subscriber delete error:", error);
      setErrorMessage("Something went wrong while deleting this subscriber.");
    } finally {
      setDeletingId(null);
    }
  }

  function escapeCSV(value: string) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  function exportSubscribersCSV() {
    setErrorMessage("");

    if (subscribers.length === 0) {
      setErrorMessage("No subscribers available to export.");
      return;
    }

    const headers = ["Email", "Subscribed At", "Status"];

    const rows = subscribers.map((subscriber) => [
      subscriber.email,
      formatDate(subscriber.subscribed_at),
      subscriber.is_active ? "Active" : "Inactive",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `the-next-angle-newsletter-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-slate-900">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-4 sm:px-5 lg:px-7">
        {/* HEADER */}
        <header className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center">
          <div>
           

            <h1 className="text-3xl font-bold tracking-tight text-slate-950">
              Newsletter
            </h1>

           
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <button
              type="button"
              onClick={exportSubscribersCSV}
              disabled={totalSubscribers === 0}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              <ArrowDownToLine className="h-4 w-4" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => void fetchSubscribers(true)}
              disabled={refreshing}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 bg-[#D52B2B] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing" : "Refresh"}
            </button>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          <StatCard
            label="Total Audience"
            value={totalSubscribers}
            icon={Users}
            detail="All subscriber records"
            loading={loading}
            accent
          />

          <StatCard
            label="Active Subscribers"
            value={activeSubscribers}
            icon={UserCheck}
            detail="Currently subscribed"
            loading={loading}
          />

          <StatCard
            label="Inactive Records"
            value={inactiveSubscribers}
            icon={UserX}
            detail="Not currently active"
            loading={loading}
          />

          <StatCard
            label="Audience Activity"
            value={`${activePercentage}%`}
            icon={Activity}
            detail="Active subscriber share"
            loading={loading}
          />
        </section>

        {/* AUDIENCE SUMMARY */}
        <section className="mt-3 border border-slate-200 bg-white px-3 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:px-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800">
                  Audience health
                </p>

                {loading ? (
                  <div className="h-3 w-24 animate-pulse bg-slate-100" />
                ) : (
                  <p className="text-xs font-medium text-slate-500">
                    {activePercentage}% active
                    <span className="px-1 text-slate-300">|</span>
                    {activeSubscribers} of {totalSubscribers}
                  </p>
                )}
              </div>

              <div
                className={`mt-2 h-1.5 w-full overflow-hidden ${
                  loading ? "animate-pulse bg-slate-100" : "bg-slate-100"
                }`}
                role="progressbar"
                aria-label="Active subscriber percentage"
                aria-valuenow={loading ? 0 : activePercentage}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                {!loading && (
                  <div
                    className="h-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${activePercentage}%` }}
                  />
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-emerald-500" />
                  Active: {loading ? "—" : activeSubscribers}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-amber-500" />
                  Inactive: {loading ? "—" : inactiveSubscribers}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:min-w-[190px] sm:justify-end sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 ${
                    realtimeConnected ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span className="text-xs font-medium text-slate-700">
                  Realtime {realtimeConnected ? "connected" : "disconnected"}
                </span>
              </div>

              <Activity
                className={`h-4 w-4 ${
                  realtimeConnected ? "text-emerald-600" : "text-amber-600"
                }`}
                aria-hidden="true"
              />
            </div>
          </div>
        </section>

        {/* DIRECTORY */}
        <section className="mt-4">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
                Audience Management
              </p>

              <h2 className="mt-2 text-xl font-bold tracking-tight">
                Subscriber Directory
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Search, manage and review your newsletter subscribers.
              </p>
            </div>

            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
              {filteredSubscribers.length} / {totalSubscribers} Records
            </p>
          </div>

          {/* SEARCH */}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search subscriber email..."
                aria-label="Search subscribers by email"
                className="h-10 w-full border border-slate-200 bg-white pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#D52B2B]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-slate-400 hover:text-[#D52B2B]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
              {search.trim() ? "Filtered Results" : "All Subscribers"}
            </p>
          </div>
        </section>

        {/* ERROR */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex flex-col justify-between gap-3 border-l-[3px] border-[#D52B2B] bg-white px-4 py-3 sm:flex-row sm:items-center"
          >
            <p className="text-xs leading-5 text-red-700">{errorMessage}</p>

            <button
              type="button"
              onClick={() => setErrorMessage("")}
              className="w-fit text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 hover:text-slate-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* SUBSCRIBER LIST */}
        <section
          aria-label="Subscriber records"
          aria-busy={loading}
          className="mt-4 overflow-hidden border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
        >
          <div className="hidden grid-cols-[45px_minmax(0,1fr)_190px_110px_55px] border-b border-slate-200 bg-slate-50 px-4 py-3 md:grid lg:px-5">
            <TableHeading>#</TableHeading>
            <TableHeading>Subscriber</TableHeading>
            <TableHeading>Subscription Date</TableHeading>
            <TableHeading>Status</TableHeading>
            <TableHeading align="right">Action</TableHeading>
          </div>

          {loading ? (
            <LoadingState />
          ) : filteredSubscribers.length === 0 ? (
            <EmptyState search={search} clearSearch={() => setSearch("")} />
          ) : (
            filteredSubscribers.map((subscriber, index) => (
              <SubscriberRow
                key={subscriber.id}
                subscriber={subscriber}
                index={index}
                deleting={deletingId === subscriber.id}
                updating={updatingId === subscriber.id}
                onToggle={() => void toggleSubscriber(subscriber)}
                onDelete={() => void deleteSubscriber(subscriber)}
                formatDate={formatDate}
              />
            ))
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-4 flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
            The Next Angle / Audience Desk
          </p>

          <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-slate-400">
            See the story differently.
          </p>
        </footer>
      </div>
    </main>
  );
}

/* STAT CARD */

function StatCard({
  label,
  value,
  icon: Icon,
  detail,
  accent = false,
  loading = false,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  detail: string;
  accent?: boolean;
  loading?: boolean;
}) {
  const iconColor =
    label === "Total Audience"
      ? "text-[#D52B2B]"
      : label === "Active Subscribers"
        ? "text-emerald-600"
        : label === "Inactive Records"
          ? "text-amber-600"
          : "text-violet-600";

  return (
    <div className="relative border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)] sm:p-4">
      {accent && (
        <span className="absolute left-0 top-0 h-full w-[3px] bg-[#D52B2B]" />
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
          {label}
        </p>

        <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} strokeWidth={1.8} />
      </div>

      {loading ? (
        <>
          <div className="mt-2 h-8 w-16 animate-pulse bg-slate-100 sm:h-9" />
          <div className="mt-2 h-3 w-28 max-w-full animate-pulse bg-slate-100" />
        </>
      ) : (
        <>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
            {typeof value === "number" ? value.toLocaleString("en-IN") : value}
          </p>

          <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
        </>
      )}
    </div>
  );
}

/* TABLE HEADING */

function TableHeading({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <span
      className={`text-[8px] font-bold uppercase tracking-[0.15em] text-slate-500 ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </span>
  );
}

/* SUBSCRIBER ROW */

function SubscriberRow({
  subscriber,
  index,
  deleting,
  updating,
  onToggle,
  onDelete,
  formatDate,
}: {
  subscriber: Subscriber;
  index: number;
  deleting: boolean;
  updating: boolean;
  onToggle: () => void;
  onDelete: () => void;
  formatDate: (date: string) => string;
}) {
  return (
    <div className="group border-b border-slate-100 last:border-b-0">
      {/* DESKTOP */}
      <div className="hidden min-h-[68px] grid-cols-[45px_minmax(0,1fr)_190px_110px_55px] items-center px-4 transition-colors hover:bg-slate-50 md:grid lg:px-6">
        <span className="text-[10px] font-black text-[#D52B2B]">
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="min-w-0 pr-5">
          <div className="flex items-center gap-3">
            <span
              className={`h-2 w-2 shrink-0 ${
                subscriber.is_active ? "bg-emerald-500" : "bg-amber-400"
              }`}
            />

            <p className="truncate text-sm font-bold">{subscriber.email}</p>
          </div>

          <p className="mt-1 pl-5 text-[8px] uppercase tracking-[0.12em] text-slate-400">
            Newsletter subscriber
          </p>
        </div>

        <p className="text-[10px] text-slate-500">
          {formatDate(subscriber.subscribed_at)}
        </p>

        <div>
          <button
            type="button"
            onClick={onToggle}
            disabled={updating || deleting}
            className={`text-[9px] font-bold uppercase tracking-[0.12em] transition-colors disabled:cursor-wait disabled:opacity-40 ${
              subscriber.is_active ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {updating
              ? "Updating..."
              : subscriber.is_active
                ? "Active"
                : "Inactive"}
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting || updating}
            aria-label={`Delete ${subscriber.email}`}
            className="border border-slate-200 p-2 text-slate-500 transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B] disabled:cursor-wait disabled:opacity-30"
          >
            {deleting ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE */}
      <div className="p-4 transition-colors hover:bg-slate-50 md:hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-3">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 ${
                  subscriber.is_active ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />

              <p className="break-all text-sm font-bold leading-5">
                {subscriber.email}
              </p>
            </div>

            <p className="mt-2 pl-5 text-[8px] uppercase tracking-[0.12em] text-slate-400">
              Subscriber #{String(index + 1).padStart(2, "0")}
            </p>
          </div>

          <button
            type="button"
            onClick={onDelete}
            disabled={deleting || updating}
            aria-label={`Delete ${subscriber.email}`}
            className="shrink-0 border border-slate-200 p-2 text-slate-500 transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B] disabled:cursor-wait disabled:opacity-30"
          >
            {deleting ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Subscription Date
            </p>

            <p className="mt-1 text-xs text-slate-600">
              {formatDate(subscriber.subscribed_at)}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggle}
            disabled={updating || deleting}
            className={`w-fit border px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] disabled:cursor-wait disabled:opacity-40 ${
              subscriber.is_active
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
            }`}
          >
            {updating
              ? "Updating..."
              : subscriber.is_active
                ? "Active"
                : "Inactive"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* LOADING SKELETON */

function LoadingState() {
  return (
    <div role="status" aria-label="Loading subscribers" aria-busy="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex min-h-[68px] flex-col justify-center gap-3 border-b border-slate-100 px-4 py-4 last:border-b-0 md:grid md:grid-cols-[45px_minmax(0,1fr)_190px_110px_55px] md:items-center md:gap-0 lg:px-6"
        >
          <div className="hidden h-3 w-5 animate-pulse bg-slate-100 md:block" />

          <div className="flex min-w-0 items-center gap-3">
            <div className="h-2 w-2 shrink-0 animate-pulse bg-slate-200" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-2/3 max-w-64 animate-pulse bg-slate-100" />
              <div className="h-2 w-24 animate-pulse bg-slate-100" />
            </div>
          </div>

          <div className="ml-5 h-3 w-32 animate-pulse bg-slate-100 md:ml-0" />
          <div className="hidden h-3 w-14 animate-pulse bg-slate-100 md:block" />
          <div className="hidden h-7 w-7 animate-pulse bg-slate-100 md:block md:justify-self-end" />
        </div>
      ))}
    </div>
  );
}

/* EMPTY STATE */

function EmptyState({
  search,
  clearSearch,
}: {
  search: string;
  clearSearch: () => void;
}) {
  return (
    <div className="px-5 py-16 text-center sm:px-6 sm:py-20">
      <div className="mx-auto flex h-16 w-16 items-center justify-center border border-slate-200 bg-[#F7F5F0]">
        <Mail className="h-6 w-6 text-[#D52B2B]" strokeWidth={1.5} />
      </div>

      <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
        {search ? "Search Results" : "Audience Directory"}
      </p>

      <h3 className="mt-2 text-xl font-bold tracking-tight">
        {search ? "No subscribers found" : "No subscribers yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {search
          ? "No subscriber email matches your search. Try another email address."
          : "New newsletter subscribers will appear here automatically when readers sign up."}
      </p>

      {search && (
        <button
          type="button"
          onClick={clearSearch}
          className="mt-4 inline-flex h-10 items-center gap-2 border border-slate-200 bg-white px-5 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
        >
          <X className="h-3.5 w-3.5" />
          Clear Search
        </button>
      )}
    </div>
  );
}
