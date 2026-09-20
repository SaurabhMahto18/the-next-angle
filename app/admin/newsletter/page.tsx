"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpRight,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Subscriber = {
  id: string;
  email: string;
  subscribed_at: string;
  is_active: boolean;
};

export default function NewsletterAdminPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const supabase = useMemo(() => createClient(), []);

  /* =====================================
     FETCH SUBSCRIBERS
  ====================================== */

  const fetchSubscribers = useCallback(
    async (showLoader = false) => {
      if (showLoader) {
        setRefreshing(true);
      }

      setErrorMessage("");

      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select("id, email, subscribed_at, is_active")
        .order("subscribed_at", {
          ascending: false,
        });

      if (error) {
        console.error(
          "Failed to fetch subscribers:",
          error
        );

        setErrorMessage(
          "Unable to load subscribers. Please check your Supabase permissions."
        );
      } else {
        setSubscribers(data ?? []);
      }

      setLoading(false);
      setRefreshing(false);
    },
    [supabase]
  );

  /* =====================================
     INITIAL LOAD + REALTIME
  ====================================== */

  useEffect(() => {
    fetchSubscribers();

    const channel = supabase
      .channel("newsletter-subscribers")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "newsletter_subscribers",
        },
        () => {
          fetchSubscribers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchSubscribers]);

  /* =====================================
     SEARCH
  ====================================== */

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return subscribers;
    }

    return subscribers.filter((subscriber) =>
      subscriber.email.toLowerCase().includes(query)
    );
  }, [subscribers, search]);

  /* =====================================
     COUNTS
  ====================================== */

  const totalSubscribers = subscribers.length;

  const activeSubscribers = subscribers.filter(
    (subscriber) => subscriber.is_active
  ).length;

  const inactiveSubscribers =
    totalSubscribers - activeSubscribers;

  const activePercentage =
    totalSubscribers > 0
      ? Math.round(
          (activeSubscribers / totalSubscribers) * 100
        )
      : 0;

  /* =====================================
     DATE
  ====================================== */

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  /* =====================================
     TOGGLE ACTIVE / INACTIVE
  ====================================== */

  async function toggleSubscriber(
    subscriber: Subscriber
  ) {
    const newStatus = !subscriber.is_active;

    const { error } = await supabase
      .from("newsletter_subscribers")
      .update({
        is_active: newStatus,
      })
      .eq("id", subscriber.id);

    if (error) {
      console.error(
        "Failed to update subscriber:",
        error
      );

      setErrorMessage(
        "Unable to update subscriber status."
      );

      return;
    }

    setSubscribers((current) =>
      current.map((item) =>
        item.id === subscriber.id
          ? {
              ...item,
              is_active: newStatus,
            }
          : item
      )
    );
  }

  /* =====================================
     DELETE
  ====================================== */

  async function deleteSubscriber(id: string) {
    const confirmed = window.confirm(
      "Delete this subscriber permanently?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);

    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(
        "Failed to delete subscriber:",
        error
      );

      setErrorMessage(
        "Unable to delete subscriber."
      );

      setDeletingId(null);

      return;
    }

    setSubscribers((current) =>
      current.filter(
        (subscriber) => subscriber.id !== id
      )
    );

    setDeletingId(null);
  }

  /* =====================================
     EXPORT CSV
  ====================================== */

  function exportSubscribersCSV() {
    if (subscribers.length === 0) {
      setErrorMessage(
        "No subscribers available to export."
      );
      return;
    }

    const headers = [
      "Email",
      "Subscribed At",
      "Status",
    ];

    const rows = subscribers.map((subscriber) => [
      subscriber.email,
      formatDate(subscriber.subscribed_at),
      subscriber.is_active ? "Active" : "Inactive",
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "newsletter-subscribers.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="grid border border-[#0A0A0A] lg:grid-cols-[1.5fr_0.7fr]">

          {/* LEFT */}

          <div className="relative overflow-hidden bg-[#0A0A0A] px-6 py-9 text-white sm:px-8 sm:py-11 lg:px-10 lg:py-12">

            <div className="absolute right-0 top-0 h-full w-[3px] bg-[#F22B2B]" />

            <div className="flex items-center gap-3">
              <span className="h-2 w-2 bg-[#F22B2B]" />

              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#F22B2B]">
                Audience Desk
              </p>
            </div>

            <h1 className="mt-6 max-w-3xl text-5xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
              Newsletter
              <br />
              <span className="text-white/35">
                Subscribers.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-7 text-white/50">
              Manage the people who chose to stay
              connected with The Next Angle.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">

              <div className="flex items-center gap-2">
                <span className="h-2 w-2 bg-[#F22B2B]" />

                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/55">
                  {activeSubscribers} active
                </span>
              </div>

              <div className="h-3 w-px bg-white/15" />

              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/30">
                {totalSubscribers} total audience
              </span>

            </div>

          </div>

          {/* RIGHT */}

          <div className="bg-white px-6 py-8 sm:px-8 lg:px-9 lg:py-10">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Audience Health
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em]">
                  Subscriber Status
                </h2>
              </div>

              <Activity className="h-5 w-5 text-[#F22B2B]" />

            </div>

            <div className="mt-9">

              <div className="flex items-end justify-between">

                <span className="text-5xl font-black tracking-[-0.06em]">
                  {activePercentage}%
                </span>

                <span className="pb-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#999]">
                  Active
                </span>

              </div>

              <div className="mt-4 h-1.5 w-full bg-[#F0EFEB]">
                <div
                  className="h-full bg-[#F22B2B] transition-all"
                  style={{
                    width: `${activePercentage}%`,
                  }}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 border-t border-[#0A0A0A]/10 pt-5">

                <div>
                  <p className="text-2xl font-black">
                    {activeSubscribers}
                  </p>

                  <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-[#999]">
                    Active
                  </p>
                </div>

                <div>
                  <p className="text-2xl font-black">
                    {inactiveSubscribers}
                  </p>

                  <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-[#999]">
                    Inactive
                  </p>
                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            METRICS STRIP
        ===================================================== */}

        <section className="mt-5 grid border border-[#0A0A0A]/10 bg-white sm:grid-cols-3">

          <MetricBlock
            number={totalSubscribers}
            label="Total Audience"
            icon={Users}
            accent
          />

          <MetricBlock
            number={activeSubscribers}
            label="Currently Active"
            icon={Mail}
          />

          <MetricBlock
            number={inactiveSubscribers}
            label="Inactive Records"
            icon={Activity}
          />

        </section>

        {/* =====================================================
            CONTROL BAR
        ===================================================== */}

        <section className="mt-8">

          <div className="flex flex-col gap-4 border-b-2 border-[#0A0A0A] pb-5 lg:flex-row lg:items-end lg:justify-between">

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                Audience Directory
              </p>

              <h2 className="mt-1 text-2xl font-black tracking-[-0.04em]">
                Subscriber List
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">

              <button
                onClick={exportSubscribersCSV}
                className="inline-flex h-10 items-center gap-2 border border-[#0A0A0A]/15 bg-white px-4 text-[9px] font-bold uppercase tracking-[0.13em] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" />
                Export CSV
              </button>

              <button
                onClick={() => fetchSubscribers(true)}
                disabled={refreshing}
                className="inline-flex h-10 items-center gap-2 border border-[#0A0A0A]/15 bg-white px-4 text-[9px] font-bold uppercase tracking-[0.13em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-40"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    refreshing
                      ? "animate-spin"
                      : ""
                  }`}
                />

                {refreshing
                  ? "Refreshing"
                  : "Refresh"}
              </button>

            </div>

          </div>

          {/* SEARCH */}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div className="relative w-full max-w-xl">

              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by email address..."
                className="h-12 w-full border border-[#0A0A0A]/15 bg-white pl-11 pr-4 text-sm outline-none transition-colors placeholder:text-[#AAA] focus:border-[#F22B2B]"
              />

            </div>

            {!loading && (
              <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#999]">
                Showing{" "}
                <span className="text-[#0A0A0A]">
                  {filteredSubscribers.length}
                </span>{" "}
                of {subscribers.length}
              </p>
            )}

          </div>

        </section>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {errorMessage && (
          <div className="mt-5 flex items-center justify-between border-l-2 border-[#F22B2B] bg-white px-5 py-4">

            <p className="text-sm text-[#F22B2B]">
              {errorMessage}
            </p>

            <button
              onClick={() => setErrorMessage("")}
              className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777] hover:text-[#0A0A0A]"
            >
              Dismiss
            </button>

          </div>
        )}

        {/* =====================================================
            DIRECTORY
        ===================================================== */}

        <section className="mt-5 border border-[#0A0A0A]/10 bg-white">

          {/* HEADER */}

          <div className="hidden grid-cols-[60px_minmax(0,1fr)_220px_120px_80px] border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-3 md:grid lg:px-6">

            <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
              #
            </span>

            <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
              Subscriber
            </span>

            <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
              Joined
            </span>

            <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
              Status
            </span>

            <span className="text-right text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
              Action
            </span>

          </div>

          {loading ? (
            <LoadingState />
          ) : filteredSubscribers.length === 0 ? (
            <EmptyState search={search} />
          ) : (
            filteredSubscribers.map(
              (subscriber, index) => (
                <SubscriberRow
                  key={subscriber.id}
                  subscriber={subscriber}
                  index={index}
                  deleting={
                    deletingId === subscriber.id
                  }
                  onToggle={() =>
                    toggleSubscriber(subscriber)
                  }
                  onDelete={() =>
                    deleteSubscriber(
                      subscriber.id
                    )
                  }
                  formatDate={formatDate}
                />
              )
            )
          )}

        </section>

        {/* =====================================================
            FOOTER NOTE
        ===================================================== */}

        {!loading &&
          filteredSubscribers.length > 0 && (
            <div className="mt-4 flex flex-col gap-2 border-t border-[#0A0A0A]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">

              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#AAA]">
                Newsletter Audience
              </p>

              <p className="text-[9px] uppercase tracking-[0.12em] text-[#AAA]">
                Realtime sync enabled
              </p>

            </div>
          )}

        <div className="h-14" />

      </div>
    </main>
  );
}

/* =========================================================
   METRIC BLOCK
========================================================= */

function MetricBlock({
  number,
  label,
  icon: Icon,
  accent = false,
}: {
  number: number;
  label: string;
  icon: typeof Users;
  accent?: boolean;
}) {
  return (
    <div className="relative border-b border-[#0A0A0A]/10 px-5 py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 lg:px-7">

      {accent && (
        <span className="absolute left-0 top-0 h-full w-[3px] bg-[#F22B2B]" />
      )}

      <div className="flex items-center justify-between">

        <div>
          <p className="text-3xl font-black tracking-[-0.05em]">
            {number.toLocaleString()}
          </p>

          <p className="mt-2 text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
            {label}
          </p>
        </div>

        <Icon
          className={`h-5 w-5 ${
            accent
              ? "text-[#F22B2B]"
              : "text-[#999]"
          }`}
          strokeWidth={1.5}
        />

      </div>

    </div>
  );
}

/* =========================================================
   SUBSCRIBER ROW
========================================================= */

function SubscriberRow({
  subscriber,
  index,
  deleting,
  onToggle,
  onDelete,
  formatDate,
}: {
  subscriber: Subscriber;
  index: number;
  deleting: boolean;
  onToggle: () => void;
  onDelete: () => void;
  formatDate: (date: string) => string;
}) {
  return (
    <div className="group border-b border-[#0A0A0A]/10 last:border-b-0">

      {/* DESKTOP */}

      <div className="hidden min-h-[82px] grid-cols-[60px_minmax(0,1fr)_220px_120px_80px] items-center px-5 transition-colors hover:bg-[#0A0A0A] hover:text-white md:grid lg:px-6">

        <div className="text-[10px] font-black text-[#F22B2B]">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div className="min-w-0 pr-5">

          <div className="flex items-center gap-3">

            <span
              className={`h-2 w-2 shrink-0 ${
                subscriber.is_active
                  ? "bg-[#F22B2B]"
                  : "bg-[#CCC] group-hover:bg-white/20"
              }`}
            />

            <p className="truncate text-sm font-bold">
              {subscriber.email}
            </p>

          </div>

          <p className="mt-1 pl-5 text-[8px] uppercase tracking-[0.12em] text-[#AAA] group-hover:text-white/30">
            Newsletter subscriber
          </p>

        </div>

        <div className="text-[10px] text-[#777] group-hover:text-white/45">
          {formatDate(
            subscriber.subscribed_at
          )}
        </div>

        <div>

          <button
            onClick={onToggle}
            className={`text-[8px] font-bold uppercase tracking-[0.12em] transition-colors ${
              subscriber.is_active
                ? "text-[#0A0A0A] group-hover:text-white"
                : "text-[#999] group-hover:text-white/40"
            }`}
          >
            {subscriber.is_active
              ? "Active"
              : "Inactive"}
          </button>

        </div>

        <div className="flex justify-end">

          <button
            onClick={onDelete}
            disabled={deleting}
            aria-label="Delete subscriber"
            className="border border-[#0A0A0A]/10 p-2 text-[#777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] group-hover:border-white/10 group-hover:text-white/45 group-hover:hover:border-[#F22B2B] group-hover:hover:text-[#F22B2B] disabled:opacity-30"
          >
            <Trash2
              className="h-3.5 w-3.5"
              strokeWidth={1.5}
            />
          </button>

        </div>

      </div>

      {/* MOBILE */}

      <div className="p-5 transition-colors hover:bg-[#FAF9F6] md:hidden">

        <div className="flex items-start justify-between gap-4">

          <div className="min-w-0">

            <div className="flex items-center gap-3">

              <span
                className={`h-2 w-2 shrink-0 ${
                  subscriber.is_active
                    ? "bg-[#F22B2B]"
                    : "bg-[#CCC]"
                }`}
              />

              <p className="break-all text-sm font-bold">
                {subscriber.email}
              </p>

            </div>

            <p className="mt-2 pl-5 text-[8px] uppercase tracking-[0.12em] text-[#AAA]">
              Subscriber #{String(index + 1).padStart(2, "0")}
            </p>

          </div>

          <button
            onClick={onDelete}
            disabled={deleting}
            aria-label="Delete subscriber"
            className="shrink-0 border border-[#0A0A0A]/10 p-2 text-[#777] hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-30"
          >
            <Trash2
              className="h-4 w-4"
              strokeWidth={1.5}
            />
          </button>

        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#0A0A0A]/10 pt-4">

          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#AAA]">
              Joined
            </p>

            <p className="mt-1 text-xs text-[#666]">
              {formatDate(
                subscriber.subscribed_at
              )}
            </p>
          </div>

          <button
            onClick={onToggle}
            className={`border px-3 py-2 text-[8px] font-bold uppercase tracking-[0.12em] ${
              subscriber.is_active
                ? "border-[#F22B2B]/30 text-[#F22B2B]"
                : "border-[#0A0A0A]/10 text-[#999]"
            }`}
          >
            {subscriber.is_active
              ? "Active"
              : "Inactive"}
          </button>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   LOADING
========================================================= */

function LoadingState() {
  return (
    <div className="px-6 py-20 text-center">

      <RefreshCw className="mx-auto h-5 w-5 animate-spin text-[#F22B2B]" />

      <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#999]">
        Loading audience
      </p>

    </div>
  );
}

/* =========================================================
   EMPTY
========================================================= */

function EmptyState({
  search,
}: {
  search: string;
}) {
  return (
    <div className="px-6 py-20 text-center">

      <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
        <Mail
          className="h-6 w-6 text-[#F22B2B]"
          strokeWidth={1.5}
        />
      </div>

      <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
        {search
          ? "Search Result"
          : "Audience Directory"}
      </p>

      <h3 className="mt-2 text-xl font-black tracking-[-0.03em]">
        {search
          ? "No subscribers found"
          : "No subscribers yet"}
      </h3>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#888]">
        {search
          ? "Try searching with another email address."
          : "New newsletter subscribers will appear here automatically."}
      </p>

      {search && (
        <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#999]">
          Search: "{search}"
        </p>
      )}

    </div>
  );
}