"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Activity,
  ArrowDownToLine,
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

type RealtimePayload = {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  new: Partial<Subscriber> | null;
  old: Partial<Subscriber> | null;
};

export default function NewsletterAdminPage() {
  const [subscribers, setSubscribers] = useState<
    Subscriber[]
  >([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [realtimeConnected, setRealtimeConnected] =
    useState(false);

  const supabase = useMemo(
    () => createClient(),
    []
  );

  /* =====================================================
     FETCH SUBSCRIBERS
  ===================================================== */

  const fetchSubscribers = useCallback(
    async (showLoader = false) => {
      if (showLoader) {
        setRefreshing(true);
      }

      setErrorMessage("");

      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select(
          "id, email, subscribed_at, is_active"
        )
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
        setSubscribers(
          (data ?? []) as Subscriber[]
        );
      }

      setLoading(false);
      setRefreshing(false);
    },
    [supabase]
  );

  /* =====================================================
     INITIAL LOAD
  ===================================================== */

  useEffect(() => {
    void fetchSubscribers();
  }, [fetchSubscribers]);

  /* =====================================================
     REALTIME
  ===================================================== */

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
          const subscriber =
            payload.new as Subscriber;

          if (!subscriber?.id) {
            return;
          }

          setSubscribers((current) => {
            const alreadyExists = current.some(
              (item) =>
                item.id === subscriber.id
            );

            if (alreadyExists) {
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
          const subscriber =
            payload.new as Subscriber;

          if (!subscriber?.id) {
            return;
          }

          setSubscribers((current) =>
            current.map((item) =>
              item.id === subscriber.id
                ? {
                    ...item,
                    ...subscriber,
                  }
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
          const deletedId =
            payload.old?.id;

          if (!deletedId) {
            return;
          }

          setSubscribers((current) =>
            current.filter(
              (item) =>
                item.id !== deletedId
            )
          );
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeConnected(true);
          return;
        }

        if (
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

  /* =====================================================
     SEARCH
  ===================================================== */

  const filteredSubscribers = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    if (!query) {
      return subscribers;
    }

    return subscribers.filter((subscriber) =>
      subscriber.email
        .toLowerCase()
        .includes(query)
    );
  }, [subscribers, search]);

  /* =====================================================
     COUNTS
  ===================================================== */

  const totalSubscribers =
    subscribers.length;

  const activeSubscribers =
    subscribers.filter(
      (subscriber) => subscriber.is_active
    ).length;

  const inactiveSubscribers =
    totalSubscribers - activeSubscribers;

  const activePercentage =
    totalSubscribers > 0
      ? Math.round(
          (activeSubscribers /
            totalSubscribers) *
            100
        )
      : 0;

  /* =====================================================
     DATE
  ===================================================== */

  function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    return parsedDate.toLocaleString(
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

  /* =====================================================
     TOGGLE ACTIVE / INACTIVE
  ===================================================== */

  async function toggleSubscriber(
    subscriber: Subscriber
  ) {
    if (updatingId) {
      return;
    }

    setUpdatingId(subscriber.id);
    setErrorMessage("");

    const newStatus =
      !subscriber.is_active;

    const { data, error } =
      await supabase
        .from("newsletter_subscribers")
        .update({
          is_active: newStatus,
        })
        .eq("id", subscriber.id)
        .select(
          "id, email, subscribed_at, is_active"
        )
        .single();

    if (error) {
      console.error(
        "Failed to update subscriber:",
        error
      );

      setErrorMessage(
        "Unable to update subscriber status. Please check your permissions."
      );

      setUpdatingId(null);
      return;
    }

    if (data) {
      setSubscribers((current) =>
        current.map((item) =>
          item.id === subscriber.id
            ? (data as Subscriber)
            : item
        )
      );
    }

    setUpdatingId(null);
  }

  /* =====================================================
     DELETE
  ===================================================== */

  async function deleteSubscriber(
    subscriber: Subscriber
  ) {
    if (deletingId) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${subscriber.email}" permanently?\n\nThis action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(subscriber.id);
    setErrorMessage("");

    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", subscriber.id);

    if (error) {
      console.error(
        "Failed to delete subscriber:",
        error
      );

      setErrorMessage(
        "Unable to delete subscriber. Please check your permissions."
      );

      setDeletingId(null);
      return;
    }

    setSubscribers((current) =>
      current.filter(
        (item) =>
          item.id !== subscriber.id
      )
    );

    setDeletingId(null);
  }

  /* =====================================================
     EXPORT CSV
  ===================================================== */

  function escapeCSV(value: string) {
    return `"${value.replace(
      /"/g,
      '""'
    )}"`;
  }

  function exportSubscribersCSV() {
    setErrorMessage("");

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

    const rows = subscribers.map(
      (subscriber) => [
        subscriber.email,
        formatDate(
          subscriber.subscribed_at
        ),
        subscriber.is_active
          ? "Active"
          : "Inactive",
      ]
    );

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row.map(escapeCSV).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
    link.download = `the-next-angle-newsletter-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  /* =====================================================
     CLEAR SEARCH
  ===================================================== */

  function clearSearch() {
    setSearch("");
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-3 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-9">

        {/* =================================================
            HERO
        ================================================= */}

        <section className="grid border border-[#0A0A0A] lg:grid-cols-[1.5fr_0.7fr]">

          {/* LEFT */}

          <div className="relative overflow-hidden bg-[#0A0A0A] px-5 py-8 text-white sm:px-8 sm:py-11 lg:px-10 lg:py-12">

            <div className="absolute right-0 top-0 h-full w-[3px] bg-[#F22B2B]" />

            <div className="flex items-center gap-3">
              <span className="h-2 w-2 shrink-0 bg-[#F22B2B]" />

              <p className="text-[8px] font-bold uppercase tracking-[0.25em] text-[#F22B2B] sm:text-[9px]">
                Audience Desk
              </p>
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
              Newsletter
              <br />
              <span className="text-white/35">
                Subscribers.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-white/50">
              Manage the people who chose
              to stay connected with The Next
              Angle.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">

              <div className="flex items-center gap-2">
                <span className="h-2 w-2 bg-[#F22B2B]" />

                <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-white/55 sm:text-[9px]">
                  {activeSubscribers} active
                </span>
              </div>

              <div className="hidden h-3 w-px bg-white/15 sm:block" />

              <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-white/30 sm:text-[9px]">
                {totalSubscribers} total
                audience
              </span>

            </div>

          </div>

          {/* RIGHT */}

          <div className="bg-white px-5 py-7 sm:px-8 sm:py-9 lg:px-9 lg:py-10">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#F22B2B] sm:text-[9px]">
                  Audience Health
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em]">
                  Subscriber Status
                </h2>
              </div>

              <Activity className="h-5 w-5 shrink-0 text-[#F22B2B]" />

            </div>

            <div className="mt-8">

              <div className="flex items-end justify-between">

                <span className="text-5xl font-black tracking-[-0.06em]">
                  {activePercentage}%
                </span>

                <span className="pb-1 text-[8px] font-bold uppercase tracking-[0.14em] text-[#999]">
                  Active
                </span>

              </div>

              <div
                className="mt-4 h-1.5 w-full bg-[#F0EFEB]"
                aria-label={`${activePercentage}% of subscribers are active`}
              >
                <div
                  className="h-full bg-[#F22B2B] transition-all duration-300"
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

        {/* =================================================
            METRICS
        ================================================= */}

        <section className="mt-4 grid border border-[#0A0A0A]/10 bg-white sm:mt-5 sm:grid-cols-3">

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

        {/* =================================================
            CONTROL BAR
        ================================================= */}

        <section className="mt-7 sm:mt-8">

          <div className="flex flex-col gap-4 border-b-2 border-[#0A0A0A] pb-5 lg:flex-row lg:items-end lg:justify-between">

            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#F22B2B] sm:text-[9px]">
                Audience Directory
              </p>

              <h2 className="mt-1 text-2xl font-black tracking-[-0.04em]">
                Subscriber List
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex">

              <button
                type="button"
                onClick={
                  exportSubscribersCSV
                }
                className="inline-flex h-10 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-[8px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white sm:px-4 sm:text-[9px]"
              >
                <ArrowDownToLine className="h-3.5 w-3.5 shrink-0" />
                Export CSV
              </button>

              <button
                type="button"
                onClick={() =>
                  fetchSubscribers(true)
                }
                disabled={refreshing}
                className="inline-flex h-10 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-3 text-[8px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:text-[9px]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 shrink-0 ${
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

            <div className="relative w-full sm:max-w-xl">

              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Search by email address..."
                aria-label="Search subscribers by email"
                className="h-12 w-full border border-[#0A0A0A]/15 bg-white pl-11 pr-10 text-sm outline-none transition-colors placeholder:text-[#AAA] focus:border-[#F22B2B]"
              />

              {search && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear subscriber search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#999] hover:text-[#F22B2B]"
                >
                  ×
                </button>
              )}

            </div>

            {!loading && (
              <p className="text-[8px] font-bold uppercase tracking-[0.13em] text-[#999] sm:text-[9px]">
                Showing{" "}
                <span className="text-[#0A0A0A]">
                  {filteredSubscribers.length}
                </span>{" "}
                of {subscribers.length}
              </p>
            )}

          </div>

        </section>

        {/* =================================================
            ERROR
        ================================================= */}

        {errorMessage && (
          <div className="mt-5 flex flex-col gap-3 border-l-2 border-[#F22B2B] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">

            <p className="text-sm leading-6 text-[#F22B2B]">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={() =>
                setErrorMessage("")
              }
              className="w-fit text-[8px] font-bold uppercase tracking-[0.12em] text-[#777] hover:text-[#0A0A0A] sm:text-[9px]"
            >
              Dismiss
            </button>

          </div>
        )}

        {/* =================================================
            DIRECTORY
        ================================================= */}

        <section className="mt-5 overflow-hidden border border-[#0A0A0A]/10 bg-white">

          {/* DESKTOP HEADER */}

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
          ) : filteredSubscribers.length ===
            0 ? (
            <EmptyState
              search={search}
              clearSearch={clearSearch}
            />
          ) : (
            filteredSubscribers.map(
              (subscriber, index) => (
                <SubscriberRow
                  key={subscriber.id}
                  subscriber={subscriber}
                  index={index}
                  deleting={
                    deletingId ===
                    subscriber.id
                  }
                  updating={
                    updatingId ===
                    subscriber.id
                  }
                  onToggle={() =>
                    toggleSubscriber(
                      subscriber
                    )
                  }
                  onDelete={() =>
                    deleteSubscriber(
                      subscriber
                    )
                  }
                  formatDate={formatDate}
                />
              )
            )
          )}

        </section>

        {/* =================================================
            FOOTER
        ================================================= */}

        {!loading &&
          filteredSubscribers.length >
            0 && (
            <div className="mt-4 flex flex-col gap-2 border-t border-[#0A0A0A]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">

              <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#AAA] sm:text-[9px]">
                Newsletter Audience
              </p>

              <div className="flex items-center gap-2">

                <span
                  className={`h-1.5 w-1.5 ${
                    realtimeConnected
                      ? "bg-[#F22B2B]"
                      : "bg-[#CCC]"
                  }`}
                />

                <p className="text-[8px] uppercase tracking-[0.12em] text-[#AAA] sm:text-[9px]">
                  {realtimeConnected
                    ? "Realtime sync enabled"
                    : "Realtime unavailable"}
                </p>

              </div>

            </div>
          )}

        <div className="h-10 sm:h-14" />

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

      <div className="flex items-center justify-between gap-4">

        <div className="min-w-0">

          <p className="text-3xl font-black tracking-[-0.05em]">
            {number.toLocaleString(
              "en-IN"
            )}
          </p>

          <p className="mt-2 text-[8px] font-bold uppercase tracking-[0.15em] text-[#999]">
            {label}
          </p>

        </div>

        <Icon
          className={`h-5 w-5 shrink-0 ${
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
    <div className="group border-b border-[#0A0A0A]/10 last:border-b-0">

      {/* DESKTOP */}

      <div className="hidden min-h-[82px] grid-cols-[60px_minmax(0,1fr)_220px_120px_80px] items-center px-5 transition-colors hover:bg-[#0A0A0A] hover:text-white md:grid lg:px-6">

        <div className="text-[10px] font-black text-[#F22B2B]">
          {String(index + 1).padStart(
            2,
            "0"
          )}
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
            type="button"
            onClick={onToggle}
            disabled={updating}
            aria-label={`Set ${subscriber.email} ${
              subscriber.is_active
                ? "inactive"
                : "active"
            }`}
            className={`text-[8px] font-bold uppercase tracking-[0.12em] transition-colors disabled:cursor-wait disabled:opacity-40 ${
              subscriber.is_active
                ? "text-[#0A0A0A] group-hover:text-white"
                : "text-[#999] group-hover:text-white/40"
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
            disabled={deleting}
            aria-label={`Delete ${subscriber.email}`}
            className="border border-[#0A0A0A]/10 p-2 text-[#777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] group-hover:border-white/10 group-hover:text-white/45 group-hover:hover:border-[#F22B2B] group-hover:hover:text-[#F22B2B] disabled:cursor-wait disabled:opacity-30"
          >
            {deleting ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2
                className="h-3.5 w-3.5"
                strokeWidth={1.5}
              />
            )}
          </button>

        </div>

      </div>

      {/* MOBILE */}

      <div className="p-5 transition-colors hover:bg-[#FAF9F6] md:hidden">

        <div className="flex items-start justify-between gap-4">

          <div className="min-w-0 flex-1">

            <div className="flex items-start gap-3">

              <span
                className={`mt-1.5 h-2 w-2 shrink-0 ${
                  subscriber.is_active
                    ? "bg-[#F22B2B]"
                    : "bg-[#CCC]"
                }`}
              />

              <p className="break-all text-sm font-bold leading-5">
                {subscriber.email}
              </p>

            </div>

            <p className="mt-2 pl-5 text-[8px] uppercase tracking-[0.12em] text-[#AAA]">
              Subscriber #
              {String(index + 1).padStart(
                2,
                "0"
              )}
            </p>

          </div>

          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            aria-label={`Delete ${subscriber.email}`}
            className="shrink-0 border border-[#0A0A0A]/10 p-2 text-[#777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-wait disabled:opacity-30"
          >
            {deleting ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2
                className="h-4 w-4"
                strokeWidth={1.5}
              />
            )}
          </button>

        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-[#0A0A0A]/10 pt-4 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">

          <div className="min-w-0">

            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#AAA]">
              Joined
            </p>

            <p className="mt-1 truncate text-xs text-[#666]">
              {formatDate(
                subscriber.subscribed_at
              )}
            </p>

          </div>

          <button
            type="button"
            onClick={onToggle}
            disabled={updating}
            className={`w-fit border px-3 py-2 text-[8px] font-bold uppercase tracking-[0.12em] disabled:cursor-wait disabled:opacity-40 ${
              subscriber.is_active
                ? "border-[#F22B2B]/30 text-[#F22B2B]"
                : "border-[#0A0A0A]/10 text-[#999]"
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
  clearSearch,
}: {
  search: string;
  clearSearch: () => void;
}) {
  return (
    <div className="px-5 py-16 text-center sm:px-6 sm:py-20">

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
        <>
          <p className="mt-5 break-all text-[9px] font-bold uppercase tracking-[0.12em] text-[#999]">
            Search: "{search}"
          </p>

          <button
            type="button"
            onClick={clearSearch}
            className="mt-5 border border-[#0A0A0A]/15 bg-white px-4 py-2 text-[8px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
          >
            Clear Search
          </button>
        </>
      )}

    </div>
  );
}