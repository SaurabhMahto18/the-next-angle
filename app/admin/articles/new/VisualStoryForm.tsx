"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Eye,
  ImagePlus,
  Loader2,
  Share2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
};

type Author = {
  id: string;
  name: string;
};

type SlideItem = {
  id: string;
  file: File | null;
  previewUrl: string;
  imageUrl: string;
  slideTitle: string;
  description: string;
};

type VisualStoryFormProps = {
  categories: Category[];
  authors: Author[];
};

type Status = "draft" | "scheduled" | "published";

function createSlide(): SlideItem {
  return {
    id: crypto.randomUUID(),
    file: null,
    previewUrl: "",
    imageUrl: "",
    slideTitle: "",
    description: "",
  };
}

export default function VisualStoryForm({
  categories,
  authors,
}: VisualStoryFormProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [excerpt, setExcerpt] = useState("");

  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");

  const [slides, setSlides] = useState<SlideItem[]>([
    createSlide(),
  ]);

  const [activeSlide, setActiveSlide] = useState(0);

  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");

  const [status, setStatus] = useState<Status>("draft");
  const [scheduledAt, setScheduledAt] = useState("");

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* -------------------------------------------------------
     SLUG
  ------------------------------------------------------- */

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/['"]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 180);
  }

  useEffect(() => {
    if (!slugEdited) {
      setSlug(makeSlug(title));
    }
  }, [title, slugEdited]);

  /* -------------------------------------------------------
     COVER IMAGE
  ------------------------------------------------------- */

  function handleCoverChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Cover image must be smaller than 5MB.");
      return;
    }

    setError("");
    setCoverFile(file);

    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }

    setCoverPreview(URL.createObjectURL(file));
  }

  function removeCover() {
    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }

    setCoverFile(null);
    setCoverPreview("");
    setCoverImageUrl("");

    if (coverInputRef.current) {
      coverInputRef.current.value = "";
    }
  }

  /* -------------------------------------------------------
     SLIDES
  ------------------------------------------------------- */

  function handleSlideFiles(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    const invalidFile = files.find(
      (file) =>
        !file.type.startsWith("image/") ||
        file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {
      setError(
        "Each slide image must be an image file smaller than 5MB."
      );
      return;
    }

    setError("");

    const newSlides: SlideItem[] = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      imageUrl: "",
      slideTitle: "",
      description: "",
    }));

    setSlides((current) => {
      const emptyFirst =
        current.length === 1 &&
        !current[0].file &&
        !current[0].imageUrl;

      if (emptyFirst) {
        return newSlides;
      }

      return [...current, ...newSlides];
    });

    setActiveSlide((current) => {
      const hasEmptyFirst =
        slides.length === 1 &&
        !slides[0].file &&
        !slides[0].imageUrl;

      if (hasEmptyFirst) {
        return 0;
      }

      return current;
    });

    event.target.value = "";
  }

  function updateSlide(
    id: string,
    field: "slideTitle" | "description",
    value: string
  ) {
    setSlides((current) =>
      current.map((slide) =>
        slide.id === id
          ? {
              ...slide,
              [field]: value,
            }
          : slide
      )
    );
  }

  function removeSlide(id: string) {
    setSlides((current) => {
      const slide = current.find(
        (item) => item.id === id
      );

      if (slide?.previewUrl) {
        URL.revokeObjectURL(slide.previewUrl);
      }

      const next = current.filter(
        (item) => item.id !== id
      );

      return next.length ? next : [createSlide()];
    });

    setActiveSlide((current) => {
      if (current > 0) {
        return current - 1;
      }

      return 0;
    });
  }

  function moveSlide(
    id: string,
    direction: "up" | "down"
  ) {
    setSlides((current) => {
      const index = current.findIndex(
        (slide) => slide.id === id
      );

      if (index === -1) return current;

      const newIndex =
        direction === "up"
          ? index - 1
          : index + 1;

      if (
        newIndex < 0 ||
        newIndex >= current.length
      ) {
        return current;
      }

      const next = [...current];

      [next[index], next[newIndex]] = [
        next[newIndex],
        next[index],
      ];

      return next;
    });

    setActiveSlide((current) => {
      const index = slides.findIndex(
        (slide) => slide.id === id
      );

      if (index === -1) return current;

      const newIndex =
        direction === "up"
          ? index - 1
          : index + 1;

      if (
        newIndex < 0 ||
        newIndex >= slides.length
      ) {
        return current;
      }

      if (current === index) {
        return newIndex;
      }

      if (current === newIndex) {
        return index;
      }

      return current;
    });
  }

  function goToPreviousSlide() {
    setActiveSlide((current) =>
      current <= 0
        ? Math.max(slides.length - 1, 0)
        : current - 1
    );
  }

  function goToNextSlide() {
    setActiveSlide((current) =>
      current >= slides.length - 1
        ? 0
        : current + 1
    );
  }

  /* -------------------------------------------------------
     STORAGE
  ------------------------------------------------------- */

  async function uploadFile(
    file: File,
    folder: string
  ) {
    const extension =
      file.name.split(".").pop()?.toLowerCase() ||
      "jpg";

    const fileName = `${crypto.randomUUID()}.${extension}`;

    const path = `${folder}/${fileName}`;

    const { error: uploadError } =
      await supabase.storage
        .from("article-images")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
        });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from("article-images")
      .getPublicUrl(path);

    return data.publicUrl;
  }

  /* -------------------------------------------------------
     VALIDATION
  ------------------------------------------------------- */

  function validateForm() {
    if (!title.trim()) {
      return "Title is required.";
    }

    if (!slug.trim()) {
      return "Slug is required.";
    }

    if (!categoryId) {
      return "Please select a category.";
    }

    if (!authorId) {
      return "Please select an author.";
    }

    if (!coverFile && !coverImageUrl) {
      return "Cover image is required.";
    }

    const usableSlides = slides.filter(
      (slide) =>
        slide.file || slide.imageUrl
    );

    if (!usableSlides.length) {
      return "Add at least one slide.";
    }

    const incompleteSlide = usableSlides.find(
      (slide) => !slide.slideTitle.trim()
    );

    if (incompleteSlide) {
      return "Every slide needs a title.";
    }

    if (status === "scheduled" && !scheduledAt) {
      return "Please select a scheduled date and time.";
    }

    if (status === "scheduled") {
      const selectedTime = new Date(scheduledAt);

      if (Number.isNaN(selectedTime.getTime())) {
        return "Please select a valid scheduled date and time.";
      }

      if (selectedTime.getTime() <= Date.now()) {
        return "Scheduled time must be in the future.";
      }
    }

    return null;
  }

  /* -------------------------------------------------------
     SAVE
  ------------------------------------------------------- */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    try {
      setSaving(true);

      /* Cover */

      let finalCoverUrl = coverImageUrl;

      if (coverFile) {
        setUploading(true);

        finalCoverUrl = await uploadFile(
          coverFile,
          "covers"
        );

        setUploading(false);
      }

      /* Slides */

      const usableSlides = slides.filter(
        (slide) =>
          slide.file || slide.imageUrl
      );

      const finalSlides: Array<{
        imageUrl: string;
        slideTitle: string;
        description: string;
        sortOrder: number;
      }> = [];

      for (
        let index = 0;
        index < usableSlides.length;
        index++
      ) {
        const slide = usableSlides[index];

        setUploading(true);

        let imageUrl = slide.imageUrl;

        if (slide.file) {
          imageUrl = await uploadFile(
            slide.file,
            "visual-stories"
          );
        }

        finalSlides.push({
          imageUrl,
          slideTitle:
            slide.slideTitle.trim(),
          description:
            slide.description.trim(),
          sortOrder: index,
        });
      }

      setUploading(false);

      /* Scheduled time */

      let finalScheduledAt: string | null = null;

      if (
        status === "scheduled" &&
        scheduledAt
      ) {
        finalScheduledAt = new Date(
          scheduledAt
        ).toISOString();
      }

      const now = new Date().toISOString();

      /* Article */

      const { data: article, error: articleError } =
        await supabase
          .from("articles")
          .insert({
            title: title.trim(),
            slug: slug.trim(),
            subtitle:
              subtitle.trim() || null,
            excerpt:
              excerpt.trim() || null,
            content: "",
            category_id: categoryId,
            author_id: authorId,
            reading_time: Math.max(
              1,
              Math.ceil(finalSlides.length * 0.5)
            ),

            is_featured: false,
            is_trending: false,
            is_daily: false,

            is_photo_story: false,
            is_visual_story: true,

            cover_image_url: finalCoverUrl,

            seo_title:
              seoTitle.trim() ||
              title.trim(),

            seo_description:
              seoDescription.trim() ||
              excerpt.trim() ||
              subtitle.trim() ||
              null,

            status,

            published_at:
              status === "published"
                ? now
                : null,

            scheduled_at:
              status === "scheduled"
                ? finalScheduledAt
                : null,

            updated_at: now,
          })
          .select("id")
          .single();

      if (articleError || !article) {
        throw new Error(
          articleError?.message ||
            "Failed to create Visual Story."
        );
      }

      /* Visual Story */

      const {
        data: visualStory,
        error: visualStoryError,
      } = await supabase
        .from("visual_stories")
        .insert({
          article_id: article.id,
        })
        .select("id")
        .single();

      if (
        visualStoryError ||
        !visualStory
      ) {
        throw new Error(
          visualStoryError?.message ||
            "Failed to create Visual Story record."
        );
      }

      /* Slides */

      const slideRows = finalSlides.map(
        (slide) => ({
          visual_story_id:
            visualStory.id,
          image_url: slide.imageUrl,
          slide_title:
            slide.slideTitle || null,
          description:
            slide.description || null,
          sort_order:
            slide.sortOrder,
        })
      );

      const { error: slidesError } =
        await supabase
          .from("visual_story_items")
          .insert(slideRows);

      if (slidesError) {
        throw new Error(
          slidesError.message
        );
      }

      setSuccess(
        "Visual Story saved successfully."
      );

      router.push(
        `/admin/visual-stories/${article.id}/edit`
      );

      router.refresh();
    } catch (submitError) {
      console.error(
        "Visual Story save error:",
        submitError
      );

      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while saving the Visual Story."
      );
    } finally {
      setUploading(false);
      setSaving(false);
    }
  }

  /* -------------------------------------------------------
     PREVIEW DATA
  ------------------------------------------------------- */

  const usablePreviewSlides = slides.filter(
    (slide) =>
      slide.file || slide.imageUrl
  );

  const currentPreviewSlide =
    usablePreviewSlides[
      Math.min(
        activeSlide,
        Math.max(
          usablePreviewSlides.length - 1,
          0
        )
      )
    ];

  const currentPreviewIndex =
    usablePreviewSlides.findIndex(
      (slide) =>
        slide.id ===
        currentPreviewSlide?.id
    );

  /* -------------------------------------------------------
     UI
  ------------------------------------------------------- */

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8"
    >
      {/* ERROR */}

      {error && (
        <div className="flex items-start justify-between gap-4 border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div className="flex items-center gap-3 border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
          <Check className="h-4 w-4" />
          {success}
        </div>
      )}

      {/* STORY INFORMATION */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
            Visual Story
          </p>

          <h2 className="mt-1 text-xl font-black">
            Story Information
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#777]">
            Build a visual-first story designed for a
            portrait, slide-by-slide reading experience.
          </p>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
              Title
            </label>

            <input
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Enter Visual Story title"
              className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-4 text-lg font-semibold outline-none focus:border-[#F22B2B]"
            />
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
              Slug
            </label>

            <input
              value={slug}
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(
                  makeSlug(event.target.value)
                );
              }}
              placeholder="visual-story-slug"
              className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
            />

            <p className="mt-2 text-xs text-[#777]">
              /story/
              {slug || "your-story-slug"}
            </p>
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
              Subtitle
            </label>

            <input
              value={subtitle}
              onChange={(event) =>
                setSubtitle(
                  event.target.value
                )
              }
              placeholder="Short supporting headline"
              className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
            />
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
              Excerpt
            </label>

            <textarea
              value={excerpt}
              onChange={(event) =>
                setExcerpt(
                  event.target.value
                )
              }
              rows={4}
              placeholder="Short description of the Visual Story"
              className="w-full resize-y border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
                Category
              </label>

              <select
                value={categoryId}
                onChange={(event) =>
                  setCategoryId(
                    event.target.value
                  )
                }
                className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
              >
                <option value="">
                  Select category
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
                Author
              </label>

              <select
                value={authorId}
                onChange={(event) =>
                  setAuthorId(
                    event.target.value
                  )
                }
                className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
              >
                <option value="">
                  Select author
                </option>

                {authors.map(
                  (author) => (
                    <option
                      key={author.id}
                      value={author.id}
                    >
                      {author.name}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* COVER */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
            Cover
          </p>

          <h2 className="mt-1 text-xl font-black">
            Cover Image
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#777]">
            This image represents the Visual Story on
            listings, article cards and sharing surfaces.
          </p>
        </div>

        <div className="p-6">
          {coverPreview ? (
            <div className="relative overflow-hidden border border-[#0A0A0A]/10">
              <img
                src={coverPreview}
                alt=""
                className="aspect-[16/9] w-full object-cover"
              />

              <button
                type="button"
                onClick={removeCover}
                className="absolute right-3 top-3 flex items-center gap-2 bg-[#0A0A0A] px-3 py-2 text-xs font-bold text-white hover:bg-[#F22B2B]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                coverInputRef.current?.click()
              }
              className="flex min-h-[240px] w-full flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#F7F5F0] hover:border-[#F22B2B] hover:bg-white"
            >
              <ImagePlus className="mb-4 h-8 w-8 text-[#F22B2B]" />

              <span className="text-sm font-bold">
                Upload Cover Image
              </span>

              <span className="mt-2 text-xs text-[#777]">
                JPG, PNG or WebP · Maximum 5MB
              </span>
            </button>
          )}

          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverChange}
            className="hidden"
          />
        </div>
      </section>

      {/* LIVE VIEWER PREVIEW */}

      <section className="overflow-hidden border border-[#0A0A0A]/10 bg-[#0A0A0A]">
        <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-5 text-white md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
              <Eye className="h-3.5 w-3.5" />
              Live Preview
            </div>

            <h2 className="mt-1 text-xl font-black">
              Visual Story Viewer
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/50">
              This is the visual direction your published
              story will follow.
            </p>
          </div>

          <div className="text-[10px] font-black uppercase tracking-[0.14em] text-white/40">
            Portrait · 9:16
          </div>
        </div>

        <div className="flex min-h-[700px] items-center justify-center bg-[#171717] p-6 md:p-10">
          {currentPreviewSlide ? (
            <div className="relative w-full max-w-[420px]">
              <div className="relative aspect-[9/16] overflow-hidden border border-white/10 bg-black shadow-2xl">
                {/* IMAGE */}

                {currentPreviewSlide.previewUrl ||
                currentPreviewSlide.imageUrl ? (
                  <img
                    src={
                      currentPreviewSlide.previewUrl ||
                      currentPreviewSlide.imageUrl
                    }
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ImagePlus className="h-10 w-10 text-white/20" />
                  </div>
                )}

                {/* DARK GRADIENT */}

                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/90" />

                {/* PROGRESS */}

                <div className="absolute left-4 right-4 top-4 z-10 flex gap-1">
                  {usablePreviewSlides.map(
                    (slide, index) => (
                      <div
                        key={slide.id}
                        className={`h-1 flex-1 ${
                          index === currentPreviewIndex
                            ? "bg-white"
                            : "bg-white/30"
                        }`}
                      />
                    )
                  )}
                </div>

                {/* TOP BRAND / SHARE */}

                <div className="absolute left-5 right-5 top-8 z-10 flex items-center justify-between">
                  <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/80">
                    THE NEXT ANGLE
                  </div>

                  <div className="flex h-8 w-8 items-center justify-center border border-white/20 bg-black/20 text-white backdrop-blur-sm">
                    <Share2 className="h-4 w-4" />
                  </div>
                </div>

                {/* CONTENT */}

                <div className="absolute inset-x-0 bottom-0 z-10 p-6 text-white">
                  <div className="mb-4 inline-flex bg-[#F22B2B] px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.14em]">
                    Visual Story
                  </div>

                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/60">
                    {String(
                      currentPreviewIndex + 1
                    ).padStart(2, "0")}{" "}
                    /{" "}
                    {String(
                      usablePreviewSlides.length
                    ).padStart(2, "0")}
                  </p>

                  <h3 className="mt-3 text-2xl font-black leading-[1.05]">
                    {currentPreviewSlide.slideTitle ||
                      "Your slide title will appear here"}
                  </h3>

                  <div className="mt-4 h-px w-10 bg-white/60" />

                  <p className="mt-4 text-sm leading-6 text-white/80">
                    {currentPreviewSlide.description ||
                      "Your slide description will appear here. Use this space to provide context, detail or the story behind the image."}
                  </p>

                  <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40">
                    Image credit will appear on the published
                    story when supported by the editorial data.
                  </p>
                </div>
              </div>

              {/* PREVIEW CONTROLS */}

              <button
                type="button"
                onClick={goToPreviousSlide}
                disabled={
                  usablePreviewSlides.length <= 1
                }
                className="absolute -left-14 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/10 bg-white text-[#0A0A0A] transition-colors hover:bg-[#F22B2B] hover:text-white disabled:opacity-30 md:-left-16"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={goToNextSlide}
                disabled={
                  usablePreviewSlides.length <= 1
                }
                className="absolute -right-14 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/10 bg-white text-[#0A0A0A] transition-colors hover:bg-[#F22B2B] hover:text-white disabled:opacity-30 md:-right-16"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex aspect-[9/16] w-full max-w-[420px] flex-col items-center justify-center border border-white/10 bg-[#111] text-center text-white">
              <ImagePlus className="h-10 w-10 text-[#F22B2B]" />

              <p className="mt-5 text-sm font-black">
                Add your first slide
              </p>

              <p className="mt-2 max-w-[260px] text-xs leading-5 text-white/40">
                Upload a portrait image below to start
                building your Visual Story.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SLIDES */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <div className="flex flex-col gap-4 border-b border-[#0A0A0A]/10 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
              Story Builder
            </p>

            <h2 className="mt-1 text-xl font-black">
              Visual Story Slides
            </h2>

            <p className="mt-1 text-xs leading-5 text-[#777]">
              Build each slide as a standalone portrait
              frame with its own title and description.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white hover:bg-[#F22B2B]">
            <Upload className="h-4 w-4" />
            Add Slides

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleSlideFiles}
              className="hidden"
            />
          </label>
        </div>

        <div className="space-y-6 p-6">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className={`border transition-colors ${
                activeSlide === index
                  ? "border-[#F22B2B]"
                  : "border-[#0A0A0A]/10"
              } bg-[#F7F5F0]`}
            >
              {/* SLIDE HEADER */}

              <div className="flex flex-col gap-4 border-b border-[#0A0A0A]/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(index)
                  }
                  className="flex items-center gap-3 text-left"
                >
                  <span className="flex h-9 w-9 items-center justify-center bg-[#0A0A0A] text-xs font-black text-white">
                    {String(index + 1).padStart(
                      2,
                      "0"
                    )}
                  </span>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#F22B2B]">
                      Visual Story Slide
                    </p>

                    <p className="text-xs font-black uppercase tracking-[0.1em]">
                      {String(index + 1).padStart(
                        2,
                        "0"
                      )}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      moveSlide(
                        slide.id,
                        "up"
                      )
                    }
                    disabled={index === 0}
                    title="Move up"
                    className="border border-[#0A0A0A]/10 bg-white p-2 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      moveSlide(
                        slide.id,
                        "down"
                      )
                    }
                    disabled={
                      index ===
                      slides.length - 1
                    }
                    title="Move down"
                    className="border border-[#0A0A0A]/10 bg-white p-2 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      removeSlide(slide.id)
                    }
                    title="Remove slide"
                    className="border border-[#0A0A0A]/10 bg-white p-2 text-[#777] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* SLIDE BODY */}

              <div className="grid gap-8 p-5 xl:grid-cols-[380px_1fr]">
                {/* PORTRAIT PREVIEW */}

                <div>
                  <div className="relative mx-auto aspect-[9/16] w-full max-w-[380px] overflow-hidden bg-black shadow-lg">
                    {slide.previewUrl ||
                    slide.imageUrl ? (
                      <img
                        src={
                          slide.previewUrl ||
                          slide.imageUrl
                        }
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#111] text-center">
                        <ImagePlus className="h-8 w-8 text-[#F22B2B]" />

                        <p className="mt-4 text-xs font-bold text-white">
                          Add slide image
                        </p>

                        <p className="mt-1 px-8 text-[10px] leading-5 text-white/40">
                          Use the Add Slides button to
                          upload an image.
                        </p>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90" />

                    {/* PROGRESS */}

                    <div className="absolute left-3 right-3 top-3 z-10 flex gap-1">
                      {slides.map(
                        (item, progressIndex) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              setActiveSlide(
                                progressIndex
                              )
                            }
                            className={`h-1 flex-1 ${
                              progressIndex ===
                              index
                                ? "bg-white"
                                : "bg-white/25"
                            }`}
                          />
                        )
                      )}
                    </div>

                    {/* SHARE */}

                    <div className="absolute right-3 top-7 z-10 flex h-7 w-7 items-center justify-center border border-white/20 bg-black/20 text-white">
                      <Share2 className="h-3.5 w-3.5" />
                    </div>

                    {/* BRAND */}

                    <div className="absolute left-4 top-7 z-10 text-[8px] font-black uppercase tracking-[0.18em] text-white/80">
                      THE NEXT ANGLE
                    </div>

                    {/* OVERLAY CONTENT */}

                    <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white">
                      <div className="mb-3 inline-flex bg-[#F22B2B] px-2 py-1 text-[7px] font-black uppercase tracking-[0.12em]">
                        Visual Story
                      </div>

                      <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-white/50">
                        {String(index + 1).padStart(
                          2,
                          "0"
                        )}{" "}
                        /{" "}
                        {String(
                          slides.length
                        ).padStart(2, "0")}
                      </p>

                      <h3 className="mt-2 text-lg font-black leading-[1.08]">
                        {slide.slideTitle ||
                          "Slide title"}
                      </h3>

                      <div className="mt-3 h-px w-8 bg-white/60" />

                      <p className="mt-3 line-clamp-5 text-xs leading-5 text-white/75">
                        {slide.description ||
                          "Slide description will appear here."}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-center text-[9px] font-black uppercase tracking-[0.14em] text-[#999]">
                    Portrait preview · 9:16
                  </p>
                </div>

                {/* EDITOR */}

                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#F22B2B]">
                      Slide {String(index + 1).padStart(
                        2,
                        "0"
                      )}
                    </p>

                    <h3 className="mt-1 text-lg font-black">
                      Editorial Content
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-[#777]">
                      This content appears over the image
                      in the published Visual Story.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.15em]">
                      Slide Title
                    </label>

                    <input
                      value={
                        slide.slideTitle
                      }
                      onChange={(event) =>
                        updateSlide(
                          slide.id,
                          "slideTitle",
                          event.target.value
                        )
                      }
                      placeholder="Example: The city after the rain"
                      className="w-full border border-[#0A0A0A]/15 bg-white px-4 py-3 text-base font-bold outline-none focus:border-[#F22B2B]"
                    />

                    <p className="mt-2 text-[10px] text-[#999]">
                      Keep this short and strong. It is
                      displayed prominently over the image.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.15em]">
                      <span>Description</span>
                      <span className="text-[#999]">
                        {slide.description.length}
                      </span>
                    </label>

                    <textarea
                      value={
                        slide.description
                      }
                      onChange={(event) =>
                        updateSlide(
                          slide.id,
                          "description",
                          event.target.value
                        )
                      }
                      rows={8}
                      placeholder="Explain what the viewer is seeing, why it matters, or add the key context behind this frame..."
                      className="w-full resize-y border border-[#0A0A0A]/15 bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                    />

                    <p className="mt-2 text-[10px] leading-5 text-[#999]">
                      Use this for the context or explanation
                      that accompanies the image.
                    </p>
                  </div>

                  <div className="border border-[#0A0A0A]/10 bg-white p-4">
                    <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#F22B2B]">
                      Image guidance
                    </p>

                    <p className="mt-2 text-xs leading-5 text-[#777]">
                      Portrait images work best for this
                      format. The public viewer is designed
                      around a vertical 9:16 frame.
                    </p>
                  </div>

                  <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#0A0A0A]/20 bg-white px-5 py-4 text-xs font-black uppercase tracking-[0.12em] hover:border-[#F22B2B]">
                    <Upload className="h-4 w-4" />
                    Replace / Add Image

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file =
                          event.target.files?.[0];

                        if (!file) return;

                        if (
                          !file.type.startsWith(
                            "image/"
                          )
                        ) {
                          setError(
                            "Please select a valid image file."
                          );
                          return;
                        }

                        if (
                          file.size >
                          5 * 1024 * 1024
                        ) {
                          setError(
                            "Slide image must be smaller than 5MB."
                          );
                          return;
                        }

                        setError("");

                        const preview =
                          URL.createObjectURL(
                            file
                          );

                        setSlides(
                          (current) =>
                            current.map(
                              (item) =>
                                item.id ===
                                slide.id
                                  ? {
                                      ...item,
                                      file,
                                      previewUrl:
                                        preview,
                                      imageUrl:
                                        "",
                                    }
                                  : item
                            )
                        );

                        setActiveSlide(index);

                        event.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}

          {/* ADD MORE */}

          <label className="flex min-h-[130px] cursor-pointer flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#F7F5F0] hover:border-[#F22B2B] hover:bg-white">
            <ImagePlus className="mb-2 h-7 w-7 text-[#F22B2B]" />

            <span className="text-xs font-black uppercase tracking-[0.12em]">
              Add More Slides
            </span>

            <span className="mt-2 text-[10px] text-[#888]">
              Upload multiple portrait images at once
            </span>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleSlideFiles}
              className="hidden"
            />
          </label>
        </div>
      </section>

      {/* SEO */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
            Search
          </p>

          <h2 className="mt-1 text-xl font-black">
            SEO Settings
          </h2>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <label className="mb-2 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.15em]">
              <span>SEO Title</span>

              <span className="text-[#888]">
                {seoTitle.length}/70
              </span>
            </label>

            <input
              value={seoTitle}
              maxLength={70}
              onChange={(event) =>
                setSeoTitle(
                  event.target.value
                )
              }
              placeholder="SEO title"
              className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.15em]">
              <span>SEO Description</span>

              <span className="text-[#888]">
                {seoDescription.length}/160
              </span>
            </label>

            <textarea
              value={seoDescription}
              maxLength={160}
              onChange={(event) =>
                setSeoDescription(
                  event.target.value
                )
              }
              rows={4}
              placeholder="SEO description"
              className="w-full resize-y border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
            />
          </div>
        </div>
      </section>

      {/* PUBLISHING */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
            Publication
          </p>

          <h2 className="mt-1 text-xl font-black">
            Publishing
          </h2>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-3 md:grid-cols-3">
            {(
              [
                ["draft", "Draft"],
                ["scheduled", "Scheduled"],
                ["published", "Published"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  setStatus(value)
                }
                className={`border px-4 py-4 text-left transition-colors ${
                  status === value
                    ? "border-[#F22B2B] bg-[#F22B2B] text-white"
                    : "border-[#0A0A0A]/10 bg-[#F7F5F0] hover:border-[#0A0A0A]"
                }`}
              >
                <span className="block text-xs font-black uppercase tracking-[0.12em]">
                  {label}
                </span>

                <span
                  className={`mt-1 block text-[11px] ${
                    status === value
                      ? "text-white/70"
                      : "text-[#888]"
                  }`}
                >
                  {value === "draft" &&
                    "Save without publishing"}

                  {value === "scheduled" &&
                    "Publish automatically later"}

                  {value === "published" &&
                    "Publish immediately"}
                </span>
              </button>
            ))}
          </div>

          {status === "scheduled" && (
            <div>
              <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.15em]">
                Schedule Date & Time
              </label>

              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(event) =>
                  setScheduledAt(
                    event.target.value
                  )
                }
                className="border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
              />

              <p className="mt-2 text-xs text-[#888]">
                Time is based on your local browser
                time and will be stored in UTC.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ACTIONS */}

      <div className="flex flex-col-reverse gap-3 border-t border-[#0A0A0A]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={saving}
          className="border border-[#0A0A0A]/15 bg-white px-6 py-3 text-sm font-bold hover:border-[#0A0A0A] disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 bg-[#0A0A0A] px-7 py-3 text-sm font-black text-white hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />

              {uploading
                ? "Uploading..."
                : "Saving..."}
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />

              {status === "published"
                ? "Publish Visual Story"
                : status === "scheduled"
                  ? "Schedule Visual Story"
                  : "Save Visual Story"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}