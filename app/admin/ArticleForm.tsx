
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";

import InternalLinkPicker from "./articles/InternalLinkPicker";
import CategorySelector from "./articles/CategorySelector";

import ArticleRichTextEditor, {
  type ArticleRichTextEditorRef,
} from "./articles/ArticleRichTextEditor";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

import {
  FileText,
  Image as ImageIcon,
  Search,
  Settings2,
  CalendarClock,
  UploadCloud,
  Clock3,
  CheckCircle2,
} from "lucide-react";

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

type ArticleFormProps = {
  categories: Category[];
  authors: Author[];
};

type AIDraft = {
  title?: string;
  slug?: string;
  subtitle?: string;
  excerpt?: string;
  content?: string;
  seoTitle?: string;
  seoDescription?: string;
};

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

export default function ArticleForm({
  categories,
  authors,
}: ArticleFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const editorRef = useRef<ArticleRichTextEditorRef>(null);

  // Verify the authenticated session in the browser console while debugging RLS.
  useEffect(() => {
    let active = true;

    async function verifySession() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error) {
        console.error("Article form auth check failed:", error.message);
        return;
      }

      console.info("Article form authenticated user:", {
        userId: data.user?.id ?? null,
        email: data.user?.email ?? null,
      });
    }

    void verifySession();

    return () => {
      active = false;
    };
  }, [supabase]);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [excerpt, setExcerpt] = useState("");

  const [content, setContent] = useState("");

  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [primaryCategoryId, setPrimaryCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [readingTime, setReadingTime] = useState("4");

  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isDaily, setIsDaily] = useState(false);

  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");

  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");

  const [scheduledAt, setScheduledAt] = useState("");

  const [scheduleModalOpen, setScheduleModalOpen] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [savingStatus, setSavingStatus] = useState<
    "draft" | "scheduled" | "published" | null
  >(null);

  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  // AUTO SLUG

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

  // WORD COUNT

  const wordCount = useMemo(() => {
    return content
      .replace(/[#>*_`~-]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }, [content]);

  // READING TIME ESTIMATE

  const estimatedReadingTime = Math.max(
    1,
    Math.ceil(wordCount / 220)
  );

  // COVER PREVIEW CLEANUP

  useEffect(() => {
    if (!coverPreview) return;

    return () => URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  // LOAD AI NEWSROOM DRAFT

  useEffect(() => {
    const storageKey = "tna-ai-article-draft";

    const rawDraft =
      window.sessionStorage.getItem(storageKey);

    if (!rawDraft) return;

    try {
      const draft = JSON.parse(rawDraft) as AIDraft;

      if (typeof draft.title === "string") {
        setTitle(draft.title);
      }

      if (typeof draft.slug === "string") {
        setSlug(draft.slug);
      }

      if (typeof draft.subtitle === "string") {
        setSubtitle(draft.subtitle);
      }

      if (typeof draft.excerpt === "string") {
        setExcerpt(draft.excerpt);
      }

      if (typeof draft.content === "string") {
        setContent(draft.content);
      }

      if (typeof draft.seoTitle === "string") {
        setSeoTitle(draft.seoTitle);
      }

      if (typeof draft.seoDescription === "string") {
        setSeoDescription(draft.seoDescription);
      }

      setMessage(
        "AI draft loaded. Review and edit every field before publishing."
      );
    } catch (error) {
      console.error(
        "Could not load AI article draft:",
        error
      );

      setMessage(
        "The AI draft could not be read. Please transfer it again from AI Studio."
      );
    } finally {
      window.sessionStorage.removeItem(storageKey);
    }
  }, []);

  // COVER IMAGE CHANGE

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

  // REMOVE COVER IMAGE

  function removeCoverImage() {
    setCoverImage(null);
    setCoverPreview("");

    const fileInput = document.getElementById(
      "coverImageInput"
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }
  }

  // UPLOAD COVER IMAGE

  async function uploadCoverImage(): Promise<string | null> {
    if (!coverImage) return null;

    setUploading(true);

    try {
      const extension =
        coverImage.name.split(".").pop() || "jpg";

      const fileName =
        `${crypto.randomUUID()}.${extension}`;

      const filePath = `covers/${fileName}`;

      const { error } = await supabase.storage
        .from("article-images")
        .upload(filePath, coverImage, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        console.error(error);
        throw new Error("Cover image upload failed.");
      }

      const { data } = supabase.storage
        .from("article-images")
        .getPublicUrl(filePath);

      return data.publicUrl;
    } finally {
      setUploading(false);
    }
  }

  // LOCAL DATE TIME

  function getLocalDateTimeMin() {
    const now = new Date();

    const local = new Date(
      now.getTime() - now.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 16);
  }

  // SAVE ARTICLE

  async function handleSave(
    saveStatus: "draft" | "scheduled" | "published",
    selectedScheduledAt?: string
  ) {
    if (!title.trim()) {
      setMessage("Article title is required.");
      setScheduleModalOpen(false);
      return;
    }

    if (!slug.trim()) {
      setMessage("Slug is required.");
      setScheduleModalOpen(false);
      return;
    }

    if (selectedCategoryIds.length === 0 || !primaryCategoryId || !selectedCategoryIds.includes(primaryCategoryId)) {
      setMessage("Select at least one category and choose a primary category.");
      setScheduleModalOpen(false);
      return;
    }

    if (!authorId) {
      setMessage("Please select an author.");
      setScheduleModalOpen(false);
      return;
    }

    if (!content.trim()) {
      setMessage("Article content is required.");
      setScheduleModalOpen(false);
      return;
    }

    if (
      saveStatus === "scheduled" &&
      !selectedScheduledAt
    ) {
      setMessage("Please select a publish date and time.");
      return;
    }

    const scheduledDate =
      saveStatus === "scheduled" && selectedScheduledAt
        ? new Date(selectedScheduledAt)
        : null;

    if (
      saveStatus === "scheduled" &&
      scheduledDate &&
      Number.isNaN(scheduledDate.getTime())
    ) {
      setMessage("Please select a valid schedule date and time.");
      return;
    }

    if (
      saveStatus === "scheduled" &&
      scheduledDate &&
      scheduledDate.getTime() <= Date.now()
    ) {
      setMessage("Scheduled time must be in the future.");
      return;
    }

    setSaving(true);
    setSavingStatus(saveStatus);
    setMessage("");

    try {
      let finalCoverImageUrl: string | null = null;

      if (coverImage) {
        finalCoverImageUrl = await uploadCoverImage();
      }

      const articlePayload = {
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

        published_at:
          saveStatus === "published"
            ? new Date().toISOString()
            : null,

        scheduled_at:
          saveStatus === "scheduled" && scheduledDate
            ? scheduledDate.toISOString()
            : null,

        is_featured: isFeatured,
        is_trending: isTrending,
        is_daily: isDaily,

        cover_image_url: finalCoverImageUrl,

        seo_title:
          seoTitle.trim() || title.trim(),

        seo_description:
          seoDescription.trim() ||
          excerpt.trim() ||
          subtitle.trim() ||
          null,
      };

      const { data: createdArticle, error } = await supabase
        .from("articles")
        .insert(articlePayload)
        .select("id")
        .single();

      if (error || !createdArticle) {
        console.error("Article save error:", error);
        setMessage(error?.message ?? "Article could not be created.");
        return;
      }

      // Verify the authenticated identity immediately before the RLS-protected insert.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      const expectedAdminId =
        "42012660-d389-475a-8091-2c6d23257d76";

      console.info("ARTICLE AUTH CHECK:", {
        userId: user?.id ?? null,
        email: user?.email ?? null,
        authError: authError?.message ?? null,
        expectedAdminId,
        isAdmin: user?.id === expectedAdminId,
      });

      if (authError || !user) {
        setMessage(
          authError?.message ||
            "Your session could not be verified. Please sign in again."
        );
        return;
      }

      const categoryRows = selectedCategoryIds.map((categoryId) => ({
        article_id: createdArticle.id,
        category_id: categoryId,
        is_primary: categoryId === primaryCategoryId,
      }));

      console.info("ARTICLE CATEGORY INSERT:", {
        articleId: createdArticle.id,
        categoryRows,
      });

      const { error: categoryError } = await supabase
        .from("article_categories")
        .insert(categoryRows);

      if (categoryError) {
        // Log the complete Supabase error so RLS/constraint failures are diagnosable.
        console.error("Article category save error:", {
          message: categoryError.message,
          code: categoryError.code,
          details: categoryError.details,
          hint: categoryError.hint,
        });

        // Best-effort cleanup so an article is not left without its category links.
        const { error: cleanupError } = await supabase
          .from("articles")
          .delete()
          .eq("id", createdArticle.id);

        if (cleanupError) {
          console.error("Article cleanup error:", {
            message: cleanupError.message,
            code: cleanupError.code,
            details: cleanupError.details,
            hint: cleanupError.hint,
          });
        }

        setMessage(
          `Category assignment failed: ${categoryError.message || "Check article_categories RLS policies."}`
        );
        return;
      }

      if (saveStatus === "published") {
        setMessage("Article published successfully.");
      } else if (saveStatus === "scheduled") {
        setMessage("Article scheduled successfully.");
      } else {
        setMessage("Draft saved successfully.");
      }

      setScheduleModalOpen(false);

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
    <div className="mx-auto w-full max-w-[1440px] min-w-0 space-y-7 px-4 py-6 pb-40 sm:space-y-8 sm:px-6 sm:py-8 sm:pb-12 lg:px-8">

      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 border-b border-[#E7E4DC] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D52B2B]">
            THE NEXT ANGLE / CONTENT STUDIO
          </p>

          <h1 className="text-2xl font-black tracking-tight text-[#17181B] sm:text-3xl">
            Create New Article
          </h1>

          <p className="mt-2 text-sm text-black/45">
            Prepare, optimize and publish your next story.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-black/45">
          <Clock3 size={15} />
          {wordCount} words written
        </div>
      </div>

      {/* TOP ROW: SEO + COVER IMAGE */}

      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

        {/* SEO SECTION */}

        <section className={`${sectionClass} p-5 sm:p-7 lg:p-8`}>
          <SectionHeading
            icon={Search}
            title="SEO Optimization"
            description="Optimize your article for search engines."
          />

          <div className="space-y-6">

            <div>
              <label className={labelClass}>
                SEO Title
              </label>

              <input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder={title || "Enter SEO title"}
                maxLength={70}
                className={inputClass}
              />

              <div className="mt-2 flex justify-between text-[10px] text-black/40">
                <span>
                  Recommended: 50–60 characters
                </span>

                <span>{seoTitle.length}/70</span>
              </div>
            </div>

            <div>
              <label className={labelClass}>
                SEO Description
              </label>

              <textarea
                value={seoDescription}
                onChange={(e) =>
                  setSeoDescription(e.target.value)
                }
                placeholder={
                  excerpt || "Write a search description..."
                }
                maxLength={160}
                rows={4}
                className={`${inputClass} min-h-[112px] resize-none`}
              />

              <div className="mt-2 flex justify-between text-[10px] text-black/40">
                <span>
                  Recommended: 140–160 characters
                </span>

                <span>{seoDescription.length}/160</span>
              </div>
            </div>

            {/* SEARCH PREVIEW */}

            <div className="border border-[#E7E4DC] bg-[#FAF9F6] p-4 sm:p-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.12em] text-black/40">
                Search Preview
              </p>

              <p className="truncate text-xs text-[#287A45]">
                thenextangle.com/story/
                {slug || "article-slug"}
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

        {/* COVER IMAGE SECTION */}

        <section className={`${sectionClass} p-5 sm:p-7 lg:p-8`}>
          <SectionHeading
            icon={ImageIcon}
            title="Cover Image"
            description="Upload the main poster for your article."
            right={
              <span className="border border-[#E7E4DC] px-3 py-2 text-[10px] font-bold uppercase text-black/45">
                Cover
              </span>
            }
          />

          <div className="space-y-5">
            <label className="group flex min-h-[220px] cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[#D9D5CA] bg-[#F8F7F3] p-6 text-center transition hover:border-[#D52B2B] hover:bg-[#FBF9F5] sm:min-h-[260px]">
              <input
                id="coverImageInput"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleImageChange(
                    e.target.files?.[0] || null
                  )
                }
              />

              <div className="mb-4 flex h-14 w-14 items-center justify-center bg-white text-[#D52B2B] shadow-sm">
                <UploadCloud size={24} />
              </div>

              <p className="text-sm font-bold text-[#24262B]">
                {coverImage
                  ? "Change cover image"
                  : "Upload cover image"}
              </p>

              <p className="mt-2 text-xs text-black/40">
                Click to browse JPG, PNG or WebP
              </p>

              <p className="mt-1 text-[10px] text-black/35">
                Recommended 1600 × 900px · Maximum 5MB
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
                    {coverImage?.name}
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
              <div className="flex items-center gap-2 text-xs text-black/40">
                <ImageIcon size={14} />
                No cover image selected yet.
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ARTICLE INFORMATION */}

      <section className={`${sectionClass} p-5 sm:p-7 lg:p-8`}>
        <SectionHeading
          icon={FileText}
          title="Article Information"
          description="Add the headline and essential details of your story."
        />

        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">

          <div className="lg:col-span-2">
            <label className={labelClass}>
              Article Title
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter a clear and engaging headline"
              className="min-h-14 w-full border border-[#E5E1D8] bg-[#F8F7F3] px-4 py-3 text-lg font-semibold text-[#17181B] outline-none transition placeholder:font-normal placeholder:text-black/30 focus:border-[#D52B2B] focus:bg-white sm:text-xl"
            />
          </div>

          <div>
            <label className={labelClass}>
              URL Slug
            </label>

            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="article-url-slug"
              className={`${inputClass} font-mono`}
            />

            <p className="mt-2 break-all text-[10px] text-black/40">
              /story/{slug || "article-slug"}
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Subtitle
            </label>

            <input
              value={subtitle}
              onChange={(e) =>
                setSubtitle(e.target.value)
              }
              placeholder="Short supporting headline"
              className={inputClass}
            />
          </div>

          <div className="lg:col-span-2">
            <label className={labelClass}>
              Article Excerpt
            </label>

            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Write a short summary of your article..."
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
          description="Choose the category, author and editorial placement."
        />

        <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="sm:col-span-2 lg:col-span-3">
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

          <div>
            <label className={labelClass}>
              Author
            </label>

            <select
              id="article-author"
              name="author_id"
              value={authorId}
              onChange={(e) => {
                setAuthorId(e.target.value);
                setMessage("");
              }}
              className={inputClass}
              required
              aria-label="Select article author"
            >
              <option value="">
                {authors.length > 0
                  ? "Select author"
                  : "No authors available"}
              </option>

              {authors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>

            <p className="mt-2 text-[10px] text-black/40">
              {authors.length} {authors.length === 1 ? "author" : "authors"} available
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Reading Time (minutes)
            </label>

            <input
              type="number"
              min="1"
              value={readingTime}
              onChange={(e) =>
                setReadingTime(e.target.value)
              }
              className={inputClass}
            />

            <p className="mt-2 text-[10px] text-black/40">
              Estimated reading time: {estimatedReadingTime} min
            </p>
          </div>
        </div>

        {/* EDITORIAL FLAGS */}

        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">

          <label className="flex cursor-pointer items-center gap-3 border border-[#E7E4DC] p-4 transition hover:border-[#D52B2B]">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) =>
                setIsFeatured(e.target.checked)
              }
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
              onChange={(e) =>
                setIsTrending(e.target.checked)
              }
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
              onChange={(e) =>
                setIsDaily(e.target.checked)
              }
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

    
      {/* MAIN ARTICLE - LAST CONTENT SECTION */}

      <section className={`${sectionClass} min-w-0 p-5 sm:p-7 lg:p-8`}>
        <SectionHeading
          icon={FileText}
          title="Main Article"
          description="Write, format and organize the complete story."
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
            onInsert={(markdown) => {
              editorRef.current?.insertMarkdown(markdown);
              editorRef.current?.focus();
            }}
          />
        </div>
      </section>

      {/* SCHEDULE POPUP */}

      {scheduleModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              setScheduleModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="schedule-modal-title"
            className="w-full max-w-[480px] border border-[#E7E4DC] bg-white p-6 shadow-2xl sm:p-8"
          >
            {/* POPUP HEADER */}

            <div className="mb-7 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F7F5F0] text-[#D52B2B]">
                  <CalendarClock size={21} />
                </div>

                <div>
                  <h2
                    id="schedule-modal-title"
                    className="text-xl font-black text-[#17181B]"
                  >
                    Schedule Article
                  </h2>

                  <p className="mt-1 text-sm text-black/45">
                    Choose when your article should be published.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                disabled={saving}
                aria-label="Close schedule popup"
                className="text-2xl leading-none text-black/40 transition hover:text-black disabled:opacity-40"
              >
                ×
              </button>
            </div>

            {/* DATE TIME INPUT */}

            <div className="mb-7">
              <label
                htmlFor="scheduledAt"
                className={labelClass}
              >
                Publish Date & Time
              </label>

              <input
                id="scheduledAt"
                type="datetime-local"
                value={scheduledAt}
                min={getLocalDateTimeMin()}
                onChange={(event) => {
                  setScheduledAt(event.target.value);
                  setMessage("");
                }}
                className={inputClass}
              />

              <p className="mt-3 text-xs leading-5 text-black/40">
                Select a future date and time. The article will
                remain unpublished until its scheduled time.
              </p>
            </div>

            {/* POPUP ACTIONS */}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => setScheduleModalOpen(false)}
                className="min-h-12 border border-[#E5E1D8] px-5 py-3 text-sm font-bold text-[#24262B] transition hover:bg-[#F7F5F0] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving || uploading || !scheduledAt}
                onClick={() =>
                  handleSave("scheduled", scheduledAt)
                }
                className="min-h-12 bg-[#D52B2B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#B92323] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && savingStatus === "scheduled"
                  ? "Scheduling..."
                  : "Confirm Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STICKY SAVE BAR */}

      <section className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCD8CE] bg-white/95 px-3 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(16,17,20,0.08)] backdrop-blur sm:sticky sm:bottom-0 sm:border sm:p-5">
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          {/* STATUS MESSAGE */}

          <div className="min-w-0" aria-live="polite">
            {message ? (
              <p
                className={
                  message.toLowerCase().includes("success")
                    ? "flex items-center gap-2 break-words text-sm text-green-700"
                    : "break-words text-sm text-[#D52B2B]"
                }
              >
                {message.toLowerCase().includes("success") && (
                  <CheckCircle2 size={15} />
                )}

                {message}
              </p>
            ) : (
              <p className="text-xs text-black/40">
                Review your article before publishing.
              </p>
            )}
          </div>

          {/* ACTION BUTTONS */}

          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end sm:gap-3">

            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave("draft")}
              className="min-h-11 w-full border border-[#DCD8CE] px-2 py-2.5 text-[11px] font-bold text-[#24262B] transition hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-12 sm:w-auto sm:px-5 sm:py-3 sm:text-sm"
            >
              {saving && savingStatus === "draft"
                ? "Saving..."
                : "Save Draft"}
            </button>

            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => setScheduleModalOpen(true)}
              className="min-h-11 w-full border border-[#D52B2B] px-2 py-2.5 text-[11px] font-bold text-[#D52B2B] transition hover:bg-[#D52B2B]/5 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-12 sm:w-auto sm:px-5 sm:py-3 sm:text-sm"
            >
              Schedule Publish
            </button>

            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave("published")}
              className="min-h-11 w-full bg-[#D52B2B] px-2 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#B92323] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-12 sm:w-auto sm:px-6 sm:py-3 sm:text-sm"
            >
              {uploading
                ? "Uploading..."
                : saving && savingStatus === "published"
                  ? "Publishing..."
                  : "Publish Article"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
