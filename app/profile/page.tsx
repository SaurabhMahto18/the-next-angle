
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ProfileDashboard from "@/components/profile/ProfileDashboard";

type Profile = {
  full_name: string | null;
  avatar_url: string | null;
  created_at: string | null;
};

function logSupabaseError(label: string, error: unknown) {
  console.error(label, error);

  if (error instanceof Error) {
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
  } else {
    try {
      console.error(
        "Serialized error:",
        JSON.stringify(error, Object.getOwnPropertyNames(
          (error && typeof error === "object") ? error : {}
        ))
      );
    } catch {
      console.error("Unserializable error:", String(error));
    }
  }
}

export default function ProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        // 1. Read the current local session
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          logSupabaseError("Supabase Session Error:", sessionError);
          throw sessionError;
        }

        if (!session?.user) {
          router.replace("/login");
          return;
        }

        const user = session.user;

        if (!active) return;

        setEmail(user.email ?? "");

        // 2. Fetch profile information
        const {
          data: profileData,
          error: profileError,
        } = await supabase
          .from("profiles")
          .select("full_name, avatar_url, created_at")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          logSupabaseError("Profile Table Error:", profileError);
          throw profileError;
        }

        // 3. Fetch bookmark count
        const {
          count,
          error: bookmarkError,
        } = await supabase
          .from("bookmarks")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);

        if (bookmarkError) {
          logSupabaseError("Bookmarks Table Error:", bookmarkError);
          throw bookmarkError;
        }

        if (!active) return;

        setProfile(profileData);
        setBookmarkCount(count ?? 0);
      } catch (error) {
        logSupabaseError("Profile Loading Failed:", error);

        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load your profile. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  if (loading) {
    return (
      <main className="min-h-screen bg-white px-5 py-16 text-black">
        <div className="mx-auto max-w-5xl animate-pulse">
          <div className="mb-6 h-8 w-48 bg-gray-200" />
          <div className="h-40 bg-gray-100" />
          <div className="mt-6 h-28 bg-gray-100" />
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="min-h-screen bg-white px-5 py-16 text-black">
        <div className="mx-auto max-w-5xl border border-red-200 p-6">
          <h1 className="text-xl font-bold">Unable to load profile</h1>
          <p className="mt-3 text-sm text-gray-600">{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 bg-black px-5 py-3 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-black">
      <div className="mx-auto max-w-5xl">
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
    </main>
  );
}
