
"use client";

import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  Clock3,
  Settings,
  UserRound,
  ArrowUpRight,
  Edit3,
  LogOut,
  Mail,
} from "lucide-react";

type ProfileDashboardProps = {
  profile?: {
    full_name?: string | null;
    email?: string | null;
    avatar_url?: string | null;
    created_at?: string | null;
  };
  bookmarkCount?: number;
  readingCount?: number;
};

export default function ProfileDashboard({
  profile,
  bookmarkCount = 0,
  readingCount = 0,
}: ProfileDashboardProps) {
  const name = profile?.full_name || "Reader";
  const email = profile?.email || "";
  
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : "The Next Angle Reader";

  const stats = [
    {
      label: "Saved Articles",
      value: bookmarkCount,
      icon: Bookmark,
      href: "/profile/bookmarks",
    },
    {
      label: "Stories Read",
      value: readingCount,
      icon: BookOpen,
      href: "/profile/history",
    },
  ];

  const menuItems = [
    {
      label: "Edit Profile",
      description: "Update your personal information",
      href: "/profile/edit",
      icon: UserRound,
    },
    {
      label: "Saved Articles",
      description: "Your bookmarked stories",
      href: "/profile/bookmarks",
      icon: Bookmark,
    },
    {
      label: "Account Settings",
      description: "Manage your account and security",
      href: "/profile/settings",
      icon: Settings,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-[#171717]">
      <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:py-14">

        {/* PAGE HEADING */}

        <div className="mb-9 border-b border-black/15 pb-5">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
            The Next Angle / Reader Account
          </p>

          <h1 className="font-serif text-3xl font-bold sm:text-4xl">
            My Account
          </h1>

          <p className="mt-2 text-sm text-black/55">
            Manage your reading experience and account preferences.
          </p>
        </div>

        {/* PROFILE CARD */}

        <section className="mb-8 border border-black/10 bg-white p-5 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

            {/* AVATAR */}

            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-black/10 bg-[#F0F0EE]">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`${name}'s profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-serif text-3xl font-bold text-black/40">
                  {name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            {/* USER INFO */}

            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#D52B2B]">
                Reader Account
              </p>

              <h2 className="font-serif text-2xl font-bold">
                {name}
              </h2>

              {email && (
                <p className="mt-1 flex items-center gap-2 text-xs text-black/55">
                  <Mail size={13} />
                  {email}
                </p>
              )}

              <p className="mt-2 text-[10px] text-black/40">
                Member since {memberSince}
              </p>
            </div>

            {/* EDIT BUTTON */}

            <Link
              href="/profile/edit"
              className="flex h-10 items-center justify-center gap-2 bg-black px-5 text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#D52B2B]"
            >
              <Edit3 size={14} />
              Edit Profile
            </Link>
          </div>
        </section>

        {/* STATS */}

        <section className="mb-10 grid grid-cols-2 gap-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group border border-black/10 bg-white p-5 transition-colors hover:border-black sm:p-7"
              >
                <div className="mb-5 flex items-center justify-between">
                  <Icon size={19} className="text-[#D52B2B]" />

                  <ArrowUpRight
                    size={16}
                    className="text-black/30 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>

                <p className="font-serif text-3xl font-bold">
                  {stat.value}
                </p>

                <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-black/45">
                  {stat.label}
                </p>
              </Link>
            );
          })}
        </section>

        {/* ACCOUNT MENU */}

        <section>
          <div className="mb-4 flex items-center justify-between border-b border-black/15 pb-3">
            <h3 className="font-serif text-xl font-bold">
              Your Account
            </h3>

            <span className="text-[9px] font-bold uppercase tracking-wider text-black/35">
              Manage
            </span>
          </div>

          <div className="border-t border-black/10">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-4 border-b border-black/10 bg-white px-4 py-5 transition-colors hover:bg-[#F0F0EE] sm:px-6"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F3F3F1] text-[#D52B2B]">
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold">
                      {item.label}
                    </h4>

                    <p className="mt-1 text-[11px] text-black/45">
                      {item.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="shrink-0 text-black/30 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* FOOTER NOTE */}

        <div className="mt-10 border-t border-black/10 pt-5">
          <p className="text-[10px] uppercase tracking-wider text-black/35">
            Your account. Your reading experience.
          </p>
        </div>

      </div>
    </main>
  );
}
