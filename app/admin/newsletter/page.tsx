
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
  ArrowUpRight,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  Users,
  UserCheck,
  UserX,
  X,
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
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [realtimeConnected, setRealtimeConnected] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  /* FETCH SUBSCRIBERS */

  const fetchSubscribers = useCallback(
    async (showLoader = false) => {
      if (showLoader) setRefreshing(true);

      setErrorMessage("");

      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select("id, email, subscribed_at, is_active")
        .order("subscribed_at", { ascending: false });

      if (error) {
        console.error("Failed to fetch subscribers:", error);
        setErrorMessage(
          "Unable to load subscribers. Please check your Supabase permissions."
        );
      } else {
        setSubscribers((data ?? []) as Subscriber[]);
      }

      setLoading(false);
      setRefreshing(false);
    },
    [supabase]
  );

  /* INITIAL LOAD */

  useEffect(() => {
    void fetchSubscribers();
  }, [fetchSubscribers]);

  /* REALTIME */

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
            const exists = current.some(
              (item) => item.id === subscriber.id
            );

            if (exists) return current;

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

  /* SEARCH */

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return subscribers;

    return subscribers.filter((subscriber) =>
      subscriber.email.toLowerCase().includes(query)
    );
  }, [subscribers, search]);

  /* STATISTICS */

  const totalSubscribers = subscribers.length;

  const activeSubscribers = subscribers.filter(
    (subscriber) => subscriber.is_active
  ).length;

  const inactiveSubscribers =
    totalSubscribers - activeSubscribers;

  const activePercentage =
    totalSubscribers > 0
      ? Math.round((activeSubscribers / totalSubscribers) * 100)
      : 0;

  /* DATE */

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

  /* TOGGLE STATUS */

  async function toggleSubscriber(subscriber: Subscriber) {
    if (updatingId || deletingId) return;

    setUpdatingId(subscriber.id);
    setErrorMessage("");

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

      setUpdatingId(null);
      return;
    }

    if (data) {
      setSubscribers((current) =>
        current.map((item) =>
          item.id === subscriber.id ? (data as Subscriber) : item
        )
      );
    }

    setUpdatingId(null);
  }

  /* DELETE */

  async function deleteSubscriber(subscriber: Subscriber) {
    if (deletingId || updatingId) return;

    const confirmed = window.confirm(
      `Delete "${subscriber.email}" permanently?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(subscriber.id);
    setErrorMessage("");

    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", subscriber.id);

    if (error) {
      console.error("Failed to delete subscriber:", error);

      setErrorMessage(
        "Unable to delete subscriber. Please check your permissions."
      );

      setDeletingId(null);
      return;
    }

    setSubscribers((current) =>
      current.filter((item) => item.id !== subscriber.id)
    );

    setDeletingId(null);
  }

  /* CSV EXPORT */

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

    URL.revokeObjectURL(url);
  }

  /* RENDER */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">

        {/* PAGE HEADER */}

        <header className="flex flex-col justify-between gap-6 border-b-2 border-[#0A0A0A] pb-7 lg:flex-row lg:items-end">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-2.5 w-2.5 bg-[#F22B2B]" />
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                Audience / Newsletter Management
              </p>
            </div>

            <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              Newsletter<span className="text-[#F22B2B]">.</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#666]">
              Manage your newsletter audience, monitor subscriber activity
              and keep your readers connected with The Next Angle.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportSubscribersCSV}
              disabled={totalSubscribers === 0}
              className="inline-flex h-12 items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-white px-5 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDownToLine className="h-4 w-4" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => void fetchSubscribers(true)}
              disabled={refreshing}
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#F22B2B] px-5 text-[9px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing" : "Refresh"}
            </button>
          </div>
        </header>

        {/* OVERVIEW */}

        <section className="mt-7 grid gap-px border border-[#0A0A0A]/10 bg-[#0A0A0A]/10 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Audience"
            value={totalSubscribers}
            icon={Users}
            detail="All subscriber records"
            accent
          />

          <StatCard
            label="Active Subscribers"
            value={activeSubscribers}
            icon={UserCheck}
            detail="Currently subscribed"
          />

          <StatCard
            label="Inactive Records"
            value={inactiveSubscribers}
            icon={UserX}
            detail="Not currently active"
          />

          <StatCard
            label="Audience Activity"
            value={`${activePercentage}%`}
            icon={Activity}
            detail="Active subscriber share"
          />
        </section>

        {/* AUDIENCE HEALTH */}

        <section className="mt-7 grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="border border-[#0A0A0A]/10 bg-white p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Audience Overview
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.035em]">
                  Subscriber Health
                </h2>

                <p className="mt-1 text-xs text-[#888]">
                  Current active and inactive audience distribution.
                </p>
              </div>

              <Activity className="h-5 w-5 shrink-0 text-[#F22B2B]" />
            </div>

            <div className="mt-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-5xl font-black tracking-[-0.06em] tabular-nums sm:text-6xl">
                  {activePercentage}%
                </p>
                <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
                  Active audience
                </p>
              </div>

              <p className="pb-1 text-xs text-[#888]">
                {activeSubscribers.toLocaleString("en-IN")} of{" "}
                {totalSubscribers.toLocaleString("en-IN")}
              </p>
            </div>

            <div
              className="mt-5 h-2 w-full bg-[#F0EFEB]"
              role="progressbar"
              aria-label="Active subscriber percentage"
              aria-valuenow={activePercentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#F22B2B] transition-all duration-500"
                style={{ width: `${activePercentage}%` }}
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 bg-[#F22B2B]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777]">
                  Active: {activeSubscribers}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-2 w-2 bg-[#D6D4CE]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777]">
                  Inactive: {inactiveSubscribers}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between border border-[#0A0A0A] bg-[#0A0A0A] p-5 text-white sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                  Live Connection
                </p>

                <span
                  className={`h-2 w-2 ${
                    realtimeConnected ? "bg-[#F22B2B]" : "bg-white/25"
                  }`}
                />
              </div>

              <h2 className="mt-6 text-2xl font-black tracking-[-0.04em]">
                Realtime Sync
              </h2>

              <p className="mt-3 text-xs leading-6 text-white/45">
                New sign-ups and subscriber changes can appear here
                automatically through Supabase Realtime.
              </p>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 ${
                    realtimeConnected ? "bg-[#F22B2B]" : "bg-white/25"
                  }`}
                />

                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/65">
                  {realtimeConnected ? "Connected" : "Not connected"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DIRECTORY */}

        <section className="mt-11">
          <div className="flex flex-col justify-between gap-4 border-b border-[#0A0A0A]/15 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                Audience Management
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
                Subscriber Directory
              </h2>

              <p className="mt-1 text-xs text-[#888]">
                Search, manage and review your newsletter subscribers.
              </p>
            </div>

            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
              {filteredSubscribers.length} / {totalSubscribers} Records
            </p>
          </div>

          {/* SEARCH */}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xl">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search subscriber email..."
                aria-label="Search subscribers by email"
                className="h-12 w-full border border-[#0A0A0A]/15 bg-white pl-11 pr-11 text-sm outline-none transition-colors placeholder:text-[#AAA] focus:border-[#F22B2B]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#999] hover:text-[#F22B2B]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#999]">
              {search.trim() ? "Filtered Results" : "All Subscribers"}
            </p>
          </div>
        </section>

        {/* ERROR MESSAGE */}

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 flex flex-col justify-between gap-3 border-l-[3px] border-[#F22B2B] bg-white px-5 py-4 sm:flex-row sm:items-center"
          >
            <p className="text-xs leading-5 text-[#C22A2A]">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={() => setErrorMessage("")}
              className="w-fit text-[9px] font-bold uppercase tracking-[0.12em] text-[#777] hover:text-[#0A0A0A]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TABLE / LIST */}

        <section className="mt-5 overflow-hidden border border-[#0A0A0A]/10 bg-white">
          <div className="hidden grid-cols-[55px_minmax(0,1fr)_210px_130px_65px] border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-4 md:grid lg:px-6">
            <TableHeading>#</TableHeading>
            <TableHeading>Subscriber</TableHeading>
            <TableHeading>Subscription Date</TableHeading>
            <TableHeading>Status</TableHeading>
            <TableHeading align="right">Action</TableHeading>
          </div>

          {loading ? (
            <LoadingState />
          ) : filteredSubscribers.length === 0 ? (
            <EmptyState
              search={search}
              clearSearch={() => setSearch("")}
            />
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

        <footer className="mt-5 flex flex-col justify-between gap-3 border-t border-[#0A0A0A]/15 pt-5 sm:flex-row sm:items-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999]">
            The Next Angle / Audience Desk
          </p>

          <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-[#B0B0B0]">
            See the story differently.
          </p>
        </footer>

        <div className="h-8" />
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
}: {
  label: string;
  value: number | string;
  icon: typeof Users;
  detail: string;
  accent?: boolean;
}) {
  return (
    <div className="relative bg-white px-5 py-6 sm:px-6">
      {accent && (
        <span className="absolute left-0 top-0 h-full w-[3px] bg-[#F22B2B]" />
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#999]">
          {label}
        </p>

        <Icon
          className={`h-4 w-4 shrink-0 ${
            accent ? "text-[#F22B2B]" : "text-[#999]"
          }`}
          strokeWidth={1.6}
        />
      </div>

      <p className="mt-4 text-3xl font-black tracking-[-0.05em] tabular-nums sm:text-4xl">
        {typeof value === "number"
          ? value.toLocaleString("en-IN")
          : value}
      </p>

      <p className="mt-2 text-[10px] text-[#999]">{detail}</p>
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
      className={`text-[8px] font-bold uppercase tracking-[0.15em] text-[#999] ${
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
    <div className="group border-b border-[#0A0A0A]/10 last:border-b-0">

      {/* DESKTOP */}

      <div className="hidden min-h-[82px] grid-cols-[55px_minmax(0,1fr)_210px_130px_65px] items-center px-5 transition-colors hover:bg-[#0A0A0A] hover:text-white md:grid lg:px-6">
        <span className="text-[10px] font-black text-[#F22B2B]">
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="min-w-0 pr-5">
          <div className="flex items-center gap-3">
            <span
              className={`h-2 w-2 shrink-0 ${
                subscriber.is_active
                  ? "bg-[#F22B2B]"
                  : "bg-[#CCC] group-hover:bg-white/30"
              }`}
            />

            <p className="truncate text-sm font-bold">
              {subscriber.email}
            </p>
          </div>

          <p className="mt-1 pl-5 text-[8px] uppercase tracking-[0.12em] text-[#AAA] group-hover:text-white/35">
            Newsletter subscriber
          </p>
        </div>

        <p className="text-[10px] text-[#777] group-hover:text-white/50">
          {formatDate(subscriber.subscribed_at)}
        </p>

        <div>
          <button
            type="button"
            onClick={onToggle}
            disabled={updating || deleting}
            className={`text-[8px] font-bold uppercase tracking-[0.12em] transition-colors disabled:cursor-wait disabled:opacity-40 ${
              subscriber.is_active
                ? "text-[#0A0A0A] group-hover:text-white"
                : "text-[#999] group-hover:text-white/50"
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
            className="border border-[#0A0A0A]/10 p-2 text-[#777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] group-hover:border-white/15 group-hover:text-white/60 disabled:cursor-wait disabled:opacity-30"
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

      <div className="p-5 transition-colors hover:bg-[#FAF9F6] md:hidden">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-3">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 ${
                  subscriber.is_active ? "bg-[#F22B2B]" : "bg-[#CCC]"
                }`}
              />

              <p className="break-all text-sm font-bold leading-5">
                {subscriber.email}
              </p>
            </div>

            <p className="mt-2 pl-5 text-[8px] uppercase tracking-[0.12em] text-[#AAA]">
              Subscriber #{String(index + 1).padStart(2, "0")}
            </p>
          </div>

          <button
            type="button"
            onClick={onDelete}
            disabled={deleting || updating}
            aria-label={`Delete ${subscriber.email}`}
            className="shrink-0 border border-[#0A0A0A]/10 p-2 text-[#777] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-wait disabled:opacity-30"
          >
            {deleting ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-[#0A0A0A]/10 pt-4 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#AAA]">
              Subscription Date
            </p>

            <p className="mt-1 text-xs text-[#666]">
              {formatDate(subscriber.subscribed_at)}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggle}
            disabled={updating || deleting}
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

/* LOADING */

function LoadingState() {
  return (
    <div className="px-6 py-20 text-center">
      <RefreshCw className="mx-auto h-5 w-5 animate-spin text-[#F22B2B]" />

      <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#999]">
        Loading subscriber directory
      </p>

      <p className="mt-2 text-xs text-[#AAA]">
        Please wait while audience records are retrieved.
      </p>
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
      <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
        <Mail className="h-6 w-6 text-[#F22B2B]" strokeWidth={1.5} />
      </div>

      <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
        {search ? "Search Results" : "Audience Directory"}
      </p>

      <h3 className="mt-2 text-xl font-black tracking-[-0.03em]">
        {search ? "No subscribers found" : "No subscribers yet"}
      </h3>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#888]">
        {search
          ? "No subscriber email matches your search. Try another email address."
          : "New newsletter subscribers will appear here automatically when readers sign up."}
      </p>

      {search && (
        <button
          type="button"
          onClick={clearSearch}
          className="mt-6 inline-flex h-10 items-center gap-2 border border-[#0A0A0A]/15 bg-white px-5 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
        >
          <X className="h-3.5 w-3.5" />
          Clear Search
        </button>
      )}
    </div>
  );
}
