"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Bookmark, X, LogIn, UserPlus, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type BookmarkButtonProps = {
  articleId: string;
  className?: string;
};

export default function BookmarkButton({
  articleId,
  className = "",
}: BookmarkButtonProps) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [userId, setUserId] = useState<string | null>(null);
  const [bookmarkId, setBookmarkId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkBookmark() {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        setUserId(null);
        setBookmarkId(null);
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("bookmarks")
        .select("id")
        .eq("user_id", user.id)
        .eq("article_id", articleId)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Bookmark check failed:", error);
        setMessage("Unable to check bookmark.");
      } else {
        setBookmarkId(data?.id ?? null);
      }

      setLoading(false);
    }

    void checkBookmark();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [articleId, supabase]);

  function goToAuth(path: "/login" | "/signup") {
    const params = new URLSearchParams(searchParams.toString());
    params.set("action", "bookmark");
    params.set("articleId", articleId);

    const currentUrl = `${pathname}${params.size ? `?${params.toString()}` : ""}${window.location.hash}`;
    router.push(`${path}?next=${encodeURIComponent(currentUrl)}`);
  }

  async function toggleBookmark() {
    setMessage("");

    if (loading || saving) return;

    if (!userId) {
      setShowAuthModal(true);
      return;
    }

    setSaving(true);

    try {
      if (bookmarkId) {
        const { error } = await supabase
          .from("bookmarks")
          .delete()
          .eq("id", bookmarkId)
          .eq("user_id", userId);

        if (error) throw error;
        setBookmarkId(null);
      } else {
        const { data, error } = await supabase
          .from("bookmarks")
          .insert({
            user_id: userId,
            article_id: articleId,
          })
          .select("id")
          .single();

        if (error) throw error;
        setBookmarkId(data.id);
      }
    } catch (error) {
      console.error("Bookmark update failed:", error);
      setMessage("Unable to update bookmark. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div>
        <button
          type="button"
          onClick={toggleBookmark}
          disabled={loading || saving}
          aria-pressed={Boolean(bookmarkId)}
          className={`inline-flex items-center gap-2 border border-black px-4 py-3 text-xs font-bold uppercase tracking-wide transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50 ${className}`}
        >
          <Bookmark size={16} fill={bookmarkId ? "currentColor" : "none"} />
          {loading
            ? "Loading..."
            : saving
              ? "Saving..."
              : bookmarkId
                ? "Saved"
                : "Save Article"}
        </button>

        {message && (
          <p role="status" className="mt-2 text-xs text-red-600">
            {message}
          </p>
        )}
      </div>

      {showAuthModal && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-[2px]"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bookmark-auth-title"
            className="relative w-full max-w-[430px] border-t-4 border-[#D52B2B] bg-[#F7F6F0] p-6 text-[#171717] shadow-[0_24px_80px_rgba(0,0,0,0.3)] sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              aria-label="Close popup"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-black/15 text-black/55 transition-colors hover:border-black hover:bg-black hover:text-white"
            >
              <X size={18} />
            </button>

            <Image
              src="/logo/logo.png"
              alt="The Next Angle"
              width={1278}
              height={148}
              priority
              unoptimized
              className="h-auto w-[190px] object-contain object-left"
            />

            <p className="mt-8 text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
              Reader account / The Next Angle
            </p>

            <h2
              id="bookmark-auth-title"
              className="mt-3 max-w-xs font-serif text-[34px] font-bold leading-[1.02] tracking-[-0.045em] sm:text-[40px]"
            >
              Keep this story close.
            </h2>

            <p className="mt-4 text-[13px] leading-6 text-black/55">
              Sign in or create a free account to save this article and read it
              whenever you want.
            </p>

            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={() => goToAuth("/login")}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#171717] text-[10px] font-extrabold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#D52B2B]"
              >
                <LogIn size={16} />
                Login to save
                <ArrowUpRight size={14} />
              </button>

              <button
                type="button"
                onClick={() => goToAuth("/signup")}
                className="flex h-12 w-full items-center justify-center gap-2 border border-black/20 bg-transparent text-[10px] font-extrabold uppercase tracking-[0.14em] transition-colors hover:border-[#D52B2B] hover:text-[#D52B2B]"
              >
                <UserPlus size={16} />
                Create free account
              </button>
            </div>

            <p className="mt-5 border-t border-black/10 pt-4 text-[9px] font-semibold uppercase tracking-[0.12em] text-black/35">
              Save stories. Return to what matters.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
