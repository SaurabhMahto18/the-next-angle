
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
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

  const [userId, setUserId] = useState<string | null>(null);
  const [bookmarkId, setBookmarkId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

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

    checkBookmark();

    return () => {
      active = false;
    };
  }, [articleId, supabase]);

  async function toggleBookmark() {
    setMessage("");

    if (loading || saving) return;

    if (!userId) {
      router.push("/login");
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
    <div>
      <button
        type="button"
        onClick={toggleBookmark}
        disabled={loading || saving}
        aria-pressed={Boolean(bookmarkId)}
        className={`inline-flex items-center gap-2 border border-black px-4 py-3 text-xs font-bold uppercase tracking-wide transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50 ${className}`}
      >
        <Bookmark
          size={16}
          fill={bookmarkId ? "currentColor" : "none"}
        />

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
  );
}
