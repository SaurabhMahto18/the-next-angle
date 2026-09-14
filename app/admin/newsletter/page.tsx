"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Trash2, Users } from "lucide-react";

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

  function exportSubscribersCSV() {
  if (subscribers.length === 0) {
    setErrorMessage("No subscribers available to export.");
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
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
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
    <div className="min-h-screen bg-[#F7F5F0] px-6 py-8 text-[#0A0A0A] lg:px-10">

      {/* =====================================
          HEADER
      ====================================== */}

      <div className="border-b border-black/10 pb-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F22B2B]">
              Newsletter
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              Subscribers
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#666666]">
              Manage people who have subscribed to
              The Next Angle newsletter.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Export CSV Button */}
            <button
              onClick={() => {
                window.location.href = "/api/admin/newsletter/export";
              }}
              className="border border-black/15 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
            >
              Export CSV
            </button>

            {/* Refresh Button */}
            <button
              onClick={() => fetchSubscribers(true)}
              disabled={refreshing}
              className="border border-black/15 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>
      </div>

      {/* =====================================
          ERROR
      ====================================== */}

      {errorMessage && (
        <div className="mt-6 border border-[#F22B2B]/30 bg-white px-5 py-4 text-sm text-[#F22B2B]">
          {errorMessage}
        </div>
      )}

      {/* =====================================
          STATS
      ====================================== */}

      <div className="grid gap-4 py-8 sm:grid-cols-3">

        <div className="border border-black/10 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
              Total Subscribers
            </span>

            <Users
              size={18}
              strokeWidth={1.5}
            />
          </div>

          <p className="mt-5 text-4xl font-bold">
            {totalSubscribers}
          </p>
        </div>

        <div className="border border-black/10 bg-white p-6">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
            Active Subscribers
          </span>

          <p className="mt-5 text-4xl font-bold">
            {activeSubscribers}
          </p>
        </div>

        <div className="border border-black/10 bg-white p-6">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
            Inactive Subscribers
          </span>

          <p className="mt-5 text-4xl font-bold">
            {inactiveSubscribers}
          </p>
        </div>

      </div>

      {/* =====================================
          SEARCH
      ====================================== */}

      <div className="mb-6">
        <div className="relative max-w-xl">

          <Search
            size={18}
            strokeWidth={1.5}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999999]"
          />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search subscribers..."
            className="h-12 w-full border border-black/15 bg-white pl-11 pr-4 text-sm outline-none transition-colors placeholder:text-[#999999] focus:border-[#F22B2B]"
          />

        </div>
      </div>

      {/* =====================================
          TABLE
      ====================================== */}

      <div className="border border-black/10 bg-white">

        {loading ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-[#666666]">
              Loading subscribers...
            </p>
          </div>
        ) : filteredSubscribers.length === 0 ? (
          <div className="px-6 py-16 text-center">

            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F22B2B]">
              No Subscribers
            </p>

            <h2 className="mt-3 text-2xl font-bold">
              No matching subscribers found.
            </h2>

            <p className="mt-3 text-sm text-[#666666]">
              Try a different search term.
            </p>

          </div>
        ) : (
          <>
            {/* DESKTOP */}

            <div className="hidden overflow-x-auto md:block">

              <table className="w-full border-collapse">

                <thead>
                  <tr className="border-b border-black/10 text-left">

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
                      Email
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
                      Subscribed
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
                      Status
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
                      Actions
                    </th>

                  </tr>
                </thead>

                <tbody>

                  {filteredSubscribers.map(
                    (subscriber) => (
                      <tr
                        key={subscriber.id}
                        className="border-b border-black/10 last:border-b-0"
                      >

                        <td className="px-6 py-5 text-sm font-medium">
                          {subscriber.email}
                        </td>

                        <td className="px-6 py-5 text-sm text-[#666666]">
                          {formatDate(
                            subscriber.subscribed_at
                          )}
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() =>
                              toggleSubscriber(
                                subscriber
                              )
                            }
                            className={`text-xs font-semibold uppercase tracking-[0.12em] ${subscriber.is_active
                                ? "text-[#0A0A0A]"
                                : "text-[#999999]"
                              }`}
                          >
                            {subscriber.is_active
                              ? "Active"
                              : "Inactive"}
                          </button>
                        </td>

                        <td className="px-6 py-5 text-right">

                          <button
                            onClick={() =>
                              deleteSubscriber(
                                subscriber.id
                              )
                            }
                            disabled={
                              deletingId ===
                              subscriber.id
                            }
                            aria-label="Delete subscriber"
                            className="border border-black/10 p-2 text-[#666666] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-40"
                          >
                            <Trash2
                              size={16}
                              strokeWidth={1.5}
                            />
                          </button>

                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>

            {/* MOBILE */}

            <div className="divide-y divide-black/10 md:hidden">

              {filteredSubscribers.map(
                (subscriber) => (
                  <div
                    key={subscriber.id}
                    className="p-5"
                  >

                    <p className="break-all text-sm font-medium">
                      {subscriber.email}
                    </p>

                    <p className="mt-2 text-xs text-[#666666]">
                      {formatDate(
                        subscriber.subscribed_at
                      )}
                    </p>

                    <div className="mt-5 flex items-center justify-between">

                      <button
                        onClick={() =>
                          toggleSubscriber(
                            subscriber
                          )
                        }
                        className={`text-xs font-semibold uppercase tracking-[0.12em] ${subscriber.is_active
                            ? "text-[#0A0A0A]"
                            : "text-[#999999]"
                          }`}
                      >
                        {subscriber.is_active
                          ? "Active"
                          : "Inactive"}
                      </button>

                      <button
                        onClick={() =>
                          deleteSubscriber(
                            subscriber.id
                          )
                        }
                        disabled={
                          deletingId ===
                          subscriber.id
                        }
                        className="border border-black/10 p-2 text-[#666666] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
                      >
                        <Trash2
                          size={16}
                          strokeWidth={1.5}
                        />
                      </button>

                    </div>

                  </div>
                )
              )}

            </div>
          </>
        )}

      </div>

      {/* =====================================
          RESULT COUNT
      ====================================== */}

      {!loading &&
        filteredSubscribers.length > 0 && (
          <div className="mt-4 text-xs uppercase tracking-[0.12em] text-[#999999]">
            Showing {filteredSubscribers.length} of{" "}
            {subscribers.length} subscribers
          </div>
        )}

    </div>
  );
}