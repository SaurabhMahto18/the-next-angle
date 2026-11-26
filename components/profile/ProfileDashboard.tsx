
"use client";

import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  Settings,
  UserRound,
  ArrowUpRight,
  PencilLine,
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
  const email = profile?.email?.trim() || "";

  const name =
    profile?.full_name?.trim() ||
    (email ? email.split("@")[0] : "Reader");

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
      description: "Update your name and profile image",
      href: "/profile/edit",
      icon: PencilLine,
    },
    {
      label: "Saved Articles",
      description: "Access your bookmarked stories",
      href: "/profile/bookmarks",
      icon: Bookmark,
    },
    {
      label: "Reading History",
      description: "Continue reading your recently viewed stories",
      href: "/profile/history",
      icon: BookOpen,
    },
    {
      label: "Account Settings",
      description: "Manage your account and security",
      href: "/profile/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="bg-[#f7f6f2] text-[#171717]">
      <div className="mx-auto max-w-[1100px] px-0 py-4 sm:px-2 sm:py-6">

        {/* Account heading */}
        <div className="mb-5 border-b border-[#c9c4ba] pb-4">
          <p className="mb-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#c82026]">
            The Next Angle / Reader Account
          </p>

          <h2 className="text-2xl font-black uppercase tracking-[-0.04em] sm:text-3xl">
            My Account<span className="text-[#c82026]">.</span>
          </h2>

          <p className="mt-2 text-xs leading-5 text-[#625f58] sm:text-sm">
            Manage your reading experience and account preferences.
          </p>
        </div>

        {/* Profile information */}
        <section className="mb-5 border border-[#dedbd3] bg-white p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

            <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden border border-[#dedbd3] bg-[#f0efeb]">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`${name}'s profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl font-black uppercase text-[#c82026]">
                  {name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[9px] font-black uppercase tracking-[0.18em] text-[#c82026]">
                Reader Account
              </p>

              <h3 className="break-words text-xl font-black uppercase tracking-[-0.035em] sm:text-2xl">
                {name}
              </h3>

              {email && (
                <p className="mt-1 flex items-center gap-2 break-all text-xs text-[#625f58]">
                  <Mail size={13} className="shrink-0" />
                  {email}
                </p>
              )}

              <p className="mt-2 text-[10px] text-[#8a857c]">
                Member since {memberSince}
              </p>
            </div>

            <Link
              href="/profile/edit"
              className="flex h-10 shrink-0 items-center justify-center gap-2 bg-[#171717] px-5 text-[10px] font-black uppercase tracking-wider text-white transition-colors hover:bg-[#c82026]"
            >
              <PencilLine size={14} />
              Edit Profile
            </Link>
          </div>
        </section>

        {/* Account statistics */}
        <section className="mb-7 grid grid-cols-2 gap-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group border border-[#dedbd3] bg-white p-4 transition-colors hover:border-[#171717] sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <Icon size={19} className="text-[#c82026]" />

                  <ArrowUpRight
                    size={16}
                    className="text-[#aaa49a] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>

                <p className="text-3xl font-black tracking-tight">
                  {stat.value}
                </p>

                <p className="mt-1 text-[9px] font-black uppercase tracking-[0.13em] text-[#777168] sm:text-[10px]">
                  {stat.label}
                </p>
              </Link>
            );
          })}
        </section>

        {/* Account menu */}
        <section>
          <div className="mb-3 flex items-center justify-between border-b border-[#c9c4ba] pb-2">
            <h3 className="text-[11px] font-black uppercase tracking-[0.17em]">
              Your Account
            </h3>

            <span className="text-[9px] font-bold uppercase tracking-wider text-[#8a857c]">
              Manage
            </span>
          </div>

          <div className="border-t border-[#dedbd3]">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3 border-b border-[#dedbd3] bg-white px-3 py-4 transition-colors hover:bg-[#f0efeb] sm:px-5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#f2f0ea] text-[#c82026]">
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-black uppercase tracking-wide">
                      {item.label}
                    </h4>

                    <p className="mt-1 text-[10px] leading-4 text-[#777168]">
                      {item.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-[#aaa49a] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        <div className="mt-6 border-t border-[#dedbd3] pt-4">
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#8a857c]">
            The Next Angle / Your account. Your reading experience.
          </p>
        </div>
      </div>
    </div>
  );
}
