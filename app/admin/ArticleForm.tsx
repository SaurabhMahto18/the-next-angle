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
    }
  }

  return (
    <div className="space-y-8">

      {/* =========================================
          ARTICLE INFORMATION
      ========================================== */}

      <section className="border border-black/10 bg-white p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Article Information
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Add the basic information for your story.
          </p>
        </div>

        <div className="space-y-5">

          {/* TITLE */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Title
            </label>

            <input
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              placeholder="Enter article title"
              className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 text-lg outline-none transition focus:border-[#F22B2B]"
            />
          </div>

          {/* SLUG */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Slug
            </label>

            <input
              value={slug}
              onChange={(e) =>
                setSlug(e.target.value)
              }
              placeholder="article-url-slug"
              className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 font-mono text-sm outline-none transition focus:border-[#F22B2B]"
            />

            <p className="mt-2 text-xs text-black/40">
              /story/
              {slug || "article-slug"}
            </p>
          </div>

          {/* SUBTITLE */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Subtitle
            </label>

            <input
              value={subtitle}
              onChange={(e) =>
                setSubtitle(e.target.value)
              }
              placeholder="Short supporting headline"
              className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none transition focus:border-[#F22B2B]"
            />
          </div>

          {/* EXCERPT */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Excerpt
            </label>

            <textarea
              value={excerpt}
              onChange={(e) =>
                setExcerpt(e.target.value)
              }
              placeholder="Short summary of the article"
              rows={4}
              className="w-full resize-none border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none transition focus:border-[#F22B2B]"
            />
          </div>

        </div>
      </section>


      {/* =========================================
          STORY CONTENT
      ========================================== */}

      <section className="border border-black/10 bg-white p-6">

        <div className="mb-6 flex items-end justify-between">

          <div>
            <h2 className="text-lg font-semibold">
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

      <section className="border border-black/10 bg-white p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Article Settings
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Control where and how the story appears.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">

          {/* CATEGORY */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category
            </label>

            <select
              value={categoryId}
              onChange={(e) =>
                setCategoryId(e.target.value)
              }
              className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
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
            <label className="mb-2 block text-sm font-medium">
              Author
            </label>

            <select
              value={authorId}
              onChange={(e) =>
                setAuthorId(e.target.value)
              }
              className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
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
            <label className="mb-2 block text-sm font-medium">
              Reading Time
            </label>

            <input
              type="number"
              min="1"
              value={readingTime}
              onChange={(e) =>
                setReadingTime(e.target.value)
              }
              className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
            />
          </div>

        </div>


        {/* FLAGS */}

        <div className="mt-6 grid gap-3 sm:grid-cols-3">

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
              className="h-4 w-4 accent-[#F22B2B]"
            />

            <div>
              <p className="text-sm font-medium">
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
              className="h-4 w-4 accent-[#F22B2B]"
            />

            <div>
              <p className="text-sm font-medium">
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
              className="h-4 w-4 accent-[#F22B2B]"
            />

            <div>
              <p className="text-sm font-medium">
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

      <section className="border border-black/10 bg-white p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Cover Image
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Recommended: 1600 × 900px.
            Maximum 5MB.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_360px]">

          <label className="flex cursor-pointer items-center justify-center border-2 border-dashed border-black/10 bg-[#F7F5F0] p-10 text-center transition hover:border-[#F22B2B]">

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

      <section className="border border-black/10 bg-white p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            SEO
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Optimize how this article appears
            in search engines.
          </p>
        </div>

        <div className="space-y-5">

          {/* SEO TITLE */}

          <div>
            <label className="mb-2 block text-sm font-medium">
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
              className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
            />

            <p className="mt-1 text-right text-xs text-black/40">
              {seoTitle.length}/70
            </p>
          </div>


          {/* SEO DESCRIPTION */}

          <div>
            <label className="mb-2 block text-sm font-medium">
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
              className="w-full resize-none border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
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

      <section className="border border-black/10 bg-white p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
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
            className="mb-2 block text-sm font-medium"
          >
            Schedule Date & Time
          </label>

          <input
            id="scheduledAt"
            type="datetime-local"
            value={scheduledAt}
            min={
              new Date()
                .toISOString()
                .slice(0, 16)
            }
            onChange={(event) => {
              setScheduledAt(
                event.target.value
              );
              setMessage("");
            }}
            className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none transition focus:border-[#F22B2B]"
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

      <section className="sticky bottom-0 z-20 border border-black/10 bg-white p-4 shadow-lg">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          {/* MESSAGE */}

          <div>
            {message && (
              <p
                className={
                  message
                    .toLowerCase()
                    .includes("success")
                    ? "text-sm text-green-600"
                    : "text-sm text-[#F22B2B]"
                }
              >
                {message}
              </p>
            )}
          </div>


          {/* BUTTONS */}

          <div className="flex flex-wrap gap-3">

            {/* SAVE DRAFT */}

            <button
              type="button"
              disabled={
                saving || uploading
              }
              onClick={() =>
                handleSave("draft")
              }
              className="border border-black/15 px-6 py-3 text-sm font-medium transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && status === "draft"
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
              className="border border-[#F22B2B] px-6 py-3 text-sm font-medium text-[#F22B2B] transition hover:bg-[#F22B2B]/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving &&
              status === "scheduled"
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
              className="bg-[#F22B2B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#d92323] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading
                ? "Uploading..."
                : saving &&
                    status === "published"
                  ? "Publishing..."
                  : "Publish Now"}
            </button>

          </div>

        </div>

      </section>

    </div>
  );
}