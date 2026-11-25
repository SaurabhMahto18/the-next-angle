
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ProfileForm from "@/components/profile/ProfileForm";

type Profile = {
  full_name: string | null;
  avatar_url: string | null;
};

export default function EditProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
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

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, avatar_url")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (!active) return;

        setUserId(user.id);
        setEmail(user.email ?? "");
        setProfile(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your profile."
          );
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
    <main className="min-h-screen bg-white px-5 py-12 text-black">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/profile"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide hover:text-red-600"
        >
          <ArrowLeft size={17} />
          Back to Profile
        </Link>

        <div className="mb-8 border-b-4 border-black pb-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            The Next Angle / Account
          </p>
          <h1 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
            Edit Profile
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Update your reader profile information.
          </p>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-gray-100" />
            <div className="h-12 bg-gray-100" />
            <div className="h-12 w-40 bg-gray-100" />
          </div>
        ) : error ? (
          <p role="alert" className="border border-red-600 p-4 text-sm">
            {error}
          </p>
        ) : userId ? (
          <ProfileForm
            userId={userId}
            initialName={profile?.full_name ?? ""}
            initialAvatar={profile?.avatar_url ?? ""}
            email={email}
          />
        ) : null}
      </div>
    </main>
  );
}
