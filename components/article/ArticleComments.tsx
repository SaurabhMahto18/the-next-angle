"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  MessageCircle,
  Send,
  Trash2,
  X,
  LogIn,
  UserPlus,
  ArrowUpRight,
} from "lucide-react";
import Image from "next/image";

type Comment = {
  id: string;
  user_id: string;
  author_name: string;
  content: string;
  created_at: string;
};

type Props = {
  articleId: string;
};

export default function ArticleComments({ articleId }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  const loadComments = useCallback(async () => {
    const { data, error: commentsError } = await supabase
      .from("article_comments")
      .select("id, user_id, author_name, content, created_at")
      .eq("article_id", articleId)
      .order("created_at", { ascending: false });

    if (commentsError) {
      console.error("Comments loading error:", commentsError);
      setError("Unable to load comments.");
      return;
    }

    setComments(data ?? []);
  }, [articleId, supabase]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      setUserId(user?.id ?? null);
      setAuthChecked(true);

      await loadComments();

      if (active) setLoading(false);
    }

    void initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      setAuthChecked(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadComments]);

  function requireLogin() {
    if (!authChecked || userId) return false;

    setShowAuthModal(true);
    return true;
  }

  function goToAuth(path: "/login" | "/signup") {
    const returnTo =
      window.location.pathname +
      window.location.search +
      (window.location.hash || "#comments");

    router.push(`${path}?next=${encodeURIComponent(returnTo)}`);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (requireLogin()) return;

    const cleanContent = content.trim();

    if (!cleanContent) {
      setError("Please write a comment first.");
      return;
    }

    setPosting(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setShowAuthModal(true);
        return;
      }

      const name =
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Reader";

      const { error: insertError } = await supabase
        .from("article_comments")
        .insert({
          article_id: articleId,
          user_id: user.id,
          author_name: name,
          content: cleanContent,
        });

      if (insertError) throw insertError;

      setContent("");
      await loadComments();
    } catch (err) {
      console.error("Comment submission error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to post comment."
      );
    } finally {
      setPosting(false);
    }
  }

  async function deleteComment(commentId: string) {
    const confirmed = window.confirm("Delete this comment?");
    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("article_comments")
      .delete()
      .eq("id", commentId)
      .eq("user_id", userId);

    if (deleteError) {
      setError("Unable to delete comment.");
      console.error(deleteError);
      return;
    }

    setComments((current) =>
      current.filter((comment) => comment.id !== commentId)
    );
  }

  return (
    <section id="comments" className="mt-16 border-t border-black pt-10">
      <div className="mb-8 flex items-center gap-3">
        <MessageCircle size={24} />
        <h2 className="text-2xl font-black uppercase tracking-tight">
          Comments ({comments.length})
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="mb-10">
        <label
          htmlFor="article-comment"
          className="mb-3 block text-sm font-bold"
        >
          Join the conversation
        </label>

        <textarea
          id="article-comment"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onFocus={() => {
            if (authChecked && !userId) setShowAuthModal(true);
          }}
          maxLength={2000}
          rows={4}
          placeholder={
            authChecked && !userId
              ? "Sign in to join the conversation..."
              : "Write your thoughts..."
          }
          className="w-full resize-y border border-gray-300 bg-white p-4 text-sm outline-none focus:border-[#D52B2B]"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-gray-500">
            {content.length}/2000 characters
          </span>

          <button
            type="submit"
            disabled={posting || !content.trim()}
            className="flex items-center gap-2 bg-[#171717] px-5 py-3 text-sm font-bold uppercase text-white transition hover:bg-[#D52B2B] disabled:opacity-50"
          >
            <Send size={15} />
            {posting ? "Posting..." : "Post Comment"}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}
      </form>

      <div className="space-y-6">
        {loading ? (
          <p className="text-sm text-gray-500">Loading comments...</p>
        ) : comments.length === 0 ? (
          <div className="border border-gray-200 p-6 text-center">
            <MessageCircle className="mx-auto mb-3 text-gray-400" size={28} />
            <p className="font-bold">No comments yet.</p>
            <p className="mt-1 text-sm text-gray-500">
              Be the first to share your thoughts.
            </p>
          </div>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="border-b border-gray-200 pb-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold">{comment.author_name}</p>
                  <time className="mt-1 block text-xs text-gray-500">
                    {new Date(comment.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </div>

                {userId === comment.user_id && (
                  <button
                    type="button"
                    onClick={() => deleteComment(comment.id)}
                    aria-label="Delete comment"
                    className="text-gray-400 transition hover:text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                {comment.content}
              </p>
            </article>
          ))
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
            aria-labelledby="comment-auth-title"
            className="relative w-full max-w-[430px] border-t-4 border-[#D52B2B] bg-[#F7F6F0] p-6 text-[#171717] shadow-[0_24px_80px_rgba(0,0,0,0.3)] sm:p-9"
            onClick={(e) => e.stopPropagation()}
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

            <h3
              id="comment-auth-title"
              className="mt-3 max-w-xs font-serif text-[34px] font-bold leading-[1.02] tracking-[-0.045em] sm:text-[40px]"
            >
              Join the conversation.
            </h3>

            <p className="mt-4 text-[13px] leading-6 text-black/55">
              Sign in or create a free account to share your perspective and
              take part in the discussion.
            </p>

            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={() => goToAuth("/login")}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#171717] text-[10px] font-extrabold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#D52B2B]"
              >
                <LogIn size={16} />
                Login to continue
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
              Your voice matters. See the story differently.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
