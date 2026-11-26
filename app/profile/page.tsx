
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ProfileDashboard from "@/components/profile/ProfileDashboard";
import {
  ArrowLeft,
  ArrowUpRight,
  RefreshCw,
  UserRound,
} from "lucide-react";

type Profile = {
  full_name: string | null;
  avatar_url: string | null;
  created_at: string | null;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return "Unable to verify your account. Please try again.";
}

/**
 * Detects missing or expired Supabase authentication sessions.
 */
function isSessionMissing(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const err = error as {
    name?: string;
    code?: string;
    message?: string;
  };

  const errorName = err.name?.toLowerCase() ?? "";
  const errorCode = err.code?.toLowerCase() ?? "";
  const errorMessage = err.message?.toLowerCase() ?? "";

  return (
    errorName === "authsessionmissingerror" ||
    errorCode === "authsessionmissingerror" ||
    errorMessage.includes("auth session missing") ||
    errorMessage.includes("session missing")
  );
}

export default function ProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const mountedRef = useRef(false);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const redirectToLogin = useCallback(() => {
    router.replace("/login?next=%2Fprofile");
  }, [router]);

  const loadProfile = useCallback(async () => {
    if (mountedRef.current) {
      setLoading(true);
      setLoadError("");
    }

    try {
      // Verify the current authenticated user.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      // A missing session after logout is an expected state.
      if (authError) {
        if (isSessionMissing(authError)) {
          redirectToLogin();
          return;
        }

        throw authError;
      }

      // No authenticated user: redirect to login.
      if (!user) {
        redirectToLogin();
        return;
      }

      if (!mountedRef.current) return;

      // Read profile information from Supabase Auth metadata.
      // No public.profiles table is required.
      const metadata = user.user_metadata ?? {};

      const fullName =
        typeof metadata.full_name === "string"
          ? metadata.full_name
          : typeof metadata.name === "string"
            ? metadata.name
            : null;

      const avatarUrl =
        typeof metadata.avatar_url === "string"
          ? metadata.avatar_url
          : typeof metadata.picture === "string"
            ? metadata.picture
            : null;

      setEmail(user.email ?? "");

      setProfile({
        full_name: fullName,
        avatar_url: avatarUrl,
        created_at: user.created_at ?? null,
      });

      // Load the authenticated user's bookmark count.
      // This is supplementary, so bookmark errors won't block the dashboard.
      const {
        count,
        error: bookmarkError,
      } = await supabase
        .from("bookmarks")
        .select("*", {
          count: "exact",
          head: true,
        })
        .eq("user_id", user.id);

      if (!mountedRef.current) return;

      if (bookmarkError) {
        console.warn(
          "Profile: bookmark count could not be loaded:",
          bookmarkError.message
        );

        setBookmarkCount(0);
      } else {
        setBookmarkCount(count ?? 0);
      }
    } catch (error) {
      // Handle session expiration or logout.
      if (isSessionMissing(error)) {
        redirectToLogin();
        return;
      }

      console.error("Profile page loading error:", error);

      if (mountedRef.current) {
        setLoadError(getErrorMessage(error));
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [redirectToLogin, supabase]);

  useEffect(() => {
    mountedRef.current = true;

    void loadProfile();

    return () => {
      mountedRef.current = false;
    };
  }, [loadProfile]);

  return (
    <main
      data-tna-profile-page
      className="min-h-screen bg-[#f4f1e9] text-[#171717]"
    >
      <div className="mx-auto min-h-screen max-w-[1340px] px-4 pb-24 pt-5 sm:px-7 sm:pt-7 lg:px-10">

        {/* Top navigation */}
        <div className="flex items-center justify-between border-b border-[#c9c4ba] pb-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.15em] text-[#625f58] transition-colors hover:text-[#c82026]"
          >
            <ArrowLeft size={14} />
            Back to The Next Angle
          </Link>

          <span className="text-[9px] font-black uppercase tracking-[0.17em] text-[#c82026]">
            Reader Account
          </span>
        </div>

        {/* Profile page heading */}
        <section className="grid gap-5 border-b-[3px] border-[#171717] py-6 sm:grid-cols-[1fr_auto] sm:items-end sm:py-7">
          <div>
            <p className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#c82026]">
              <span className="h-[2px] w-5 bg-[#c82026]" />
              The Next Angle / My Account
            </p>

            <h1 className="mt-3 text-3xl font-black uppercase leading-none tracking-[-0.045em] sm:text-4xl lg:text-[2.75rem]">
              Your Reading{" "}
              <span className="text-[#c82026]">Space.</span>
            </h1>

            <p className="mt-3 max-w-xl text-xs leading-5 text-[#625f58] sm:text-sm">
              Manage your saved stories, reading activity and account details
              in one place.
            </p>
          </div>

          <div className="flex min-w-0 items-center gap-3 border-l-[3px] border-[#c82026] bg-[#fbfaf6] px-4 py-3 sm:min-w-[250px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#171717] text-white">
              <UserRound size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#8a857c]">
                Signed in as
              </p>

              <p className="mt-1 truncate text-xs font-bold">
                {email || "Reader"}
              </p>
            </div>
          </div>
        </section>

        {/* Loading state */}
        {loading ? (
          <section
            aria-label="Loading profile"
            className="py-7"
          >
            <div className="mb-4 h-5 w-44 animate-pulse bg-[#dedbd3]" />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-28 animate-pulse bg-[#e9e6de]" />
              <div className="h-28 animate-pulse bg-[#e9e6de]" />
              <div className="h-28 animate-pulse bg-[#e9e6de]" />
            </div>

            <p className="mt-4 text-[9px] font-bold uppercase tracking-[0.15em] text-[#8a857c]">
              Loading your reading space...
            </p>
          </section>
        ) : loadError ? (
          /* Actual authentication or loading error */
          <section
            role="alert"
            className="my-7 border-l-4 border-[#c82026] bg-[#fbfaf6] p-5 sm:p-6"
          >
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#c82026]">
              Account / Authentication error
            </p>

            <h2 className="mt-2 text-xl font-black uppercase tracking-tight">
              We couldn&apos;t verify your account.
            </h2>

            <p className="mt-2 break-words text-sm leading-6 text-[#625f58]">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => void loadProfile()}
              className="mt-5 inline-flex h-10 items-center gap-2 bg-[#171717] px-4 text-[9px] font-black uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#c82026]"
            >
              <RefreshCw size={13} />
              Try Again
            </button>
          </section>
        ) : (
          /* Authenticated account dashboard */
          <section className="py-6 sm:py-7">
            <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#c9c4ba] pb-2">
              <h2 className="text-[10px] font-black uppercase tracking-[0.18em]">
                Account Dashboard
              </h2>

              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777168]">
                {bookmarkCount} saved{" "}
                {bookmarkCount === 1 ? "story" : "stories"}
              </span>
            </div>

            <div className="[&_button]:rounded-none [&_a]:rounded-none [&_img]:rounded-none">
              <ProfileDashboard
                profile={{
                  full_name: profile?.full_name,
                  email,
                  avatar_url: profile?.avatar_url,
                  created_at: profile?.created_at,
                }}
                bookmarkCount={bookmarkCount}
                readingCount={0}
              />
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="mt-6 border-t border-[#c9c4ba] pt-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#8a857c]">
              The Next Angle / See The Story Differently
            </p>

            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[8px] font-black uppercase tracking-[0.14em] text-[#c82026] hover:text-[#171717]"
            >
              Explore <ArrowUpRight size={11} />
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
