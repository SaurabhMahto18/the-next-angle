"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import ArticleRichTextEditor, {
  type ArticleRichTextEditorRef,
} from "./articles/ArticleRichTextEditor";

import InternalLinkPicker from "./articles/InternalLinkPicker";
import CategorySelector from "./articles/CategorySelector";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
};

type Author = {
  id: string;
  name: string;
};

type ArticleStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

type Article = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  content: string | null;
  category_id: string | null;
  author_id: string | null;
  reading_time: number | null;
  status: string;
  published_at: string | null;
  scheduled_at: string | null;
  is_featured: boolean;
  is_trending: boolean;
  is_daily: boolean;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
};

type ArticleCategory = {
  category_id: string;
  is_primary: boolean;
};

type Props = {
  article: Article;
  categories: Category[];
  authors: Author[];
  articleCategories?: ArticleCategory[];
};

/* =========================================================
   DATE HELPERS
========================================================= */

function formatIndiaDateTimeInput(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function indiaDateTimeToUTCISOString(value: string) {
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/
  );

  if (!match) {
    return null;
  }

  const [, year, month, day, hour, minute] = match;

  const utcMillis =
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute)
    ) -
    5.5 * 60 * 60 * 1000;

  return new Date(utcMillis).toISOString();
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EditArticleForm({
  article,
  categories,
  authors,
  articleCategories = [],
}: Props) {
  const supabase = createClient();
  const router = useRouter();

  /* =======================================================
     EDITOR REF
  ======================================================= */

  const editorRef =
    useRef<ArticleRichTextEditorRef>(null);

  /* =======================================================
     ARTICLE STATE
  ======================================================= */

  const [title, setTitle] = useState(
    article.title || ""
  );

  const [slug, setSlug] = useState(
    article.slug || ""
  );

  const [subtitle, setSubtitle] = useState(
    article.subtitle || ""
  );

  const [excerpt, setExcerpt] = useState(
    article.excerpt || ""
  );

  const [content, setContent] = useState(
    article.content || ""
  );

  const initialCategoryIds = articleCategories.length
    ? articleCategories.map((item) => item.category_id)
    : article.category_id
      ? [article.category_id]
      : [];

  const initialPrimaryCategoryId =
    articleCategories.find((item) => item.is_primary)?.category_id ??
    article.category_id ??
    initialCategoryIds[0] ??
    "";

  const [selectedCategoryIds, setSelectedCategoryIds] =
    useState<string[]>(initialCategoryIds);

  const [primaryCategoryId, setPrimaryCategoryId] =
    useState(initialPrimaryCategoryId);

  const [authorId, setAuthorId] =
    useState(article.author_id || "");

  const [readingTime, setReadingTime] =
    useState(
      String(article.reading_time || 1)
    );

  /* =======================================================
     STATUS
  ======================================================= */

  const [status, setStatus] =
    useState<ArticleStatus>(
      article.status === "scheduled"
        ? "scheduled"
        : article.status === "published"
          ? "published"
          : article.status === "archived"
            ? "archived"
            : "draft"
    );

  /* =======================================================
     SCHEDULE
  ======================================================= */

  const [scheduledAt, setScheduledAt] =
    useState(
      article.scheduled_at
        ? formatIndiaDateTimeInput(
          article.scheduled_at
        )
        : ""
    );

  /* =======================================================
     EDITORIAL FLAGS
  ======================================================= */

  const [isFeatured, setIsFeatured] =
    useState(
      article.is_featured || false
    );

  const [isTrending, setIsTrending] =
    useState(
      article.is_trending || false
    );

  const [isDaily, setIsDaily] =
    useState(
      article.is_daily || false
    );

  /* =======================================================
     SEO
  ======================================================= */

  const [seoTitle, setSeoTitle] =
    useState(
      article.seo_title || ""
    );

  const [seoDescription, setSeoDescription] =
    useState(
      article.seo_description || ""
    );

  /* =======================================================
     COVER IMAGE
  ======================================================= */

  const [coverImageUrl, setCoverImageUrl] =
    useState(
      article.cover_image_url || ""
    );

  const [coverImage, setCoverImage] =
    useState<File | null>(null);

  const [coverPreview, setCoverPreview] =
    useState(
      article.cover_image_url || ""
    );

  useEffect(() => {
    if (!coverPreview.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  /* =======================================================
     UI STATE
  ======================================================= */

  const [saving, setSaving] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  /* =======================================================
     WORD COUNT
  ======================================================= */

  const wordCount = content
    .replace(/[#>*_`~-]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  /* =======================================================
     IMAGE CHANGE
  ======================================================= */

  function handleImageChange(
    file: File | null
  ) {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setMessage(
        "Please select a valid image."
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage(
        "Image must be smaller than 5MB."
      );
      return;
    }

    setCoverImage(file);

    setCoverPreview(
      URL.createObjectURL(file)
    );

    setMessage("");
  }

  /* =======================================================
     UPLOAD IMAGE
  ======================================================= */

  async function uploadCoverImage() {
    if (!coverImage) {
      return coverImageUrl;
    }

    setUploading(true);

    try {
      const extension =
        coverImage.name.split(".").pop() ||
        "jpg";

      const fileName =
        `${crypto.randomUUID()}.${extension}`;

      const filePath =
        `covers/${fileName}`;

      const { error } =
        await supabase.storage
          .from("article-images")
          .upload(
            filePath,
            coverImage,
            {
              cacheControl: "3600",
              upsert: false,
            }
          );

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
    } finally {
      setUploading(false);
    }
  }

  /* =======================================================
     SAVE ARTICLE
     
     overrideStatus is important.
     It prevents React state timing issues when clicking
     Save Draft / Schedule / Publish directly.
  ======================================================= */

  async function handleSave(
    overrideStatus?: ArticleStatus
  ) {
    const saveStatus =
      overrideStatus ?? status;

    /* =====================================================
       BASIC VALIDATION
    ===================================================== */

    if (!title.trim()) {
      setMessage(
        "Article title is required."
      );
      return;
    }

    if (!slug.trim()) {
      setMessage(
        "Slug is required."
      );
      return;
    }

    if (selectedCategoryIds.length === 0 || !primaryCategoryId || !selectedCategoryIds.includes(primaryCategoryId)) {
      setMessage(
        "Select at least one category and choose a primary category."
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

    /* =====================================================
       SCHEDULE VALIDATION

       IMPORTANT:
       This happens BEFORE image upload.
    ===================================================== */

    let scheduledUTC: string | null = null;

    if (saveStatus === "scheduled") {
      if (!scheduledAt) {
        setMessage(
          "Please select a schedule date and time in IST."
        );
        return;
      }

      scheduledUTC =
        indiaDateTimeToUTCISOString(
          scheduledAt
        );

      if (!scheduledUTC) {
        setMessage(
          "Please select a valid schedule date and time."
        );
        return;
      }

      if (
        new Date(
          scheduledUTC
        ).getTime() <= Date.now()
      ) {
        setMessage(
          "Schedule time must be in the future."
        );
        return;
      }
    }

    /* =====================================================
       START SAVING
    ===================================================== */

    setSaving(true);
    setMessage("");

    try {
      /* ===================================================
         COVER IMAGE
      =================================================== */

      const newCoverImageUrl =
        await uploadCoverImage();

      /* ===================================================
         BASE UPDATE DATA
      =================================================== */

      const updateData: Record<
        string,
        unknown
      > = {
        title: title.trim(),

        slug: slug.trim(),

        subtitle:
          subtitle.trim() || null,

        excerpt:
          excerpt.trim() || null,

        content,

        category_id:
          primaryCategoryId,

        author_id:
          authorId,

        reading_time:
          Math.max(1, Number(readingTime) || 1),

        status:
          saveStatus,

        is_featured:
          isFeatured,

        is_trending:
          isTrending,

        is_daily:
          isDaily,

        cover_image_url:
          newCoverImageUrl || null,

        seo_title:
          seoTitle.trim() ||
          title.trim(),

        seo_description:
          seoDescription.trim() ||
          excerpt.trim() ||
          subtitle.trim() ||
          null,
      };

      /* ===================================================
         SCHEDULED
      =================================================== */

      if (saveStatus === "scheduled") {
        updateData.scheduled_at =
          scheduledUTC;

        updateData.published_at =
          null;
      }

      /* ===================================================
         PUBLISHED
      =================================================== */

      if (
        saveStatus === "published" &&
        article.status !== "published"
      ) {
        updateData.published_at =
          new Date().toISOString();
      }

      if (saveStatus === "published") {
        updateData.scheduled_at =
          null;
      }

      /* ===================================================
         DRAFT / ARCHIVED
      =================================================== */

      if (
        saveStatus === "draft" ||
        saveStatus === "archived"
      ) {
        updateData.published_at =
          null;

        updateData.scheduled_at =
          null;
      }

      /* ===================================================
         DATABASE UPDATE
      =================================================== */

      const { error } =
        await supabase
          .from("articles")
          .update(updateData)
          .eq("id", article.id);

      if (error) {
        console.error(
          "Article update error:",
          error
        );

        setMessage(
          error.message
        );

        return;
      }

      /* ===================================================
         SYNC ARTICLE CATEGORIES
      =================================================== */

      // Normalize IDs before syncing. This also protects against duplicate IDs
      // accidentally emitted by a selector or stale form state.
      const uniqueCategoryIds = Array.from(new Set(selectedCategoryIds));

      if (!uniqueCategoryIds.includes(primaryCategoryId)) {
        setMessage("The primary category must be one of the selected categories.");
        return;
      }

      // Demote the current primary row first so the partial unique index
      // (one primary category per article) cannot conflict during the upsert.
      const { error: demotePrimaryError } = await supabase
        .from("article_categories")
        .update({ is_primary: false })
        .eq("article_id", article.id);

      if (demotePrimaryError) {
        console.error("Category primary reset error:", {
          message: demotePrimaryError.message,
          code: demotePrimaryError.code,
          details: demotePrimaryError.details,
          hint: demotePrimaryError.hint,
        });
        setMessage(`Article saved, but category assignments could not be prepared: ${demotePrimaryError.message}`);
        return;
      }

      // Upsert against the actual composite primary key. Existing article/category
      // pairs are updated instead of causing article_categories_pkey violations.
      const categoryRows = uniqueCategoryIds.map((categoryId) => ({
        article_id: article.id,
        category_id: categoryId,
        is_primary: categoryId === primaryCategoryId,
      }));

      const { error: upsertCategoriesError } = await supabase
        .from("article_categories")
        .upsert(categoryRows, {
          onConflict: "article_id,category_id",
        });

      if (upsertCategoriesError) {
        console.error("Category relation upsert error:", {
          message: upsertCategoriesError.message,
          code: upsertCategoriesError.code,
          details: upsertCategoriesError.details,
          hint: upsertCategoriesError.hint,
        });
        setMessage(`Article saved, but category assignments failed: ${upsertCategoriesError.message}`);
        return;
      }

      // Remove category links that the editor has deselected. Keep selected
      // rows, including those just inserted or updated above.
      const keepCategoryFilter = `(${uniqueCategoryIds.join(",")})`;
      const { error: removeDeselectedError } = await supabase
        .from("article_categories")
        .delete()
        .eq("article_id", article.id)
        .not("category_id", "in", keepCategoryFilter);

      if (removeDeselectedError) {
        console.error("Deselected category cleanup error:", {
          message: removeDeselectedError.message,
          code: removeDeselectedError.code,
          details: removeDeselectedError.details,
          hint: removeDeselectedError.hint,
        });
        setMessage(`Article saved, but old category links could not be removed: ${removeDeselectedError.message}`);
        return;
      }

      /* ===================================================
         UPDATE LOCAL IMAGE STATE
      =================================================== */

      setCoverImage(null);

      setCoverImageUrl(
        newCoverImageUrl || ""
      );

      setCoverPreview(
        newCoverImageUrl || ""
      );

      /* ===================================================
         SUCCESS
      =================================================== */

      if (saveStatus === "scheduled") {
        setMessage(
          "Article scheduled successfully."
        );
      } else if (
        saveStatus === "published"
      ) {
        setMessage(
          "Article published successfully."
        );
      } else if (
        saveStatus === "draft"
      ) {
        setMessage(
          "Draft saved successfully."
        );
      } else {
        setMessage(
          "Article archived successfully."
        );
      }

      router.refresh();

      setTimeout(() => {
        router.push(
          "/admin/articles"
        );
      }, 700);
    } catch (error) {
      console.error(
        "Article save error:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="min-w-0 space-y-5 pb-40 sm:space-y-6 sm:pb-8 lg:space-y-8">

      {/* ===================================================
          SEO
      =================================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-5 lg:p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            SEO
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Control the search and social
            metadata for this article.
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
                setSeoTitle(
                  e.target.value
                )
              }
              placeholder={title}
              maxLength={70}
              className="w-full min-w-0 border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 outline-none focus:border-[#F22B2B]"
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
              className="w-full min-w-0 resize-y border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 outline-none focus:border-[#F22B2B]"
            />

            <p className="mt-1 text-right text-xs text-black/40">
              {seoDescription.length}/160
            </p>
          </div>

        </div>

      </section>

      {/* ===================================================
          COVER IMAGE
      =================================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-5 lg:p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Cover Image
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Replace the existing cover
            or keep it unchanged.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">

          <label className="flex cursor-pointer items-center justify-center border-2 border-dashed border-black/10 bg-[#F7F5F0] min-h-36 p-5 text-center transition sm:min-h-44 sm:p-8 hover:border-[#F22B2B]">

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
                Choose a new cover image
              </p>

              <p className="mt-1 text-xs text-black/40">
                JPG, PNG or WebP · Maximum
                5MB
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

      {/* ===================================================
          ARTICLE INFORMATION
      =================================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-5 lg:p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Article Information
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Update the basic information
            of your story.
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
                setTitle(
                  e.target.value
                )
              }
              className="w-full min-w-0 border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 text-lg outline-none transition focus:border-[#F22B2B]"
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
                setSlug(
                  e.target.value
                )
              }
              className="w-full min-w-0 border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 font-mono text-sm outline-none transition focus:border-[#F22B2B]"
            />

            <p className="mt-2 text-xs text-black/40">
              /story/{slug}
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
                setSubtitle(
                  e.target.value
                )
              }
              placeholder="Short supporting headline"
              className="w-full min-w-0 border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 outline-none transition focus:border-[#F22B2B]"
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
                setExcerpt(
                  e.target.value
                )
              }
              rows={4}
              className="w-full min-w-0 resize-y border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 outline-none transition focus:border-[#F22B2B]"
            />
          </div>

        </div>
      </section>

      {/* ===================================================
          ARTICLE SETTINGS
      =================================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-5 lg:p-6">

        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Article Settings
          </h2>

          <p className="mt-1 text-sm text-black/50">
            Manage publication and
            editorial placement.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* CATEGORY */}

          <div className="sm:col-span-2 xl:col-span-4">
            <CategorySelector
              categories={categories}
              selectedIds={selectedCategoryIds}
              primaryId={primaryCategoryId}
              onChange={(ids, primary) => {
                setSelectedCategoryIds(ids);
                setPrimaryCategoryId(primary);
              }}
            />
          </div>

          {/* AUTHOR */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Author
            </label>

            <select
              value={authorId}
              onChange={(e) =>
                setAuthorId(
                  e.target.value
                )
              }
              className="w-full min-w-0 border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 outline-none focus:border-[#F22B2B]"
            >
              <option value="">
                Select author
              </option>

              {authors.map(
                (author) => (
                  <option
                    key={author.id}
                    value={
                      author.id
                    }
                  >
                    {author.name}
                  </option>
                )
              )}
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
                setReadingTime(
                  e.target.value
                )
              }
              className="w-full min-w-0 border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 outline-none focus:border-[#F22B2B]"
            />
          </div>

          {/* STATUS */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Status
            </label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value as ArticleStatus
                )
              }
              className="w-full min-w-0 border border-black/10 bg-[#F7F5F0] px-3 py-3 text-base sm:px-4 outline-none focus:border-[#F22B2B]"
            >
              <option value="draft">
                Draft
              </option>

              <option value="scheduled">
                Scheduled
              </option>

              <option value="published">
                Published
              </option>

              <option value="archived">
                Archived
              </option>
            </select>
          </div>

        </div>

        {/* =================================================
    SCHEDULE
================================================= */}

        <div className="mt-5 border border-[#F22B2B]/20 bg-[#F22B2B]/5 p-4 sm:mt-6 sm:p-5">

          <div className="mb-3">
            <p className="text-sm font-semibold text-[#0A0A0A]">
              Schedule Publication
            </p>

            <p className="mt-1 text-xs leading-5 text-[#666666]">
              Set a future publication date and time.
              The selected time is treated as Indian
              Standard Time (IST).
            </p>
          </div>

          <label
            htmlFor="scheduled-at"
            className="block text-sm font-medium"
          >
            Schedule Date & Time (IST)
          </label>

          <input
            id="scheduled-at"
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) =>
              setScheduledAt(e.target.value)
            }
            className="mt-2 w-full border border-black/10 bg-white px-4 py-3 outline-none focus:border-[#F22B2B] w-full sm:max-w-md"
          />

          <p className="mt-2 text-xs text-[#777777]">
            Time zone: Asia/Kolkata (IST, UTC+05:30)
          </p>

          {status === "scheduled" && (
            <p className="mt-3 text-xs font-medium text-[#F22B2B]">
              This article is currently scheduled for publication.
            </p>
          )}

        </div>

        {/* =================================================
            FLAGS
        ================================================= */}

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

      {/* ===================================================
          STORY CONTENT
      =================================================== */}

      <section className="min-w-0 border border-[#E7E4DC] bg-white p-4 sm:p-5 lg:p-6">

        <div className="mb-4 flex items-start justify-between gap-3 sm:mb-6 sm:items-end">

          <div>
            <h2 className="text-lg font-semibold">
              Story Content
            </h2>

            <p className="mt-1 text-sm text-black/50">
              Edit and format your article.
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
          Use the toolbar for headings,
          bold, italic, lists, quotes
          and links.
        </p>

        {/* INTERNAL LINKS */}

        <InternalLinkPicker
          currentArticleId={
            article.id
          }
          onInsert={(markdown) => {
            editorRef.current?.insertMarkdown(
              markdown
            );

            editorRef.current?.focus();
          }}
        />

      </section>

      {/* ===================================================
          SAVE BAR
      =================================================== */}

      <section className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E7E4DC] bg-white/95 px-3 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(16,17,20,0.08)] backdrop-blur sm:sticky sm:bottom-0 sm:border sm:p-4">

        <div className="mx-auto flex w-full max-w-[1340px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          {/* MESSAGE */}

          <div>
            {message && (
              <p
                className={
                  message
                    .toLowerCase()
                    .includes("successfully")
                    ? "text-sm text-green-600"
                    : "text-sm text-[#F22B2B]"
                }
              >
                {message}
              </p>
            )}
          </div>

          {/* ACTIONS */}

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end sm:gap-3">

            {/* PREVIEW */}

            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => {
                router.push(
                  `/admin/articles/${article.id}/preview`
                );
              }}
              className="border border-black/15 min-h-10 w-full px-2 py-2 text-[11px] font-semibold sm:min-h-11 sm:w-auto sm:px-5 sm:py-3 sm:text-sm transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Preview
            </button>

            {/* SAVE DRAFT */}

            <button
              type="button"
              disabled={
                saving || uploading
              }
              onClick={() => {
                setStatus("draft");
                handleSave("draft");
              }}
              className="border border-black/15 min-h-10 w-full px-2 py-2 text-[11px] font-semibold sm:min-h-11 sm:w-auto sm:px-5 sm:py-3 sm:text-sm transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving &&
                status === "draft"
                ? "Saving..."
                : "Save Draft"}
            </button>

            {/* SCHEDULE */}

            <button
              type="button"
              disabled={
                saving || uploading
              }
              onClick={() => {
                setStatus("scheduled");
                handleSave("scheduled");
              }}
              className="border border-[#F22B2B] min-h-10 w-full px-2 py-2 text-[11px] font-semibold sm:min-h-11 sm:w-auto sm:px-5 sm:py-3 sm:text-sm text-[#F22B2B] transition hover:bg-[#F22B2B] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving &&
                status === "scheduled"
                ? "Scheduling..."
                : "Schedule"}
            </button>

            {/* PUBLISH */}

            <button
              type="button"
              disabled={
                saving || uploading
              }
              onClick={() => {
                setStatus("published");
                handleSave("published");
              }}
              className="bg-[#F22B2B] min-h-10 w-full px-2 py-2 text-[11px] font-semibold sm:min-h-11 sm:w-auto sm:px-5 sm:py-3 sm:text-sm text-white transition hover:bg-[#d92323] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading
                ? "Uploading..."
                : saving &&
                  status === "published"
                  ? "Publishing..."
                  : "Publish"}
            </button>

          </div>

        </div>

      </section>


    </div>
  );
}