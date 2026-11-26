
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CircleUserRound,
  PencilLine,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ProfileForm from "@/components/profile/ProfileForm";

type Profile = {
  full_name: string;
  avatar_url: string;
};

function getProfileError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return JSON.stringify(error) || "Unknown profile error";
}

export default function EditProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    avatar_url: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          router.replace("/login?next=%2Fprofile%2Fedit");
          return;
        }

        if (!active) return;

        setUserId(user.id);
        setEmail(user.email ?? "");

        setProfile({
          full_name:
            typeof user.user_metadata?.full_name === "string"
              ? user.user_metadata.full_name
              : "",
          avatar_url:
            typeof user.user_metadata?.avatar_url === "string"
              ? user.user_metadata.avatar_url
              : "",
        });
      } catch (err) {
        console.error("EDIT PROFILE LOAD ERROR:", err);

        if (active) {
          setError(getProfileError(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  return (
    <main className="min-h-[calc(100svh-4rem)] bg-[#f4f1e9] px-4 py-7 pb-12 text-[#171717] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/profile"
          className="mb-7 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] transition-colors hover:text-[#c82026]"
        >
          <ArrowLeft size={15} strokeWidth={2.5} />
          Back to Profile
        </Link>

        <header className="relative mb-7 border-y-[5px] border-[#171717] py-6 sm:py-8">
          <div className="max-w-2xl">
            <p className="mb-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#c82026]">
              <PencilLine size={14} />
              The Next Angle
              <span className="text-[#aaa49a]">/</span>
              Reader Account
            </p>

            <h1 className="text-4xl font-black uppercase leading-[0.92] tracking-[-0.055em] sm:text-6xl">
              Edit
              <span className="block text-[#c82026]">Profile.</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-[#625f58]">
              Keep your reader profile up to date. Your account email is shown
              below for reference.
            </p>
          </div>

          <div className="absolute bottom-5 right-0 hidden text-right text-[9px] font-bold uppercase leading-5 tracking-[0.2em] text-[#8a857c] md:block">
            Reader account
            <br />
            Personal details
          </div>
        </header>

        <div className="mb-3 flex items-center justify-between border-b border-[#c9c4ba] pb-2">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#777168]">
            Profile details
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#777168]">
            TNA / 01
          </span>
        </div>

        {loading ? (
          <div className="animate-pulse border border-[#c9c4ba] bg-[#fbfaf6] p-5 sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="h-11 w-11 bg-[#dedbd3]" />
              <div className="space-y-2">
                <div className="h-3 w-32 bg-[#dedbd3]" />
                <div className="h-3 w-48 bg-[#e5e1d9]" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-12 bg-[#e5e1d9]" />
              <div className="h-12 bg-[#e5e1d9]" />
              <div className="h-12 w-40 bg-[#dedbd3]" />
            </div>
          </div>
        ) : error ? (
          <p
            role="alert"
            className="border-l-4 border-[#c82026] bg-[#fff4f2] px-4 py-3 text-sm text-[#a51d22]"
          >
            {error}
          </p>
        ) : userId ? (
          <section className="border border-[#c9c4ba] bg-[#fbfaf6] p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-[#e1ddd5] pb-5">
              <span className="flex h-11 w-11 items-center justify-center bg-[#171717] text-white">
                <CircleUserRound size={21} />
              </span>

              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#c82026]">
                  Your information
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-[#171717]">
                  {email}
                </p>
              </div>
            </div>

            <ProfileForm
              userId={userId}
              initialName={profile.full_name}
              initialAvatar={profile.avatar_url}
              email={email}
            />
          </section>
        ) : null}

        <footer className="mt-10 flex flex-col gap-2 border-t border-[#c9c4ba] pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a857c] sm:flex-row sm:items-center sm:justify-between">
          <span>The Next Angle / Reader Account</span>

          <Link
            href="/profile"
            className="inline-flex items-center gap-1 hover:text-[#c82026]"
          >
            Return to profile <ArrowUpRight size={12} />
          </Link>
        </footer>
      </div>
    </main>
  );
}
