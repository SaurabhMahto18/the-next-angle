"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import InternalLinkPicker from "./articles/InternalLinkPicker";
import ArticleRichTextEditor, {
  type ArticleRichTextEditorRef,
} from "./articles/ArticleRichTextEditor";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Category = {
  id: string;
  name: string;
};

type Author = {
  id: string;
  name: string;
};

type ArticleFormProps = {
  categories: Category[];
  authors: Author[];
};

export default function ArticleForm({
  categories,
  authors,
}: ArticleFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const editorRef =
    useRef<ArticleRichTextEditorRef>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [excerpt, setExcerpt] = useState("");

  const [content, setContent] = useState("");

  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [readingTime, setReadingTime] = useState("4");

  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isDaily, setIsDaily] = useState(false);

  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] =
    useState("");

  const [coverImage, setCoverImage] =
    useState<File | null>(null);

  const [coverPreview, setCoverPreview] =
    useState("");

  const [status, setStatus] = useState<
    "draft" | "scheduled" | "published"
  >("draft");

  const [scheduledAt, setScheduledAt] =
    useState("");

  const [saving, setSaving] = useState(false);
  const [savingStatus, setSavingStatus] = useState<"draft" | "scheduled" | "published" | null>(null);
  const [uploading, setUploading] =
    useState(false);

  const [message, setMessage] = useState("");

  /* --------------------------------
     AUTO SLUG
  --------------------------------- */

  useEffect(() => {
    if (!title) {
      setSlug("");
      return;
    }

    const generatedSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    setSlug(generatedSlug);
  }, [title]);

  /* --------------------------------
     WORD COUNT
  --------------------------------- */

  const wordCount = useMemo(() => {
    return content
      .replace(/[#>*_`~-]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }, [content]);

  useEffect(() => {
    if (!coverPreview) return;
    return () => URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  /* --------------------------------
     IMAGE CHANGE
  --------------------------------- */

  function handleImageChange(file: File | null) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5MB.");
      return;
    }

    setCoverImage(file);
    setCoverPreview(URL.createObjectURL(file));
    setMessage("");
  }

  /* --------------------------------
     UPLOAD IMAGE
  --------------------------------- */

  async function uploadCoverImage() {
    if (!coverImage) return "";

    setUploading(true);

    const extension =
      coverImage.name.split(".").pop() || "jpg";

    const fileName =
      `${crypto.randomUUID()}.${extension}`;

    const filePath = `covers/${fileName}`;

    const { error } =
      await supabase.storage
        .from("article-images")
        .upload(filePath, coverImage, {
          cacheControl: "3600",
          upsert: false,
        });

    setUploading(false);

    if (error) {
      console.error(error);
      throw new Error(
        "Cover image upload failed."
      );
    }

    const { data } =
      supabase.storage
        .from("article-images")
        .getPublicUrl(filePath);

    return data.publicUrl;
  }

  function getLocalDateTimeMin() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  /* --------------------------------
     SAVE ARTICLE
  --------------------------------- */

  async function handleSave(
    saveStatus:
      | "draft"
      | "scheduled"
      | "published",
    selectedScheduledAt?: string
  ) {
    if (!title.trim()) {
      setMessage(
        "Article title is required."
      );
      return;
    }

    if (!slug.trim()) {
      setMessage("Slug is required.");
      return;
    }

    if (!categoryId) {
      setMessage(
        "Please select a category."
      );
      return;
    }

    if (!authorId) {
      setMessage(
        "Please select an author."
      );
      return;
    }

    if (!content.trim()) {
      setMessage(
        "Article content is required."
      );
      return;
    }

    if (
      saveStatus === "scheduled" &&
      !selectedScheduledAt
    ) {
      setMessage(
        "Please select a publish date and time."
      );
      return;
    }

    const scheduledDate =
      saveStatus === "scheduled" &&
      selectedScheduledAt
        ? new Date(selectedScheduledAt)
        : null;

    if (
      saveStatus === "scheduled" &&
      scheduledDate &&
      Number.isNaN(
        scheduledDate.getTime()
      )
    ) {
      setMessage(
        "Please select a valid schedule date and time."
      );
      return;
    }

    if (
      saveStatus === "scheduled" &&
      scheduledDate &&
      scheduledDate.getTime() <= Date.now()
    ) {
      setMessage(
        "Scheduled time must be in the future."
      );
      return;
    }

    setSaving(true);
    setSavingStatus(saveStatus);
    setMessage("");

    try {
      let finalCoverImageUrl: string | null =
        null;

      if (coverImage) {
        finalCoverImageUrl =
          await uploadCoverImage();
      }

      const articlePayload = {
        title: title.trim(),
        slug: slug.trim(),
        subtitle:
          subtitle.trim() || null,
        excerpt:
          excerpt.trim() || null,
        content: content.trim(),

        category_id: categoryId,
        author_id: authorId,

        reading_time: Math.max(
          1,
          Number(readingTime) || 1
        ),

        status: saveStatus,

        published_at:
          saveStatus === "published"
            ? new Date().toISOString()
            : null,

        scheduled_at:
          saveStatus === "scheduled" &&
          scheduledDate
            ? scheduledDate.toISOString()
            : null,

        is_featured: isFeatured,
        is_trending: isTrending,
        is_daily: isDaily,

        cover_image_url:
          finalCoverImageUrl,

        seo_title:
          seoTitle.trim() ||
          title.trim(),

        seo_description:
          seoDescription.trim() ||
          excerpt.trim() ||
          subtitle.trim() ||
          null,
      };

      const { error } = await supabase
        .from("articles")
        .insert(articlePayload);

      if (error) {
        console.error(
          "Article save error:",
          error
        );

        setMessage(error.message);
        return;
      }

      setStatus(saveStatus);

      if (saveStatus === "published") {
        setMessage(
          "Article published successfully."
        );
      } else if (
        saveStatus === "scheduled"
      ) {
        setMessage(
          "Article scheduled successfully."
        );
      } else {
        setMessage(
          "Draft saved successfully."
        );
      }

      router.push("/admin/articles");
      router.refresh();
    } catch (error) {
      console.error(
        "Unexpected article error:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the article."
      );
    } finally {
      setSaving(false);
      setSavingStatus(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1340px] min-w-0 space-y-5 pb-28 sm:space-y-7 sm:pb-8">

      {/* =========================================
          ARTICLE INFORMATION
      ========================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">

        <div className="mb-4 sm:mb-6">
          <h2 className="text-base font-semibold tracking-tight text-[#24262B] sm:text-lg">
            Article Information
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Add the basic information for your story.
          </p>
        </div>

        <div className="min-w-0 space-y-4 sm:space-y-5">

          {/* TITLE */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              Title
            </label>

            <input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Enter article title"
              className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 text-base sm:px-4 sm:text-lg outline-none transition focus:border-[#D52B2B]"
            />
          </div>

          {/* SLUG */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              Slug
            </label>

            <input
              value={slug}
              onChange={(e) =>
                setSlug(e.target.value)
              }
              placeholder="article-url-slug"
              className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 font-mono sm:px-4 text-sm outline-none transition focus:border-[#D52B2B]"
            />

            <p className="mt-2 text-xs text-black/40">
              /story/
              {slug || "article-slug"}
            </p>
          </div>

          {/* SUBTITLE */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              Subtitle
            </label>

            <input
              value={subtitle}
              onChange={(e) =>
                setSubtitle(e.target.value)
              }
              placeholder="Short supporting headline"
              className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 transition focus:border-[#D52B2B]"
            />
          </div>

          {/* EXCERPT */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              Excerpt
            </label>

            <textarea
              value={excerpt}
              onChange={(e) =>
                setExcerpt(e.target.value)
              }
              placeholder="Short summary of the article"
              rows={4}
              className="w-full resize-none border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 transition focus:border-[#D52B2B]"
            />
          </div>

        </div>
      </section>


      {/* =========================================
          STORY CONTENT
      ========================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">

        <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-6">

          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#24262B] sm:text-lg">
              Story Content
            </h2>

            <p className="mt-1 text-sm text-black/50">
              Write and format your article.
            </p>
          </div>

          <span className="text-xs text-black/40">
            {wordCount} words
          </span>

        </div>

        <div
          className="overflow-hidden border border-black/10"
          data-color-mode="light"
        >
          <ArticleRichTextEditor
            ref={editorRef}
            value={content}
            onChange={setContent}
          />
        </div>

        <p className="mt-3 text-xs text-black/40">
          Use the toolbar for headings, bold,
          italic, lists, quotes and links.
        </p>

        {/* INTERNAL LINKS */}

        <InternalLinkPicker
          onInsert={(markdown) => {
            editorRef.current?.insertMarkdown(
              markdown
            );

            editorRef.current?.focus();
          }}
        />

      </section>


      {/* =========================================
          ARTICLE SETTINGS
      ========================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">

        <div className="mb-4 sm:mb-6">
          <h2 className="text-base font-semibold tracking-tight text-[#24262B] sm:text-lg">
            Article Settings
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Control where and how the story appears.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

          {/* CATEGORY */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              Category
            </label>

            <select
              value={categoryId}
              onChange={(e) =>
                setCategoryId(e.target.value)
              }
              className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 focus:border-[#D52B2B]"
            >
              <option value="">
                Select category
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* AUTHOR */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              Author
            </label>

            <select
              value={authorId}
              onChange={(e) =>
                setAuthorId(e.target.value)
              }
              className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 focus:border-[#D52B2B]"
            >
              <option value="">
                Select author
              </option>

              {authors.map((author) => (
                <option
                  key={author.id}
                  value={author.id}
                >
                  {author.name}
                </option>
              ))}
            </select>
          </div>

          {/* READING TIME */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              Reading Time
            </label>

            <input
              type="number"
              min="1"
              value={readingTime}
              onChange={(e) =>
                setReadingTime(e.target.value)
              }
              className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 focus:border-[#D52B2B]"
            />
          </div>

        </div>


        {/* FLAGS */}

        <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-3">

          {/* FEATURED */}

          <label className="flex cursor-pointer items-center gap-3 border border-black/10 p-4 transition hover:border-black/30">

            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) =>
                setIsFeatured(
                  e.target.checked
                )
              }
              className="h-4 w-4 accent-[#D52B2B]"
            />

            <div>
              <p className="text-sm font-semibold text-[#24262B]">
                Featured
              </p>

              <p className="text-xs text-black/40">
                Show prominently
              </p>
            </div>

          </label>


          {/* TRENDING */}

          <label className="flex cursor-pointer items-center gap-3 border border-black/10 p-4 transition hover:border-black/30">

            <input
              type="checkbox"
              checked={isTrending}
              onChange={(e) =>
                setIsTrending(
                  e.target.checked
                )
              }
              className="h-4 w-4 accent-[#D52B2B]"
            />

            <div>
              <p className="text-sm font-semibold text-[#24262B]">
                Trending
              </p>

              <p className="text-xs text-black/40">
                Add to trending
              </p>
            </div>

          </label>


          {/* DAILY ANGLE */}

          <label className="flex cursor-pointer items-center gap-3 border border-black/10 p-4 transition hover:border-black/30">

            <input
              type="checkbox"
              checked={isDaily}
              onChange={(e) =>
                setIsDaily(
                  e.target.checked
                )
              }
              className="h-4 w-4 accent-[#D52B2B]"
            />

            <div>
              <p className="text-sm font-semibold text-[#24262B]">
                Daily Angle
              </p>

              <p className="text-xs text-black/40">
                Feature on Daily Angle
              </p>
            </div>

          </label>

        </div>

      </section>


      {/* =========================================
          COVER IMAGE
      ========================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">

        <div className="mb-4 sm:mb-6">
          <h2 className="text-base font-semibold tracking-tight text-[#24262B] sm:text-lg">
            Cover Image
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Recommended: 1600 × 900px.
            Maximum 5MB.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(260px,360px)]">

          <label className="flex min-h-36 cursor-pointer items-center justify-center border-2 border-dashed border-[#D9D5CA] bg-[#F7F6F2] p-6 text-center transition hover:border-[#D52B2B] sm:min-h-48 sm:p-10">

            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                handleImageChange(
                  e.target.files?.[0] ||
                    null
                )
              }
            />

            <div>
              <p className="font-medium">
                Choose cover image
              </p>

              <p className="mt-1 text-xs text-black/40">
                JPG, PNG or WebP
              </p>
            </div>

          </label>


          {coverPreview && (
            <div className="overflow-hidden border border-black/10">
              <img
                src={coverPreview}
                alt="Cover preview"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          )}

        </div>

      </section>


      {/* =========================================
          SEO
      ========================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">

        <div className="mb-4 sm:mb-6">
          <h2 className="text-base font-semibold tracking-tight text-[#24262B] sm:text-lg">
            SEO
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Optimize how this article appears
            in search engines.
          </p>
        </div>

        <div className="min-w-0 space-y-4 sm:space-y-5">

          {/* SEO TITLE */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              SEO Title
            </label>

            <input
              value={seoTitle}
              onChange={(e) =>
                setSeoTitle(e.target.value)
              }
              placeholder={
                title || "SEO title"
              }
              maxLength={70}
              className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 focus:border-[#D52B2B]"
            />

            <p className="mt-1 text-right text-xs text-black/40">
              {seoTitle.length}/70
            </p>
          </div>


          {/* SEO DESCRIPTION */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#24262B]">
              SEO Description
            </label>

            <textarea
              value={seoDescription}
              onChange={(e) =>
                setSeoDescription(
                  e.target.value
                )
              }
              placeholder={
                excerpt ||
                "Short description for search engines"
              }
              maxLength={160}
              rows={3}
              className="w-full resize-none border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 focus:border-[#D52B2B]"
            />

            <p className="mt-1 text-right text-xs text-black/40">
              {seoDescription.length}/160
            </p>
          </div>

        </div>

      </section>


      {/* =========================================
          PUBLISHING OPTIONS
      ========================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-6">

        <div className="mb-4 sm:mb-6">
          <h2 className="text-base font-semibold tracking-tight text-[#24262B] sm:text-lg">
            Publishing Options
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Publish this article now or
            schedule it for later.
          </p>
        </div>

        <div className="max-w-xl">

          <label
            htmlFor="scheduledAt"
            className="mb-2 block text-sm font-semibold text-[#24262B]"
          >
            Schedule Date & Time
          </label>

          <input
            id="scheduledAt"
            type="datetime-local"
            value={scheduledAt}
            min={getLocalDateTimeMin()}
            onChange={(event) => {
              setScheduledAt(
                event.target.value
              );
              setMessage("");
            }}
            className="w-full border border-black/10 bg-[#F7F5F0] min-h-12 px-3 py-3 outline-none sm:px-4 transition focus:border-[#D52B2B]"
          />

          <p className="mt-2 text-xs text-black/40">
            Choose a future date and time
            to automatically publish this article.
          </p>

        </div>

      </section>


      {/* =========================================
          SAVE BAR
      ========================================== */}

      <section className="sticky bottom-0 z-30 -mx-4 border-y border-[#DCD8CE] bg-white/95 p-3 shadow-[0_-8px_24px_rgba(16,17,20,0.08)] backdrop-blur sm:mx-0 sm:border sm:p-4">

        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">

          {/* MESSAGE */}

          <div className="min-w-0" aria-live="polite">
            {message && (
              <p
                className={
                  message
                    .toLowerCase()
                    .includes("success")
                    ? "break-words text-sm text-green-700"
                    : "break-words text-sm text-[#D52B2B]"
                }
              >
                {message}
              </p>
            )}
          </div>


          {/* BUTTONS */}

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:justify-end sm:gap-3">

            {/* SAVE DRAFT */}

            <button
              type="button"
              disabled={
                saving || uploading
              }
              onClick={() =>
                handleSave("draft")
              }
              className="min-h-12 w-full border border-black/15 px-4 py-3 text-sm font-medium transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-6"
            >
              {saving && savingStatus === "draft"
                ? "Saving..."
                : "Save Draft"}
            </button>


            {/* SCHEDULE */}

            <button
              type="button"
              disabled={
                saving ||
                uploading ||
                !scheduledAt
              }
              onClick={() =>
                handleSave(
                  "scheduled",
                  scheduledAt
                )
              }
              className="min-h-12 w-full border border-[#D52B2B] px-4 py-3 text-sm font-medium text-[#D52B2B] transition hover:bg-[#D52B2B]/5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-6"
            >
              {saving &&
              savingStatus === "scheduled"
                ? "Scheduling..."
                : "Schedule Publish"}
            </button>


            {/* PUBLISH NOW */}

            <button
              type="button"
              disabled={
                saving || uploading
              }
              onClick={() =>
                handleSave("published")
              }
              className="min-h-12 w-full bg-[#D52B2B] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#B92323] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-6"
            >
              {uploading
                ? "Uploading..."
                : saving &&
                    savingStatus === "published"
                  ? "Publishing..."
                  : "Publish Now"}
            </button>

          </div>

        </div>

      </section>

    </div>
  );
}