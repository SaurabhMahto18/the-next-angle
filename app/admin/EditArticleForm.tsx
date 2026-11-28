
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

import ArticleRichTextEditor, {
  type ArticleRichTextEditorRef,
} from "./articles/ArticleRichTextEditor";

import InternalLinkPicker from "./articles/InternalLinkPicker";
import CategorySelector from "./articles/CategorySelector";

import {
  FileText,
  Image as ImageIcon,
  Search,
  Settings2,
  CalendarClock,
  UploadCloud,
  Clock3,
  CheckCircle2,
  Eye,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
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

type ArticleSubcategory = {
  subcategory_id: string;
};

type Props = {
  article: Article;
  categories: Category[];
  subcategories: Subcategory[];
  authors: Author[];
  articleCategories: ArticleCategory[];
  articleSubcategories: ArticleSubcategory[];
};

/* =========================================================
   HELPERS
========================================================= */

const inputClass =
  "min-h-12 w-full border border-[#E5E1D8] bg-[#F8F7F3] px-4 py-3 text-sm text-[#24262B] outline-none transition placeholder:text-black/35 focus:border-[#D52B2B] focus:bg-white";

const labelClass =
  "mb-2 block text-xs font-bold uppercase tracking-[0.08em] text-[#4D4D4D]";

const sectionClass =
  "min-w-0 border border-[#E7E4DC] bg-white";

function SectionHeading({
  icon: Icon,
  title,
  description,
  right,
}: {
  icon: ElementType;
  title: string;
  description: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-[#EEEAE2] pb-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F7F5F0] text-[#D52B2B]">
          <Icon size={18} />
        </div>

        <div>
          <h2 className="text-base font-bold tracking-tight text-[#17181B] sm:text-lg">
            {title}
          </h2>

          <p className="mt-1 text-xs leading-5 text-black/45 sm:text-sm">
            {description}
          </p>
        </div>
      </div>

      {right}
    </div>
  );
}

/* =========================================================
   DATE HELPERS
========================================================= */

// Convert database UTC timestamp to IST datetime-local value.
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

// Convert an IST datetime-local value into a UTC ISO timestamp.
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

function getLocalDateTimeMin() {
  const now = new Date();

  const local = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 16);
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EditArticleForm({
  article,
  categories,
  subcategories,
  authors,
  articleCategories,
  articleSubcategories,
}: Props) {
  const supabase = createClient();
  const router = useRouter();

  const editorRef = useRef<ArticleRichTextEditorRef>(null);

  /* =======================================================
     ARTICLE INFORMATION
  ======================================================= */

  const [title, setTitle] = useState(article.title || "");
  const [slug, setSlug] = useState(article.slug || "");
  const [subtitle, setSubtitle] = useState(article.subtitle || "");
  const [excerpt, setExcerpt] = useState(article.excerpt || "");
  const [content, setContent] = useState(article.content || "");

  /* =======================================================
     CATEGORY INITIALIZATION

     selectedCategoryIds contains both:
     - Main category IDs
     - Subcategory IDs

     Database relations are saved separately.
  ======================================================= */

  const initialMainCategoryIds = useMemo(() => {
    const ids = articleCategories.length
      ? articleCategories.map((item) => item.category_id)
      : article.category_id
        ? [article.category_id]
        : [];

    return [...new Set(ids)];
  }, [articleCategories, article.category_id]);

  const initialSubcategoryIds = useMemo(
    () =>
      articleSubcategories.map(
        (item) => item.subcategory_id
      ),
    [articleSubcategories]
  );

  const initialPrimaryCategoryId = useMemo(
    () =>
      articleCategories.find((item) => item.is_primary)?.category_id ??
      article.category_id ??
      initialMainCategoryIds[0] ??
      "",
    [articleCategories, article.category_id, initialMainCategoryIds]
  );

  const [selectedCategoryIds, setSelectedCategoryIds] =
    useState<string[]>([
      ...initialMainCategoryIds,
      ...initialSubcategoryIds,
    ]);

  const [primaryCategoryId, setPrimaryCategoryId] =
    useState(initialPrimaryCategoryId);

  /* =======================================================
     AUTHOR AND READING TIME
  ======================================================= */

  const [authorId, setAuthorId] = useState(
    article.author_id || ""
  );

  const [readingTime, setReadingTime] = useState(
    String(article.reading_time || 1)
  );

  /* =======================================================
     STATUS
  ======================================================= */

  const [status, setStatus] = useState<ArticleStatus>(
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

  const [scheduledAt, setScheduledAt] = useState(
    article.scheduled_at
      ? formatIndiaDateTimeInput(article.scheduled_at)
      : ""
  );

  /* =======================================================
     EDITORIAL FLAGS
  ======================================================= */

  const [isFeatured, setIsFeatured] = useState(
    article.is_featured || false
  );

  const [isTrending, setIsTrending] = useState(
    article.is_trending || false
  );

  const [isDaily, setIsDaily] = useState(
    article.is_daily || false
  );

  /* =======================================================
     SEO
  ======================================================= */

  const [seoTitle, setSeoTitle] = useState(
    article.seo_title || ""
  );

  const [seoDescription, setSeoDescription] = useState(
    article.seo_description || ""
  );

  /* =======================================================
     COVER IMAGE
  ======================================================= */

  const [coverImageUrl, setCoverImageUrl] = useState(
    article.cover_image_url || ""
  );

  const [coverImage, setCoverImage] = useState<File | null>(
    null
  );

  const [coverPreview, setCoverPreview] = useState(
    article.cover_image_url || ""
  );

  useEffect(() => {
    if (!coverPreview.startsWith("blob:")) return;

    return () => URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  /* =======================================================
     UI STATE
  ======================================================= */

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  /* =======================================================
     WORD COUNT
  ======================================================= */

  const wordCount = useMemo(() => {
    return content
      .replace(/[#>*_`~-]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }, [content]);

  const estimatedReadingTime = Math.max(
    1,
    Math.ceil(wordCount / 220)
  );

  /* =======================================================
     IMAGE CHANGE
  ======================================================= */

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

  function removeCoverImage() {
    setCoverImage(null);
    setCoverImageUrl("");
    setCoverPreview("");

    const fileInput = document.getElementById(
      "editCoverImageInput"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";
  }

  /* =======================================================
     UPLOAD IMAGE
  ======================================================= */

  async function uploadCoverImage(): Promise<string> {
    if (!coverImage) {
      return coverImageUrl;
    }

    setUploading(true);

    try {
      const extension =
        coverImage.name.split(".").pop() || "jpg";

      const fileName = `${crypto.randomUUID()}.${extension}`;
      const filePath = `covers/${fileName}`;

      const { error } = await supabase.storage
        .from("article-images")
        .upload(filePath, coverImage, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        throw new Error(error.message);
      }

      const { data } = supabase.storage
        .from("article-images")
        .getPublicUrl(filePath);

      return data.publicUrl;
    } finally {
      setUploading(false);
    }
  }

  /* =======================================================
     CATEGORY SELECTION SPLIT
  ======================================================= */

  function getCategorySelections() {
    const mainCategoryIds = [
      ...new Set(
        selectedCategoryIds.filter((id) =>
          categories.some((category) => category.id === id)
        )
      ),
    ];

    const selectedSubcategoryIds = [
      ...new Set(
        selectedCategoryIds.filter((id) =>
          subcategories.some((subcategory) => subcategory.id === id)
        )
      ),
    ];

    const validSubcategoryIds = selectedSubcategoryIds.filter(
      (id) => {
        const subcategory = subcategories.find(
          (item) => item.id === id
        );

        return Boolean(
          subcategory &&
          mainCategoryIds.includes(subcategory.category_id)
        );
      }
    );

    return {
      mainCategoryIds,
      subcategoryIds: validSubcategoryIds,
    };
  }

  /* =======================================================
     SYNC MAIN CATEGORIES

     article_categories:
     article_id, category_id, is_primary

     Only main category IDs are written here.
  ======================================================= */

  async function syncMainCategories(
    mainCategoryIds: string[]
  ) {
    const { error: demoteError } = await supabase
      .from("article_categories")
      .update({ is_primary: false })
      .eq("article_id", article.id);

    if (demoteError) {
      throw new Error(
        `Could not reset primary category: ${demoteError.message}`
      );
    }

    const categoryRows = mainCategoryIds.map((categoryId) => ({
      article_id: article.id,
      category_id: categoryId,
      is_primary: categoryId === primaryCategoryId,
    }));

    const { error: upsertError } = await supabase
      .from("article_categories")
      .upsert(categoryRows, {
        onConflict: "article_id,category_id",
      });

    if (upsertError) {
      throw new Error(
        `Main category assignment failed: ${upsertError.message}`
      );
    }

    // Delete old main category links not selected anymore.
    const keepCategoryFilter =
      `(${mainCategoryIds.join(",")})`;

    const { error: deleteError } = await supabase
      .from("article_categories")
      .delete()
      .eq("article_id", article.id)
      .not("category_id", "in", keepCategoryFilter);

    if (deleteError) {
      throw new Error(
        `Could not remove old main categories: ${deleteError.message}`
      );
    }
  }

  /* =======================================================
     SYNC SUBCATEGORIES

     article_subcategories:
     article_id, subcategory_id

     Only subcategory IDs are written here.
  ======================================================= */

  async function syncSubcategories(
    subcategoryIds: string[]
  ) {
    if (subcategoryIds.length > 0) {
      const subcategoryRows = subcategoryIds.map(
        (subcategoryId) => ({
          article_id: article.id,
          subcategory_id: subcategoryId,
        })
      );

      const { error: upsertError } = await supabase
        .from("article_subcategories")
        .upsert(subcategoryRows, {
          onConflict: "article_id,subcategory_id",
        });

      if (upsertError) {
        throw new Error(
          `Subcategory assignment failed: ${upsertError.message}`
        );
      }

      const keepSubcategoryFilter =
        `(${subcategoryIds.join(",")})`;

      const { error: deleteError } = await supabase
        .from("article_subcategories")
        .delete()
        .eq("article_id", article.id)
        .not("subcategory_id", "in", keepSubcategoryFilter);

      if (deleteError) {
        throw new Error(
          `Could not remove old subcategories: ${deleteError.message}`
        );
      }
    } else {
      // No subcategories selected: remove all old subcategory links.
      const { error } = await supabase
        .from("article_subcategories")
        .delete()
        .eq("article_id", article.id);

      if (error) {
        throw new Error(
          `Could not clear subcategories: ${error.message}`
        );
      }
    }
  }

  /* =======================================================
     SAVE ARTICLE
  ======================================================= */

  async function handleSave(
    overrideStatus?: ArticleStatus
  ) {
    if (saving || uploading) return;

    const saveStatus = overrideStatus ?? status;

    // Basic validation.
    if (!title.trim()) {
      setMessage("Article title is required.");
      return;
    }

    if (!slug.trim()) {
      setMessage("Article slug is required.");
      return;
    }

    const {
      mainCategoryIds,
      subcategoryIds,
    } = getCategorySelections();

    if (
      mainCategoryIds.length === 0 ||
      !primaryCategoryId ||
      !mainCategoryIds.includes(primaryCategoryId)
    ) {
      setMessage(
        "Select at least one main category and choose a primary category."
      );
      return;
    }

    if (!authorId) {
      setMessage("Please select an author.");
      return;
    }

    if (!content.trim()) {
      setMessage("Article content is required.");
      return;
    }

    // Schedule validation.
    let scheduledUTC: string | null = null;

    if (saveStatus === "scheduled") {
      if (!scheduledAt) {
        setMessage("Please select a schedule date and time in IST.");
        return;
      }

      scheduledUTC =
        indiaDateTimeToUTCISOString(scheduledAt);

      if (!scheduledUTC) {
        setMessage("Please select a valid schedule date and time.");
        return;
      }

      if (new Date(scheduledUTC).getTime() <= Date.now()) {
        setMessage("Schedule time must be in the future.");
        return;
      }
    }

    setSaving(true);
    setMessage("");

    try {
      // Confirm authenticated session before writing.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error(
          authError?.message ||
          "Your session has expired. Please sign in again."
        );
      }

      // Upload image if a new image was selected.
      const newCoverImageUrl = await uploadCoverImage();

      const updateData: Record<string, unknown> = {
        title: title.trim(),
        slug: slug.trim(),
        subtitle: subtitle.trim() || null,
        excerpt: excerpt.trim() || null,
        content: content.trim(),

        category_id: primaryCategoryId,
        author_id: authorId,

        reading_time: Math.max(
          1,
          Number(readingTime) || estimatedReadingTime
        ),

        status: saveStatus,

        is_featured: isFeatured,
        is_trending: isTrending,
        is_daily: isDaily,

        cover_image_url: newCoverImageUrl || null,

        seo_title: seoTitle.trim() || title.trim(),

        seo_description:
          seoDescription.trim() ||
          excerpt.trim() ||
          subtitle.trim() ||
          null,
      };

      // Status-specific timestamps.
      if (saveStatus === "scheduled") {
        updateData.scheduled_at = scheduledUTC;
        updateData.published_at = null;
      }

      if (saveStatus === "published") {
        updateData.scheduled_at = null;

        if (article.status !== "published") {
          updateData.published_at = new Date().toISOString();
        }
      }

      if (
        saveStatus === "draft" ||
        saveStatus === "archived"
      ) {
        updateData.published_at = null;
        updateData.scheduled_at = null;
      }

      // Update article record.
      const { error: articleError } = await supabase
        .from("articles")
        .update(updateData)
        .eq("id", article.id);

      if (articleError) {
        throw new Error(
          `Article update failed: ${articleError.message}`
        );
      }

      // Save main categories separately.
      await syncMainCategories(mainCategoryIds);

      // Save subcategories separately.
      await syncSubcategories(subcategoryIds);

      // Update local image state.
      setCoverImage(null);
      setCoverImageUrl(newCoverImageUrl);
      setCoverPreview(newCoverImageUrl);

      setStatus(saveStatus);

      if (saveStatus === "scheduled") {
        setMessage("Article scheduled successfully.");
      } else if (saveStatus === "published") {
        setMessage("Article published successfully.");
      } else if (saveStatus === "archived") {
        setMessage("Article archived successfully.");
      } else {
        setMessage("Article saved as draft successfully.");
      }

      router.refresh();

      // Navigate after the success message has been shown.
      window.setTimeout(() => {
        router.push("/admin/articles");
      }, 700);
    } catch (error) {
      console.error("Edit article save error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the article."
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
    <div className="mx-auto min-w-0 w-full space-y-7 pb-40 sm:space-y-8 sm:pb-10">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 border-b border-[#E7E4DC] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
            THE NEXT ANGLE / CONTENT STUDIO
          </p>

          <h1 className="text-2xl font-black tracking-tight text-[#17181B] sm:text-3xl">
            Edit Article
          </h1>

          <p className="mt-2 text-sm text-black/45">
            Update, optimize and manage your story.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-black/45">
          <Clock3 size={15} />
          {wordCount} words · {estimatedReadingTime} min read
        </div>
      </div>

      {/* SEO + COVER IMAGE */}
      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

        {/* SEO */}
        <section className={`${sectionClass} p-5 sm:p-7 lg:p-8`}>
          <SectionHeading
            icon={Search}
            title="SEO Optimization"
            description="Optimize your article for search engines."
          />

          <div className="space-y-6">
            <div>
              <label className={labelClass}>SEO Title</label>

              <input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder={title || "Enter SEO title"}
                maxLength={70}
                className={inputClass}
              />

              <div className="mt-2 flex justify-between text-[10px] text-black/40">
                <span>Recommended: 50–60 characters</span>
                <span>{seoTitle.length}/70</span>
              </div>
            </div>

            <div>
              <label className={labelClass}>SEO Description</label>

              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder={excerpt || "Write a search description..."}
                maxLength={160}
                rows={4}
                className={`${inputClass} min-h-[112px] resize-none`}
              />

              <div className="mt-2 flex justify-between text-[10px] text-black/40">
                <span>Recommended: 140–160 characters</span>
                <span>{seoDescription.length}/160</span>
              </div>
            </div>

            {/* SEARCH PREVIEW */}
            <div className="border border-[#E7E4DC] bg-[#FAF9F6] p-4 sm:p-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.12em] text-black/40">
                Search Preview
              </p>

              <p className="truncate text-xs text-[#287A45]">
                thenextangle.com/story/{slug || "article-slug"}
              </p>

              <p className="mt-1 line-clamp-2 text-base font-medium text-[#1A0DAB]">
                {seoTitle || title || "Your article title"}
              </p>

              <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#555]">
                {seoDescription ||
                  excerpt ||
                  "Your search description will appear here."}
              </p>
            </div>
          </div>
        </section>

        {/* COVER IMAGE */}
        <section className={`${sectionClass} p-5 sm:p-7 lg:p-8`}>
          <SectionHeading
            icon={ImageIcon}
            title="Cover Image"
            description="Replace or keep the existing cover image."
          />

          <div className="space-y-5">
            <label className="group flex min-h-[180px] cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[#D9D5CA] bg-[#F8F7F3] p-6 text-center transition hover:border-[#D52B2B] hover:bg-[#FBF9F5]">
              <input
                id="editCoverImageInput"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleImageChange(e.target.files?.[0] || null)
                }
              />

              <div className="mb-4 flex h-14 w-14 items-center justify-center bg-white text-[#D52B2B] shadow-sm">
                <UploadCloud size={24} />
              </div>

              <p className="text-sm font-bold text-[#24262B]">
                Choose a new cover image
              </p>

              <p className="mt-2 text-xs text-black/40">
                JPG, PNG or WebP · Maximum 5MB
              </p>
            </label>

            {coverPreview ? (
              <div className="border border-[#E7E4DC] bg-[#F8F7F3] p-2">
                <img
                  src={coverPreview}
                  alt="Cover image preview"
                  className="aspect-video w-full object-cover"
                />

                <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1">
                  <p className="min-w-0 truncate text-xs font-medium text-[#24262B]">
                    {coverImage?.name || "Current cover image"}
                  </p>

                  <button
                    type="button"
                    onClick={removeCoverImage}
                    className="shrink-0 text-xs font-bold text-[#D52B2B] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-black/40">
                No cover image selected.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* ARTICLE INFORMATION */}
      <section className={`${sectionClass} p-5 sm:p-7 lg:p-8`}>
        <SectionHeading
          icon={FileText}
          title="Article Information"
          description="Update the headline and essential story details."
        />

        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label className={labelClass}>Article Title</label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter article title"
              className="min-h-14 w-full border border-[#E5E1D8] bg-[#F8F7F3] px-4 py-3 text-lg font-semibold text-[#17181B] outline-none transition placeholder:font-normal placeholder:text-black/30 focus:border-[#D52B2B] focus:bg-white sm:text-xl"
            />
          </div>

          <div>
            <label className={labelClass}>URL Slug</label>

            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="article-url-slug"
              className={`${inputClass} font-mono`}
            />

            <p className="mt-2 break-all text-[10px] text-black/40">
              /story/{slug}
            </p>
          </div>

          <div>
            <label className={labelClass}>Subtitle</label>

            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short supporting headline"
              className={inputClass}
            />
          </div>

          <div className="lg:col-span-2">
            <label className={labelClass}>Article Excerpt</label>

            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Write a short summary..."
              rows={3}
              className={`${inputClass} min-h-[100px] resize-y`}
            />
          </div>
        </div>
      </section>

      {/* ARTICLE SETTINGS */}
      <section className={`${sectionClass} p-5 sm:p-7 lg:p-8`}>
        <SectionHeading
          icon={Settings2}
          title="Article Settings"
          description="Manage categories, author and editorial placement."
        />

        <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* CATEGORY SELECTOR */}
          <div className="sm:col-span-2 lg:col-span-3">
            <CategorySelector
              categories={categories}
              subcategories={subcategories}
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
            <label className={labelClass}>Author</label>

            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              className={inputClass}
              required
            >
              <option value="">Select author</option>

              {authors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>
          </div>

          {/* READING TIME */}
          <div>
            <label className={labelClass}>
              Reading Time (minutes)
            </label>

            <input
              type="number"
              min="1"
              value={readingTime}
              onChange={(e) => setReadingTime(e.target.value)}
              className={inputClass}
            />

            <p className="mt-2 text-[10px] text-black/40">
              Estimated: {estimatedReadingTime} min
            </p>
          </div>

          {/* STATUS */}
          <div>
            <label className={labelClass}>Article Status</label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as ArticleStatus)
              }
              className={inputClass}
            >
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* SCHEDULE */}
        <div className="mt-7 border border-[#E7E4DC] bg-[#F8F7F3] p-4 sm:p-5">
          <div className="mb-4 flex items-start gap-3">
            <CalendarClock
              size={19}
              className="mt-0.5 text-[#D52B2B]"
            />

            <div>
              <p className="text-sm font-bold text-[#24262B]">
                Schedule Publication
              </p>

              <p className="mt-1 text-xs text-black/45">
                Select a future publication date and time in IST.
              </p>
            </div>
          </div>

          <label
            htmlFor="editScheduledAt"
            className={labelClass}
          >
            Publish Date & Time (IST)
          </label>

          <input
            id="editScheduledAt"
            type="datetime-local"
            value={scheduledAt}
            min={getLocalDateTimeMin()}
            onChange={(e) => setScheduledAt(e.target.value)}
            className={`${inputClass} sm:max-w-md`}
          />

          {status === "scheduled" && scheduledAt && (
            <p className="mt-3 text-xs font-medium text-[#D52B2B]">
              This article is set to be scheduled.
            </p>
          )}
        </div>

        {/* EDITORIAL FLAGS */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex cursor-pointer items-center gap-3 border border-[#E7E4DC] p-4 transition hover:border-[#D52B2B]">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#D52B2B]"
            />

            <div>
              <p className="text-sm font-bold text-[#24262B]">
                Featured
              </p>
              <p className="mt-1 text-xs text-black/40">
                Show prominently
              </p>
            </div>
          </label>

          <label className="flex cursor-pointer items-center gap-3 border border-[#E7E4DC] p-4 transition hover:border-[#D52B2B]">
            <input
              type="checkbox"
              checked={isTrending}
              onChange={(e) => setIsTrending(e.target.checked)}
              className="h-4 w-4 accent-[#D52B2B]"
            />

            <div>
              <p className="text-sm font-bold text-[#24262B]">
                Trending
              </p>
              <p className="mt-1 text-xs text-black/40">
                Add to trending
              </p>
            </div>
          </label>

          <label className="flex cursor-pointer items-center gap-3 border border-[#E7E4DC] p-4 transition hover:border-[#D52B2B]">
            <input
              type="checkbox"
              checked={isDaily}
              onChange={(e) => setIsDaily(e.target.checked)}
              className="h-4 w-4 accent-[#D52B2B]"
            />

            <div>
              <p className="text-sm font-bold text-[#24262B]">
                Daily Angle
              </p>
              <p className="mt-1 text-xs text-black/40">
                Feature on Daily Angle
              </p>
            </div>
          </label>
        </div>
      </section>

      {/* MAIN ARTICLE */}
      <section className={`${sectionClass} min-w-0 p-5 sm:p-7 lg:p-8`}>
        <SectionHeading
          icon={FileText}
          title="Main Article"
          description="Edit, format and organize the complete story."
          right={
            <div className="border border-[#E7E4DC] bg-[#F8F7F3] px-3 py-2 text-xs font-bold text-[#24262B]">
              {wordCount} WORDS
            </div>
          }
        />

        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-black/45">
            Use headings, bold text, quotes, lists, links and images.
          </p>

          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#D52B2B]">
            Article Editor
          </span>
        </div>

        <div
          className="min-w-0 overflow-hidden border border-[#DCD8CE] bg-white"
          data-color-mode="light"
        >
          <ArticleRichTextEditor
            ref={editorRef}
            value={content}
            onChange={setContent}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEEAE2] pt-4">
          <p className="text-xs text-black/40">
            Review your article before saving or publishing.
          </p>

          <p className="text-xs font-medium text-black/45">
            {wordCount} words · {estimatedReadingTime} min read
          </p>
        </div>

        {/* INTERNAL LINKS */}
        <div className="mt-7">
          <InternalLinkPicker
            currentArticleId={article.id}
            onInsert={(markdown) => {
              editorRef.current?.insertMarkdown(markdown);
              editorRef.current?.focus();
            }}
          />
        </div>
      </section>

      {/* STICKY SAVE BAR */}
      <section className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCD8CE] bg-white/95 px-3 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(16,17,20,0.08)] backdrop-blur sm:sticky sm:bottom-0 sm:border sm:p-5">
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          {/* MESSAGE */}
          <div className="min-w-0" aria-live="polite">
            {message ? (
              <p
                className={
                  message.toLowerCase().includes("successfully")
                    ? "flex items-center gap-2 break-words text-sm text-green-700"
                    : "break-words text-sm text-[#D52B2B]"
                }
              >
                {message.toLowerCase().includes("successfully") && (
                  <CheckCircle2 size={15} />
                )}

                {message}
              </p>
            ) : (
              <p className="text-xs text-black/40">
                Review your article before saving.
              </p>
            )}
          </div>

          {/* ACTION BUTTONS */}
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end sm:gap-3">

            {/* PREVIEW */}
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() =>
                router.push(
                  `/admin/articles/${article.id}/preview`
                )
              }
              className="flex min-h-11 items-center justify-center gap-2 border border-[#DCD8CE] px-4 py-2 text-xs font-bold text-[#24262B] transition hover:bg-[#F7F5F0] disabled:opacity-50 sm:text-sm"
            >
              <Eye size={15} />
              Preview
            </button>

            {/* SAVE DRAFT */}
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave("draft")}
              className="min-h-11 border border-[#DCD8CE] px-4 py-2 text-xs font-bold text-[#24262B] transition hover:bg-[#F7F5F0] disabled:opacity-50 sm:text-sm"
            >
              {saving && status === "draft"
                ? "Saving..."
                : "Save Draft"}
            </button>

            {/* SCHEDULE */}
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave("scheduled")}
              className="min-h-11 border border-[#D52B2B] px-4 py-2 text-xs font-bold text-[#D52B2B] transition hover:bg-[#D52B2B]/5 disabled:opacity-50 sm:text-sm"
            >
              {saving && status === "scheduled"
                ? "Scheduling..."
                : "Schedule"}
            </button>

            {/* PUBLISH */}
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave("published")}
              className="min-h-11 bg-[#D52B2B] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#B92323] disabled:opacity-50 sm:text-sm"
            >
              {uploading
                ? "Uploading..."
                : saving && status === "published"
                  ? "Publishing..."
                  : "Publish Article"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
