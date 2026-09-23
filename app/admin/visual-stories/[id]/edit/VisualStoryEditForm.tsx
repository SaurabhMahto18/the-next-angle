"use client";

import {
  ChangeEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
};

type Author = {
  id: string;
  name: string;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  category_id: string | null;
  author_id: string | null;
  reading_time: number | null;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  status:
    | "draft"
    | "scheduled"
    | "published"
    | "archived";
  published_at: string | null;
  scheduled_at: string | null;
  is_visual_story: boolean;
};

type VisualStory = {
  id: string;
  article_id: string;
};

type VisualStoryItem = {
  id: string;
  image_url: string;
  slide_title: string | null;
  description: string | null;
  sort_order: number;
};

type Slide = {
  id: string;
  imageUrl: string;
  imageFile: File | null;
  previewUrl: string;
  slideTitle: string;
  description: string;
};

type VisualStoryEditFormProps = {
  article: Article;
  visualStory: VisualStory;
  items: VisualStoryItem[];
  categories: Category[];
  authors: Author[];
};

type Status = "draft" | "scheduled" | "published";

export default function VisualStoryEditForm({
  article,
  visualStory,
  items,
  categories,
  authors,
}: VisualStoryEditFormProps) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const coverInputRef = useRef<HTMLInputElement | null>(
    null
  );

  /* -------------------------------------------------------
     ARTICLE
  ------------------------------------------------------- */

  const [title, setTitle] = useState(
    article.title || ""
  );

  const [slug, setSlug] = useState(
    article.slug || ""
  );

  const [slugEdited, setSlugEdited] = useState(true);

  const [subtitle, setSubtitle] = useState(
    article.subtitle || ""
  );

  const [excerpt, setExcerpt] = useState(
    article.excerpt || ""
  );

  const [categoryId, setCategoryId] = useState(
    article.category_id || ""
  );

  const [authorId, setAuthorId] = useState(
    article.author_id || ""
  );

  /* -------------------------------------------------------
     COVER
  ------------------------------------------------------- */

  const [coverFile, setCoverFile] =
    useState<File | null>(null);

  const [coverPreview, setCoverPreview] = useState(
    article.cover_image_url || ""
  );

  const [coverImageUrl, setCoverImageUrl] = useState(
    article.cover_image_url || ""
  );

  /* -------------------------------------------------------
     SLIDES
  ------------------------------------------------------- */

  const [slides, setSlides] = useState<Slide[]>(
    items.map((item) => ({
      id: item.id,
      imageUrl: item.image_url,
      imageFile: null,
      previewUrl: item.image_url,
      slideTitle: item.slide_title || "",
      description: item.description || "",
    }))
  );

  /* -------------------------------------------------------
     SEO
  ------------------------------------------------------- */

  const [seoTitle, setSeoTitle] = useState(
    article.seo_title || ""
  );

  const [seoDescription, setSeoDescription] =
    useState(article.seo_description || "");

  /* -------------------------------------------------------
     PUBLISHING
  ------------------------------------------------------- */

  const [status, setStatus] = useState<Status>(
    article.status === "scheduled"
      ? "scheduled"
      : article.status === "published"
        ? "published"
        : "draft"
  );

  const [scheduledAt, setScheduledAt] = useState(
    () => {
      if (!article.scheduled_at) return "";

      const date = new Date(
        article.scheduled_at
      );

      if (Number.isNaN(date.getTime())) {
        return "";
      }

      const offset =
        date.getTimezoneOffset();

      const localDate = new Date(
        date.getTime() -
          offset * 60 * 1000
      );

      return localDate
        .toISOString()
        .slice(0, 16);
    }
  );

  /* -------------------------------------------------------
     STATE
  ------------------------------------------------------- */

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] =
    useState(false);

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
     STATS
  ------------------------------------------------------- */

  const slideCount = slides.length;

  const hasImages = useMemo(() => {
    return slides.some(
      (slide) =>
        slide.imageFile ||
        slide.imageUrl
    );
  }, [slides]);

  /* -------------------------------------------------------
     COVER
  ------------------------------------------------------- */

  function handleCoverChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(
        "Please select a valid cover image."
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Cover image must be smaller than 5MB."
      );
      return;
    }

    setError("");
    setSuccess("");

    setCoverFile(file);

    if (coverPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(coverPreview);
    }

    setCoverPreview(
      URL.createObjectURL(file)
    );
  }

  function removeCover() {
    if (
      coverPreview &&
      coverPreview.startsWith("blob:")
    ) {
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
     SLIDE IMAGE
  ------------------------------------------------------- */

  function handleSlideImageChange(
    index: number,
    file: File | null
  ) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(
        "Please select a valid slide image."
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Each slide image must be smaller than 5MB."
      );
      return;
    }

    setError("");
    setSuccess("");

    setSlides((current) =>
      current.map((slide, slideIndex) => {
        if (slideIndex !== index) {
          return slide;
        }

        if (
          slide.previewUrl &&
          slide.previewUrl.startsWith("blob:")
        ) {
          URL.revokeObjectURL(
            slide.previewUrl
          );
        }

        return {
          ...slide,
          imageFile: file,
          imageUrl: "",
          previewUrl:
            URL.createObjectURL(file),
        };
      })
    );
  }

  /* -------------------------------------------------------
     ADD SLIDE
  ------------------------------------------------------- */

  function addSlide() {
    setSlides((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        imageUrl: "",
        imageFile: null,
        previewUrl: "",
        slideTitle: "",
        description: "",
      },
    ]);
  }

  /* -------------------------------------------------------
     REMOVE SLIDE
  ------------------------------------------------------- */

  function removeSlide(index: number) {
    setSlides((current) => {
      const slide = current[index];

      if (
        slide?.previewUrl &&
        slide.previewUrl.startsWith("blob:")
      ) {
        URL.revokeObjectURL(
          slide.previewUrl
        );
      }

      return current.filter(
        (_, slideIndex) =>
          slideIndex !== index
      );
    });
  }

  /* -------------------------------------------------------
     UPDATE SLIDE
  ------------------------------------------------------- */

  function updateSlide(
    index: number,
    field:
      | "slideTitle"
      | "description",
    value: string
  ) {
    setSlides((current) =>
      current.map((slide, slideIndex) =>
        slideIndex === index
          ? {
              ...slide,
              [field]: value,
            }
          : slide
      )
    );
  }

  /* -------------------------------------------------------
     MOVE SLIDE
  ------------------------------------------------------- */

  function moveSlide(
    index: number,
    direction: "up" | "down"
  ) {
    setSlides((current) => {
      const targetIndex =
        direction === "up"
          ? index - 1
          : index + 1;

      if (
        targetIndex < 0 ||
        targetIndex >= current.length
      ) {
        return current;
      }

      const next = [...current];

      [
        next[index],
        next[targetIndex],
      ] = [
        next[targetIndex],
        next[index],
      ];

      return next;
    });
  }

  /* -------------------------------------------------------
     UPLOAD
  ------------------------------------------------------- */

  async function uploadFile(
    file: File,
    folder: string
  ) {
    const extension =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase() || "jpg";

    const fileName =
      `${crypto.randomUUID()}.${extension}`;

    const path =
      `${folder}/${fileName}`;

    const {
      error: uploadError,
    } = await supabase.storage
      .from("article-images")
      .upload(
        path,
        file,
        {
          cacheControl: "3600",
          upsert: false,
        }
      );

    if (uploadError) {
      throw new Error(
        uploadError.message
      );
    }

    const { data } =
      supabase.storage
        .from("article-images")
        .getPublicUrl(path);

    return data.publicUrl;
  }

  /* -------------------------------------------------------
     VALIDATION
  ------------------------------------------------------- */

  function validateForm(
    saveStatus: Status
  ) {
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

    if (!slides.length) {
      return "Add at least one slide.";
    }

    const missingImage = slides.find(
      (slide) =>
        !slide.imageFile &&
        !slide.imageUrl
    );

    if (missingImage) {
      return "Every slide must have an image.";
    }

    const missingTitle = slides.find(
      (slide) =>
        !slide.slideTitle.trim()
    );

    if (missingTitle) {
      return "Every slide needs a title.";
    }

    if (
      saveStatus === "scheduled" &&
      !scheduledAt
    ) {
      return (
        "Please select a scheduled date and time."
      );
    }

    if (
      saveStatus === "scheduled" &&
      scheduledAt
    ) {
      const selectedTime =
        new Date(scheduledAt);

      if (
        Number.isNaN(
          selectedTime.getTime()
        )
      ) {
        return (
          "Please select a valid scheduled date and time."
        );
      }

      if (
        selectedTime.getTime() <=
        Date.now()
      ) {
        return (
          "Scheduled time must be in the future."
        );
      }
    }

    return null;
  }

  /* -------------------------------------------------------
     SAVE
  ------------------------------------------------------- */

  async function handleSave(
    saveStatus: Status
  ) {
    setError("");
    setSuccess("");

    const validationError =
      validateForm(saveStatus);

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

      /* --------------------------------
         COVER
      --------------------------------- */

      let finalCoverUrl =
        coverImageUrl;

      if (coverFile) {
        setUploading(true);

        finalCoverUrl =
          await uploadFile(
            coverFile,
            "covers"
          );
      }

      /* --------------------------------
         SCHEDULE
      --------------------------------- */

      let finalScheduledAt:
        | string
        | null = null;

      if (
        saveStatus === "scheduled" &&
        scheduledAt
      ) {
        finalScheduledAt =
          new Date(
            scheduledAt
          ).toISOString();
      }

      const now =
        new Date().toISOString();

      /* --------------------------------
         SLIDES
      --------------------------------- */

      const finalSlides: {
        image_url: string;
        slide_title: string | null;
        description: string | null;
        sort_order: number;
      }[] = [];

      for (
        let index = 0;
        index < slides.length;
        index++
      ) {
        const slide = slides[index];

        let imageUrl =
          slide.imageUrl;

        if (slide.imageFile) {
          setUploading(true);

          imageUrl =
            await uploadFile(
              slide.imageFile,
              "visual-stories"
            );
        }

        if (!imageUrl) {
          throw new Error(
            `Slide ${index + 1} is missing an image.`
          );
        }

        finalSlides.push({
          image_url: imageUrl,
          slide_title:
            slide.slideTitle.trim() ||
            null,
          description:
            slide.description.trim() ||
            null,
          sort_order: index,
        });
      }

      /* --------------------------------
         ARTICLE UPDATE
      --------------------------------- */

      const articlePayload = {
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
          Math.ceil(
            finalSlides.length * 0.5
          )
        ),

        is_photo_story: false,
        is_visual_story: true,

        cover_image_url:
          finalCoverUrl,

        seo_title:
          seoTitle.trim() ||
          title.trim(),

        seo_description:
          seoDescription.trim() ||
          excerpt.trim() ||
          subtitle.trim() ||
          null,

        status: saveStatus,

        published_at:
          saveStatus === "published"
            ? article.published_at ||
              now
            : null,

        scheduled_at:
          saveStatus === "scheduled"
            ? finalScheduledAt
            : null,

        updated_at: now,
      };

      const {
        error: articleError,
      } = await supabase
        .from("articles")
        .update(articlePayload)
        .eq("id", article.id)
        .eq(
          "is_visual_story",
          true
        );

      if (articleError) {
        throw new Error(
          articleError.message
        );
      }

      /* --------------------------------
         VISUAL STORY
      --------------------------------- */

      const {
        error: storyError,
      } = await supabase
        .from("visual_stories")
        .update({
          updated_at: now,
        })
        .eq(
          "id",
          visualStory.id
        );

      if (storyError) {
        throw new Error(
          storyError.message
        );
      }

      /* --------------------------------
         DELETE OLD SLIDES
      --------------------------------- */

      const {
        error: deleteError,
      } = await supabase
        .from("visual_story_items")
        .delete()
        .eq(
          "visual_story_id",
          visualStory.id
        );

      if (deleteError) {
        throw new Error(
          deleteError.message
        );
      }

      /* --------------------------------
         INSERT UPDATED SLIDES
      --------------------------------- */

      const slideRows =
        finalSlides.map(
          (slide) => ({
            visual_story_id:
              visualStory.id,
            image_url:
              slide.image_url,
            slide_title:
              slide.slide_title,
            description:
              slide.description,
            sort_order:
              slide.sort_order,
          })
        );

      const {
        error: insertError,
      } = await supabase
        .from("visual_story_items")
        .insert(
          slideRows
        );

      if (insertError) {
        throw new Error(
          insertError.message
        );
      }

      setUploading(false);
      setStatus(saveStatus);

      if (
        saveStatus === "published"
      ) {
        setSuccess(
          "Visual Story updated and published successfully."
        );
      } else if (
        saveStatus === "scheduled"
      ) {
        setSuccess(
          "Visual Story updated and scheduled successfully."
        );
      } else {
        setSuccess(
          "Visual Story draft saved successfully."
        );
      }

      router.push(
        `/admin/visual-stories/${article.id}/edit`
      );

      router.refresh();
    } catch (saveError) {
      console.error(
        "Visual Story save error:",
        saveError
      );

      setError(
        saveError instanceof Error
          ? saveError.message
          : "Something went wrong while saving the Visual Story."
      );
    } finally {
      setUploading(false);
      setSaving(false);
    }
  }

  /* -------------------------------------------------------
     UI
  ------------------------------------------------------- */

  return (
    <div className="space-y-8">

      {/* ERROR */}

      {error && (
        <div className="flex items-start justify-between gap-4 border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={() =>
              setError("")
            }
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

      {/* HEADER */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <div className="flex flex-col gap-4 border-b border-[#0A0A0A]/10 px-6 py-5 md:flex-row md:items-end md:justify-between">

          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
              Visual Story / Edit
            </p>

            <h1 className="mt-1 text-3xl font-black">
              Edit Visual Story
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777]">
              Update the story, visual sequence,
              editorial context and publication settings.
            </p>
          </div>

          <div className="border border-[#0A0A0A]/10 px-5 py-3">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#888]">
              Slides
            </p>

            <p className="mt-1 text-2xl font-black">
              {slideCount}
            </p>
          </div>

        </div>
      </section>

      {/* STORY INFORMATION */}

      <section className="border border-[#0A0A0A]/10 bg-white">

        <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
            Visual Story
          </p>

          <h2 className="mt-1 text-xl font-black">
            Story Information
          </h2>
        </div>

        <div className="space-y-6 p-6">

          <div>
            <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
              Title
            </label>

            <input
              value={title}
              onChange={(event) =>
                setTitle(
                  event.target.value
                )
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
                  makeSlug(
                    event.target.value
                  )
                );
              }}
              placeholder="visual-story-slug"
              className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
            />

            <p className="mt-2 text-xs text-[#777]">
              /story/
              {slug ||
                "your-story-slug"}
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

          <p className="mt-1 text-xs text-[#777]">
            Recommended: 1600 × 900px · Maximum 5MB
          </p>
        </div>

        <div className="p-6">

          {coverPreview ? (
            <div className="relative overflow-hidden border border-[#0A0A0A]/10">

              <img
                src={coverPreview}
                alt="Visual Story cover"
                className="aspect-[16/9] w-full object-cover"
              />

              <div className="absolute right-3 top-3 flex gap-2">

                <button
                  type="button"
                  onClick={() =>
                    coverInputRef.current?.click()
                  }
                  className="flex items-center gap-2 bg-[#0A0A0A] px-3 py-2 text-xs font-bold text-white hover:bg-[#F22B2B]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Replace
                </button>

                <button
                  type="button"
                  onClick={removeCover}
                  className="flex items-center gap-2 bg-white px-3 py-2 text-xs font-bold text-[#0A0A0A] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>

              </div>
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
              Each slide has its own image, title and explanation.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white hover:bg-[#F22B2B]">

            <Upload className="h-4 w-4" />

            Add Slides

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => {
                const files = Array.from(
                  event.target.files ?? []
                );

                if (!files.length) return;

                const invalidFile =
                  files.find(
                    (file) =>
                      !file.type.startsWith(
                        "image/"
                      ) ||
                      file.size >
                        5 *
                          1024 *
                          1024
                  );

                if (invalidFile) {
                  setError(
                    "Each slide image must be an image file smaller than 5MB."
                  );
                  return;
                }

                setError("");

                const newSlides =
                  files.map(
                    (file) => ({
                      id: crypto.randomUUID(),
                      imageUrl: "",
                      imageFile: file,
                      previewUrl:
                        URL.createObjectURL(
                          file
                        ),
                      slideTitle: "",
                      description: "",
                    })
                  );

                setSlides(
                  (current) => [
                    ...current,
                    ...newSlides,
                  ]
                );

                event.target.value = "";
              }}
              className="hidden"
            />

          </label>
        </div>

        <div className="space-y-6 p-6">

          {slides.map(
            (slide, index) => (
              <article
                key={slide.id}
                className="border border-[#0A0A0A]/10 bg-[#F7F5F0]"
              >

                {/* HEADER */}

                <div className="flex items-center justify-between border-b border-[#0A0A0A]/10 bg-white px-4 py-3">

                  <div className="flex items-center gap-3">

                    <span className="flex h-9 w-9 items-center justify-center bg-[#0A0A0A] text-xs font-black text-white">
                      {String(
                        index + 1
                      ).padStart(
                        2,
                        "0"
                      )}
                    </span>

                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#F22B2B]">
                        Slide
                      </p>

                      <p className="text-xs font-black uppercase tracking-[0.1em]">
                        {String(
                          index + 1
                        ).padStart(
                          2,
                          "0"
                        )}
                      </p>
                    </div>

                  </div>

                  <div className="flex items-center gap-1">

                    <button
                      type="button"
                      onClick={() =>
                        moveSlide(
                          index,
                          "up"
                        )
                      }
                      disabled={
                        index === 0
                      }
                      className="border border-[#0A0A0A]/10 bg-white p-2 disabled:opacity-30"
                      aria-label="Move slide up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        moveSlide(
                          index,
                          "down"
                        )
                      }
                      disabled={
                        index ===
                        slides.length -
                          1
                      }
                      className="border border-[#0A0A0A]/10 bg-white p-2 disabled:opacity-30"
                      aria-label="Move slide down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        removeSlide(
                          index
                        )
                      }
                      className="border border-[#0A0A0A]/10 bg-white p-2 text-[#777] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove slide"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                  </div>

                </div>

                {/* BODY */}

                <div className="grid gap-6 p-4 lg:grid-cols-[420px_1fr]">

                  {/* IMAGE */}

                  <div>
                    <label className="block cursor-pointer">

                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) =>
                          handleSlideImageChange(
                            index,
                            event.target
                              .files?.[0] ||
                              null
                          )
                        }
                      />

                      {slide.previewUrl ? (
                        <div className="group relative overflow-hidden border border-[#0A0A0A]/10 bg-black">

                          <img
                            src={
                              slide.previewUrl
                            }
                            alt={`Slide ${
                              index + 1
                            }`}
                            className="aspect-[16/10] w-full object-cover"
                          />

                          <div className="absolute inset-x-0 bottom-0 bg-black/70 px-3 py-2 text-center text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                            Replace image
                          </div>

                        </div>
                      ) : (
                        <div className="flex aspect-[16/10] items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-white">
                          <div className="text-center">

                            <ImagePlus className="mx-auto mb-3 h-7 w-7 text-[#F22B2B]" />

                            <p className="text-xs font-bold">
                              Add slide image
                            </p>

                            <p className="mt-1 text-[11px] text-[#888]">
                              Maximum 5MB
                            </p>

                          </div>
                        </div>
                      )}

                    </label>
                  </div>

                  {/* TEXT */}

                  <div className="space-y-5">

                    <div>
                      <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.15em]">
                        Slide Title
                      </label>

                      <input
                        value={
                          slide.slideTitle
                        }
                        onChange={(
                          event
                        ) =>
                          updateSlide(
                            index,
                            "slideTitle",
                            event.target
                              .value
                          )
                        }
                        placeholder="Example: India's growing digital economy"
                        className="w-full border border-[#0A0A0A]/15 bg-white px-4 py-3 text-base font-bold outline-none focus:border-[#F22B2B]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.15em]">
                        Description
                      </label>

                      <textarea
                        value={
                          slide.description
                        }
                        onChange={(
                          event
                        ) =>
                          updateSlide(
                            index,
                            "description",
                            event.target
                              .value
                          )
                        }
                        rows={7}
                        placeholder="Explain the point shown in this slide..."
                        className="w-full resize-y border border-[#0A0A0A]/15 bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                      />
                    </div>

                  </div>

                </div>

              </article>
            )
          )}

          <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#F7F5F0] hover:border-[#F22B2B] hover:bg-white">

            <ImagePlus className="mb-2 h-6 w-6 text-[#F22B2B]" />

            <span className="text-xs font-black uppercase tracking-[0.12em]">
              Add More Slides
            </span>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => {
                const files = Array.from(
                  event.target.files ?? []
                );

                if (!files.length) return;

                const invalidFile =
                  files.find(
                    (file) =>
                      !file.type.startsWith(
                        "image/"
                      ) ||
                      file.size >
                        5 *
                          1024 *
                          1024
                  );

                if (invalidFile) {
                  setError(
                    "Each slide image must be an image file smaller than 5MB."
                  );
                  return;
                }

                const newSlides =
                  files.map(
                    (file) => ({
                      id: crypto.randomUUID(),
                      imageUrl: "",
                      imageFile: file,
                      previewUrl:
                        URL.createObjectURL(
                          file
                        ),
                      slideTitle: "",
                      description: "",
                    })
                  );

                setSlides(
                  (current) => [
                    ...current,
                    ...newSlides,
                  ]
                );

                setError("");
                event.target.value = "";
              }}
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

              <span>
                SEO Title
              </span>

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

              <span>
                SEO Description
              </span>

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
                [
                  "scheduled",
                  "Scheduled",
                ],
                [
                  "published",
                  "Published",
                ],
              ] as const
            ).map(
              ([value, label]) => (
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
                    {value ===
                      "draft" &&
                      "Save without publishing"}

                    {value ===
                      "scheduled" &&
                      "Publish automatically later"}

                    {value ===
                      "published" &&
                      "Publish immediately"}
                  </span>

                </button>
              )
            )}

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
                Time is based on your local
                browser time and will be stored
                in UTC.
              </p>

            </div>
          )}

        </div>
      </section>

      {/* ACTIONS */}

      <div className="flex flex-col-reverse gap-3 border-t border-[#0A0A0A]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">

        <button
          type="button"
          onClick={() =>
            router.push(
              "/admin/visual-stories"
            )
          }
          disabled={saving}
          className="border border-[#0A0A0A]/15 bg-white px-6 py-3 text-sm font-bold hover:border-[#0A0A0A] disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() =>
            handleSave(status)
          }
          disabled={
            saving ||
            uploading ||
            !hasImages
          }
          className="flex items-center justify-center gap-2 bg-[#0A0A0A] px-7 py-3 text-sm font-black text-white hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
        >

          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />

              {uploading
                ? "Uploading..."
                : status ===
                    "published"
                  ? "Publishing..."
                  : status ===
                      "scheduled"
                    ? "Scheduling..."
                    : "Saving..."}
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />

              {status ===
                "published"
                ? "Publish Visual Story"
                : status ===
                    "scheduled"
                  ? "Schedule Visual Story"
                  : "Save Visual Story"}
            </>
          )}

        </button>

      </div>
    </div>
  );
}