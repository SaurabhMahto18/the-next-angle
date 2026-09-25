"use client";

import {
  ChangeEvent,
  useEffect,
  useState,
} from "react";

import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  Eye,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/* =========================================================
   TYPES
========================================================= */

type Status =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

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

  status: Status;

  published_at: string | null;
  scheduled_at: string | null;

  is_featured: boolean;
  is_trending: boolean;
  is_daily: boolean;

  is_photo_story: boolean;
};

type PhotoStory = {
  id: string;
  article_id: string;
};

type PhotoItem = {
  id: string;
  image_url: string;
  title: string | null;
  description: string | null;
  credit: string | null;
  sort_order: number;
};

type LocalPhoto = {
  id: string;
  image_url: string;
  title: string;
  description: string;
  credit: string;
};

type Props = {
  article: Article;
  photoStory: PhotoStory;
  items: PhotoItem[];
  categories: Category[];
  authors: Author[];
};

/* =========================================================
   HELPERS
========================================================= */

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/* =========================================================
   IST DATE HELPERS
========================================================= */

function formatIndiaDateTimeInput(
  value: string | null
) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }
  ).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [
      part.type,
      part.value,
    ])
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

/* =========================================================
   IST → UTC
========================================================= */

function indiaDateTimeToUTCISOString(
  value: string
) {
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/
  );

  if (!match) {
    return null;
  }

  const [
    ,
    year,
    month,
    day,
    hour,
    minute,
  ] = match;

  const utcMillis =
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute)
    ) -
    5.5 *
      60 *
      60 *
      1000;

  return new Date(
    utcMillis
  ).toISOString();
}

/* =========================================================
   COMPONENT
========================================================= */

export default function PhotoStoryEditForm({
  article,
  photoStory,
  items,
  categories,
  authors,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  /* =======================================================
     STORY INFORMATION
  ======================================================= */

  const [title, setTitle] =
    useState(article.title || "");

  const [slug, setSlug] =
    useState(article.slug || "");

  const [slugManuallyEdited, setSlugManuallyEdited] =
    useState(true);

  const [subtitle, setSubtitle] =
    useState(article.subtitle || "");

  const [excerpt, setExcerpt] =
    useState(article.excerpt || "");

  const [categoryId, setCategoryId] =
    useState(article.category_id || "");

  const [authorId, setAuthorId] =
    useState(article.author_id || "");

  const [readingTime, setReadingTime] =
    useState(
      String(
        article.reading_time ||
          Math.max(
            1,
            Math.ceil(
              items.length / 4
            )
          )
      )
    );

  /* =======================================================
     PUBLICATION
  ======================================================= */

  const [status, setStatus] =
    useState<Status>(
      article.status
    );

  const [scheduledAt, setScheduledAt] =
    useState(
      formatIndiaDateTimeInput(
        article.scheduled_at
      )
    );

  /* =======================================================
     FLAGS
  ======================================================= */

  const [isFeatured, setIsFeatured] =
    useState(
      Boolean(article.is_featured)
    );

  const [isTrending, setIsTrending] =
    useState(
      Boolean(article.is_trending)
    );

  const [isDaily, setIsDaily] =
    useState(
      Boolean(article.is_daily)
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
     COVER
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

  /* =======================================================
     PHOTO GALLERY
  ======================================================= */

  const [photos, setPhotos] =
    useState<LocalPhoto[]>(
      items.map((item) => ({
        id: item.id,
        image_url: item.image_url,
        title: item.title || "",
        description:
          item.description || "",
        credit: item.credit || "",
      }))
    );

  /* =======================================================
     UI
  ======================================================= */

  const [saving, setSaving] =
    useState(false);

  const [savingAction, setSavingAction] =
    useState<Status | null>(null);

  const [uploadingCover, setUploadingCover] =
    useState(false);

  const [uploadingPhotoId, setUploadingPhotoId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState("");

  /* =========================================================
     STORAGE UPLOAD
  ========================================================= */

  async function uploadFile(
    file: File,
    folder: string
  ) {
    const extension =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase() ||
      "jpg";

    const path =
      `${folder}/${crypto.randomUUID()}.${extension}`;

    const {
      error,
    } =
      await supabase.storage
        .from("article-images")
        .upload(
          path,
          file,
          {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          }
        );

    if (error) {
      throw error;
    }

    const {
      data,
    } =
      supabase.storage
        .from("article-images")
        .getPublicUrl(path);

    return data.publicUrl;
  }

  /* =========================================================
     COVER CHANGE
  ========================================================= */

  function handleCoverChange(
    file: File | null
  ) {
    if (!file) {
      return;
    }

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      setMessage(
        "Please select a valid image."
      );
      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setMessage(
        "Cover image must be smaller than 5MB."
      );
      return;
    }

    if (
      coverPreview &&
      coverPreview.startsWith(
        "blob:"
      )
    ) {
      URL.revokeObjectURL(
        coverPreview
      );
    }

    setCoverImage(file);

    setCoverPreview(
      URL.createObjectURL(file)
    );

    setMessage("");
  }

  /* =========================================================
     ADD PHOTO
  ========================================================= */

  function addPhoto() {
    setPhotos((current) => [
      ...current,
      {
        id:
          crypto.randomUUID(),
        image_url: "",
        title: "",
        description: "",
        credit: "",
      },
    ]);
  }

  /* =========================================================
     REMOVE PHOTO
  ========================================================= */

  function removePhoto(
    id: string
  ) {
    setPhotos((current) =>
      current.filter(
        (photo) =>
          photo.id !== id
      )
    );
  }

  /* =========================================================
     PHOTO UPLOAD
  ========================================================= */

  async function handlePhotoUpload(
    photoId: string,
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      setMessage(
        "Please select a valid image."
      );

      event.target.value = "";
      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setMessage(
        "Photo must be smaller than 5MB."
      );

      event.target.value = "";
      return;
    }

    setUploadingPhotoId(
      photoId
    );

    try {
      const url =
        await uploadFile(
          file,
          "photo-stories"
        );

      setPhotos((current) =>
        current.map(
          (photo) =>
            photo.id === photoId
              ? {
                  ...photo,
                  image_url: url,
                }
              : photo
        )
      );

      setMessage("");
    } catch (error) {
      console.error(
        "Photo upload error:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Photo upload failed."
      );
    } finally {
      setUploadingPhotoId(
        null
      );

      event.target.value = "";
    }
  }

  /* =========================================================
     PHOTO TITLE
  ========================================================= */

  function updatePhotoTitle(
    id: string,
    value: string
  ) {
    setPhotos((current) =>
      current.map(
        (photo) =>
          photo.id === id
            ? {
                ...photo,
                title: value,
              }
            : photo
      )
    );
  }

  /* =========================================================
     PHOTO DESCRIPTION
  ========================================================= */

  function updatePhotoDescription(
    id: string,
    value: string
  ) {
    setPhotos((current) =>
      current.map(
        (photo) =>
          photo.id === id
            ? {
                ...photo,
                description: value,
              }
            : photo
      )
    );
  }

  /* =========================================================
     PHOTO CREDIT
  ========================================================= */

  function updatePhotoCredit(
    id: string,
    value: string
  ) {
    setPhotos((current) =>
      current.map(
        (photo) =>
          photo.id === id
            ? {
                ...photo,
                credit: value,
              }
            : photo
      )
    );
  }

  /* =========================================================
     MOVE PHOTO
  ========================================================= */

  function movePhoto(
    index: number,
    direction: "up" | "down"
  ) {
    const target =
      direction === "up"
        ? index - 1
        : index + 1;

    if (
      target < 0 ||
      target >= photos.length
    ) {
      return;
    }

    const next = [
      ...photos,
    ];

    [
      next[index],
      next[target],
    ] = [
      next[target],
      next[index],
    ];

    setPhotos(next);
  }

  /* =========================================================
     VALIDATION
  ========================================================= */

  function validate(
    nextStatus: Status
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

    if (
      !coverImage &&
      !coverImageUrl
    ) {
      return "Cover image is required.";
    }

    if (!photos.length) {
      return "Add at least one photo.";
    }

    if (
      photos.some(
        (photo) =>
          !photo.image_url
      )
    ) {
      return "Every photo must have an image.";
    }

    if (
      photos.some(
        (photo) =>
          !photo.title.trim()
      )
    ) {
      return "Every photo must have a title.";
    }

    if (
      photos.some(
        (photo) =>
          !photo.description.trim()
      )
    ) {
      return "Every photo must have a description.";
    }

    if (
      nextStatus ===
      "scheduled"
    ) {
      if (!scheduledAt) {
        return "Please select a schedule date and time.";
      }

      const scheduledUTC =
        indiaDateTimeToUTCISOString(
          scheduledAt
        );

      if (!scheduledUTC) {
        return "Invalid schedule date and time.";
      }

      if (
        new Date(
          scheduledUTC
        ).getTime() <=
        Date.now()
      ) {
        return "Schedule time must be in the future.";
      }
    }

    return null;
  }

  /* =========================================================
     SAVE / UPDATE PHOTO STORY
  ========================================================= */

  async function handleSave(
    overrideStatus?: Status
  ) {
    const nextStatus =
      overrideStatus || status;

    const validationError =
      validate(nextStatus);

    if (validationError) {
      setMessage(
        validationError
      );
      return;
    }

    setSaving(true);

    setSavingAction(
      nextStatus
    );

    setMessage("");

    try {
      /* =====================================================
         1. COVER
      ===================================================== */

      let finalCoverUrl =
        coverImageUrl;

      if (coverImage) {
        setUploadingCover(true);

        finalCoverUrl =
          await uploadFile(
            coverImage,
            "covers"
          );

        setUploadingCover(false);

        setCoverImageUrl(
          finalCoverUrl
        );
      }

      /* =====================================================
         2. SCHEDULE
      ===================================================== */

      let scheduledUTC:
        | string
        | null = null;

      if (
        nextStatus ===
        "scheduled"
      ) {
        scheduledUTC =
          indiaDateTimeToUTCISOString(
            scheduledAt
          );

        if (!scheduledUTC) {
          throw new Error(
            "Invalid schedule date and time."
          );
        }
      }

      /* =====================================================
         3. PUBLISHED TIME
      ===================================================== */

      let publishedAt:
        | string
        | null = null;

      if (
        nextStatus ===
        "published"
      ) {
        publishedAt =
          article.status ===
          "published"
            ? article.published_at ||
              new Date().toISOString()
            : new Date().toISOString();
      }

      /* =====================================================
         4. UPDATE ARTICLE
      ===================================================== */

      const articleUpdate = {
        title:
          title.trim(),

        slug:
          slug.trim(),

        subtitle:
          subtitle.trim() ||
          null,

        excerpt:
          excerpt.trim() ||
          null,

        category_id:
          categoryId,

        author_id:
          authorId,

        reading_time:
          Math.max(
            1,
            Number(
              readingTime
            ) || 1
          ),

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

        status:
          nextStatus,

        published_at:
          nextStatus ===
          "published"
            ? publishedAt
            : null,

        scheduled_at:
          nextStatus ===
          "scheduled"
            ? scheduledUTC
            : null,

        is_featured:
          isFeatured,

        is_trending:
          isTrending,

        is_daily:
          isDaily,

        is_photo_story:
          true,

        is_visual_story:
          false,

        updated_at:
          new Date().toISOString(),
      };

      const {
        error:
          articleError,
      } =
        await supabase
          .from("articles")
          .update(
            articleUpdate
          )
          .eq(
            "id",
            article.id
          );

      if (articleError) {
        throw articleError;
      }

      /* =====================================================
         5. UPDATE PHOTO STORY
      ===================================================== */

      const {
        error:
          photoStoryError,
      } =
        await supabase
          .from("photo_stories")
          .update({
            updated_at:
              new Date().toISOString(),
          })
          .eq(
            "id",
            photoStory.id
          );

      if (photoStoryError) {
        throw photoStoryError;
      }

      /* =====================================================
         6. REPLACE PHOTO ITEMS
      ===================================================== */

      const {
        error:
          deleteItemsError,
      } =
        await supabase
          .from(
            "photo_story_items"
          )
          .delete()
          .eq(
            "photo_story_id",
            photoStory.id
          );

      if (deleteItemsError) {
        throw deleteItemsError;
      }

      const photoRows =
        photos.map(
          (
            photo,
            index
          ) => ({
            photo_story_id:
              photoStory.id,

            image_url:
              photo.image_url,

            title:
              photo.title.trim(),

            description:
              photo.description.trim(),

            credit:
              photo.credit.trim() ||
              null,

            sort_order:
              index,
          })
        );

      const {
        error:
          photoItemsError,
      } =
        await supabase
          .from(
            "photo_story_items"
          )
          .insert(
            photoRows
          );

      if (photoItemsError) {
        throw photoItemsError;
      }

      /* =====================================================
         7. SUCCESS
      ===================================================== */

      setStatus(
        nextStatus
      );

      setMessage(
        nextStatus ===
          "published"
          ? "Photo Story published successfully."
          : nextStatus ===
              "scheduled"
            ? "Photo Story scheduled successfully."
            : nextStatus ===
                "archived"
              ? "Photo Story archived successfully."
              : "Photo Story draft saved successfully."
      );

      setTimeout(() => {
        router.push(
          "/admin/photo-stories"
        );

        router.refresh();
      }, 700);
    } catch (error) {
      console.error(
        "Update Photo Story error:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the Photo Story."
      );
    } finally {
      setSaving(false);
      setUploadingCover(false);
      setSavingAction(null);
    }
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="min-h-screen bg-[#F7F5F0]">

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="border-b border-black/10 pb-7">

          <button
            type="button"
            onClick={() =>
              router.push(
                "/admin/photo-stories"
              )
            }
            className="mb-5 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#777] hover:text-[#F22B2B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Photo Stories
          </button>

          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

            <div>

              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                Editorial / Photo Stories
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Edit Photo Story
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666]">
                Update the story,
                publication settings,
                SEO and complete
                visual sequence.
              </p>

            </div>

            <div className="flex flex-wrap gap-2">

              <span className="border border-[#F22B2B]/20 bg-[#F22B2B]/5 px-3 py-2 text-[9px] font-black uppercase tracking-[0.15em] text-[#F22B2B]">
                PHOTO STORY
              </span>

              <span className="border border-black/10 bg-white px-3 py-2 text-[9px] font-black uppercase tracking-[0.15em] text-[#666]">
                {photos.length} PHOTOS
              </span>

              <span className="border border-black/10 bg-white px-3 py-2 text-[9px] font-black uppercase tracking-[0.15em] text-[#666]">
                {status.toUpperCase()}
              </span>

            </div>

          </div>

        </div>

        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">

          <main className="space-y-8">

            {/* =================================================
                STORY INFORMATION
            ================================================= */}

            <section className="border border-black/10 bg-white p-6">

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Story Details
              </p>

              <h2 className="mt-1 text-xl font-black">
                Photo Story Information
              </h2>

              <div className="mt-6 space-y-5">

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
                    placeholder="Enter Photo Story title"
                    className="h-12 w-full border border-black/10 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
                  />

                </div>

                {/* SLUG */}

                <div>

                  <div className="mb-2 flex items-center justify-between">

                    <label className="text-sm font-medium">
                      Slug
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          slugManuallyEdited
                        ) {
                          setSlugManuallyEdited(
                            false
                          );
                          setSlug(
                            slugify(
                              title
                            )
                          );
                        } else {
                          setSlugManuallyEdited(
                            true
                          );
                        }
                      }}
                      className="text-[9px] font-black uppercase tracking-[0.1em] text-[#F22B2B]"
                    >
                      {slugManuallyEdited
                        ? "Auto Slug"
                        : "Edit Slug"}
                    </button>

                  </div>

                  <input
                    value={slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(
                        true
                      );

                      setSlug(
                        slugify(
                          e.target.value
                        )
                      );
                    }}
                    className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-4 font-mono text-sm outline-none focus:border-[#F22B2B]"
                  />

                  <p className="mt-2 text-xs text-[#888]">
                    /story/
                    {slug ||
                      "your-story-slug"}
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
                    className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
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
                    placeholder="Short summary of the Photo Story"
                    className="w-full resize-none border border-black/10 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                  />

                </div>

              </div>

            </section>

            {/* =================================================
                COVER
            ================================================= */}

            <section className="border border-black/10 bg-white p-6">

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Cover
              </p>

              <h2 className="mt-1 text-xl font-black">
                Cover Image
              </h2>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">

                <label className="flex min-h-[220px] cursor-pointer items-center justify-center border-2 border-dashed border-black/10 bg-[#F7F5F0] p-8 text-center hover:border-[#F22B2B]">

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) =>
                      handleCoverChange(
                        e.target.files?.[0] ||
                          null
                      )
                    }
                  />

                  <div>

                    {uploadingCover ? (
                      <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#F22B2B]" />
                    ) : (
                      <Upload className="mx-auto h-7 w-7 text-[#F22B2B]" />
                    )}

                    <p className="mt-4 text-sm font-black">
                      {uploadingCover
                        ? "Uploading..."
                        : coverImageUrl
                          ? "Replace Cover Image"
                          : "Choose Cover Image"}
                    </p>

                    <p className="mt-1 text-xs text-[#888]">
                      JPG, PNG or WebP · Max 5MB
                    </p>

                  </div>

                </label>

                {coverPreview ? (
                  <div className="overflow-hidden border border-black/10">

                    <img
                      src={
                        coverPreview
                      }
                      alt="Photo Story cover preview"
                      className="aspect-[16/9] h-full w-full object-cover"
                    />

                  </div>
                ) : (
                  <div className="flex aspect-[16/9] items-center justify-center border border-black/10 bg-[#111]">

                    <ImageIcon className="h-10 w-10 text-white/20" />

                  </div>
                )}

              </div>

            </section>

            {/* =================================================
                PHOTO GALLERY
            ================================================= */}

            <section className="border border-black/10 bg-white">

              <div className="flex flex-col gap-4 border-b border-black/10 p-6 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                    Visual Sequence
                  </p>

                  <h2 className="mt-1 text-xl font-black">
                    Photo Gallery
                  </h2>

                  <p className="mt-1 text-sm text-[#666]">
                    Every photo can have its
                    own title, description
                    and credit.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={addPhoto}
                  className="inline-flex items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-[10px] font-black uppercase tracking-[0.14em] text-white hover:bg-[#F22B2B]"
                >
                  <Plus className="h-4 w-4" />
                  Add Photo
                </button>

              </div>

              <div className="divide-y divide-black/10">

                {photos.map(
                  (
                    photo,
                    index
                  ) => (
                    <div
                      key={
                        photo.id
                      }
                      className="p-5 sm:p-6"
                    >

                      <div className="flex flex-col gap-6 lg:flex-row">

                        {/* NUMBER */}

                        <div className="shrink-0">

                          <span className="text-2xl font-black text-[#F22B2B]">
                            {String(
                              index + 1
                            ).padStart(
                              2,
                              "0"
                            )}
                          </span>

                        </div>

                        {/* IMAGE */}

                        <div className="w-full lg:w-[280px]">

                          <div className="relative aspect-[4/3] overflow-hidden border border-black/10 bg-[#111]">

                            {photo.image_url ? (
                              <img
                                src={
                                  photo.image_url
                                }
                                alt={
                                  photo.title ||
                                  `Photo ${
                                    index +
                                    1
                                  }`
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">

                                <ImageIcon className="h-10 w-10 text-white/20" />

                              </div>
                            )}

                            {uploadingPhotoId ===
                              photo.id && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/70">

                                <Loader2 className="h-7 w-7 animate-spin text-white" />

                              </div>
                            )}

                          </div>

                          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-black/15 px-4 py-3 text-[9px] font-black uppercase tracking-[0.12em] hover:border-[#F22B2B] hover:text-[#F22B2B]">

                            <Upload className="h-3.5 w-3.5" />

                            {photo.image_url
                              ? "Replace Photo"
                              : "Upload Photo"}

                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handlePhotoUpload(
                                  photo.id,
                                  e
                                )
                              }
                            />

                          </label>

                        </div>

                        {/* DETAILS */}

                        <div className="min-w-0 flex-1">

                          {/* TITLE */}

                          <div>

                            <label className="mb-2 block text-sm font-medium">
                              Photo Title
                            </label>

                            <input
                              value={
                                photo.title
                              }
                              onChange={(e) =>
                                updatePhotoTitle(
                                  photo.id,
                                  e.target.value
                                )
                              }
                              placeholder="Give this photo a short title..."
                              className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
                            />

                          </div>

                          {/* DESCRIPTION */}

                          <div className="mt-4">

                            <label className="mb-2 block text-sm font-medium">
                              Description
                            </label>

                            <textarea
                              value={
                                photo.description
                              }
                              onChange={(e) =>
                                updatePhotoDescription(
                                  photo.id,
                                  e.target.value
                                )
                              }
                              rows={5}
                              placeholder="Explain what this photo shows and why it matters..."
                              className="w-full resize-none border border-black/10 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                            />

                          </div>

                          {/* CREDIT */}

                          <div className="mt-4">

                            <label className="mb-2 block text-sm font-medium">
                              Photo Credit
                            </label>

                            <input
                              value={
                                photo.credit
                              }
                              onChange={(e) =>
                                updatePhotoCredit(
                                  photo.id,
                                  e.target.value
                                )
                              }
                              placeholder="Photographer / Agency / Source"
                              className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-4 text-sm outline-none focus:border-[#F22B2B]"
                            />

                          </div>

                          {/* CONTROLS */}

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">

                            <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#999]">
                              Position{" "}
                              {index + 1}
                            </span>

                            <div className="flex gap-1">

                              <button
                                type="button"
                                disabled={
                                  index ===
                                  0
                                }
                                onClick={() =>
                                  movePhoto(
                                    index,
                                    "up"
                                  )
                                }
                                className="border border-black/15 p-2 hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-30"
                                aria-label="Move photo up"
                              >
                                <ArrowUp className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                disabled={
                                  index ===
                                  photos.length -
                                    1
                                }
                                onClick={() =>
                                  movePhoto(
                                    index,
                                    "down"
                                  )
                                }
                                className="border border-black/15 p-2 hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:opacity-30"
                                aria-label="Move photo down"
                              >
                                <ArrowDown className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  removePhoto(
                                    photo.id
                                  )
                                }
                                className="ml-2 border border-red-200 p-2 text-red-600 hover:bg-red-600 hover:text-white"
                                aria-label="Delete photo"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>
                  )
                )}

                {!photos.length && (
                  <div className="px-6 py-16 text-center">

                    <ImageIcon className="mx-auto h-10 w-10 text-[#F22B2B]" />

                    <p className="mt-4 text-lg font-black">
                      No photos added yet
                    </p>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777]">
                      Add your first photo to
                      start building the visual
                      sequence.
                    </p>

                    <button
                      type="button"
                      onClick={addPhoto}
                      className="mt-5 inline-flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-white hover:bg-[#F22B2B]"
                    >
                      <Plus className="h-4 w-4" />
                      Add First Photo
                    </button>

                  </div>
                )}

              </div>

            </section>

          </main>

          {/* =================================================
              SIDEBAR
          ================================================= */}

          <aside className="space-y-6">

            {/* STORY SETTINGS */}

            <section className="border border-black/10 bg-white">

              <div className="border-b border-black/10 p-5">

                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                  Editorial
                </p>

                <h2 className="mt-1 text-lg font-black">
                  Story Settings
                </h2>

              </div>

              <div className="space-y-5 p-5">

                {/* CATEGORY */}

                <div>

                  <label className="mb-2 block text-sm font-medium">
                    Category
                  </label>

                  <select
                    value={
                      categoryId
                    }
                    onChange={(e) =>
                      setCategoryId(
                        e.target.value
                      )
                    }
                    className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
                  >

                    <option value="">
                      Select category
                    </option>

                    {categories.map(
                      (category) => (
                        <option
                          key={
                            category.id
                          }
                          value={
                            category.id
                          }
                        >
                          {
                            category.name
                          }
                        </option>
                      )
                    )}

                  </select>

                </div>

                {/* AUTHOR */}

                <div>

                  <label className="mb-2 block text-sm font-medium">
                    Author
                  </label>

                  <select
                    value={
                      authorId
                    }
                    onChange={(e) =>
                      setAuthorId(
                        e.target.value
                      )
                    }
                    className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
                  >

                    <option value="">
                      Select author
                    </option>

                    {authors.map(
                      (author) => (
                        <option
                          key={
                            author.id
                          }
                          value={
                            author.id
                          }
                        >
                          {
                            author.name
                          }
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
                    value={
                      readingTime
                    }
                    onChange={(e) =>
                      setReadingTime(
                        e.target.value
                      )
                    }
                    className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
                  />

                  <p className="mt-1 text-[10px] text-[#999]">
                    Estimated reading time
                    in minutes.
                  </p>

                </div>

              </div>

            </section>

            {/* PUBLICATION */}

            <section className="border border-[#F22B2B]/20 bg-[#F22B2B]/5 p-5">

              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                Publication
              </p>

              <h2 className="mt-1 text-lg font-black">
                Schedule
              </h2>

              <label className="mt-5 block text-sm font-medium">
                Date & Time (IST)
              </label>

              <input
                type="datetime-local"
                value={
                  scheduledAt
                }
                onChange={(e) =>
                  setScheduledAt(
                    e.target.value
                  )
                }
                className="mt-2 h-11 w-full border border-black/10 bg-white px-3 text-sm outline-none focus:border-[#F22B2B]"
              />

              <p className="mt-2 text-[10px] text-[#777]">
                Asia/Kolkata · UTC
                +05:30
              </p>

              <p className="mt-3 border-t border-[#F22B2B]/10 pt-3 text-[10px] leading-5 text-[#777]">
                Use Schedule from the
                bottom action bar to publish
                this story automatically at
                the selected IST time.
              </p>

            </section>

            {/* FLAGS */}

            <section className="border border-black/10 bg-white">

              <div className="border-b border-black/10 p-5">

                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                  Placement
                </p>

                <h2 className="mt-1 text-lg font-black">
                  Editorial Flags
                </h2>

              </div>

              <div className="space-y-3 p-5">

                <Flag
                  label="Featured"
                  description="Show prominently"
                  checked={
                    isFeatured
                  }
                  onChange={
                    setIsFeatured
                  }
                />

                <Flag
                  label="Trending"
                  description="Add to trending"
                  checked={
                    isTrending
                  }
                  onChange={
                    setIsTrending
                  }
                />

                <Flag
                  label="Daily Angle"
                  description="Feature on Daily Angle"
                  checked={
                    isDaily
                  }
                  onChange={
                    setIsDaily
                  }
                />

              </div>

            </section>

            {/* SEO */}

            <section className="border border-black/10 bg-white">

              <div className="border-b border-black/10 p-5">

                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                  Search
                </p>

                <h2 className="mt-1 text-lg font-black">
                  SEO
                </h2>

              </div>

              <div className="space-y-5 p-5">

                {/* SEO TITLE */}

                <div>

                  <div className="mb-2 flex justify-between">

                    <label className="text-sm font-medium">
                      SEO Title
                    </label>

                    <span className="text-[10px] text-[#888]">
                      {
                        seoTitle.length
                      }
                      /70
                    </span>

                  </div>

                  <input
                    value={
                      seoTitle
                    }
                    maxLength={
                      70
                    }
                    onChange={(e) =>
                      setSeoTitle(
                        e.target.value
                      )
                    }
                    placeholder="SEO-friendly title"
                    className="h-11 w-full border border-black/10 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
                  />

                </div>

                {/* SEO DESCRIPTION */}

                <div>

                  <div className="mb-2 flex justify-between">

                    <label className="text-sm font-medium">
                      SEO Description
                    </label>

                    <span className="text-[10px] text-[#888]">
                      {
                        seoDescription.length
                      }
                      /160
                    </span>

                  </div>

                  <textarea
                    value={
                      seoDescription
                    }
                    maxLength={
                      160
                    }
                    rows={5}
                    onChange={(e) =>
                      setSeoDescription(
                        e.target.value
                      )
                    }
                    placeholder="Search result description"
                    className="w-full resize-none border border-black/10 bg-[#F7F5F0] px-3 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                  />

                </div>

              </div>

            </section>

          </aside>

        </div>

        {/* =================================================
            SAVE BAR
        ================================================= */}

        <div className="sticky bottom-0 z-30 mt-8 border border-black/10 bg-white p-4 shadow-lg">

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            {/* MESSAGE */}

            <div className="min-h-5">

              {message && (
                <p className="text-sm text-[#F22B2B]">
                  {message}
                </p>
              )}

            </div>

            {/* ACTIONS */}

            <div className="grid grid-cols-2 gap-2 sm:flex">

              {/* PREVIEW */}

              <button
                type="button"
                disabled={
                  saving
                }
                onClick={() =>
                  router.push(
                    `/admin/photo-stories/${article.id}/preview`
                  )
                }
                className="inline-flex items-center justify-center gap-2 border border-black/15 px-5 py-3 text-sm font-medium hover:bg-black/5 disabled:opacity-50"
              >
                <Eye className="h-4 w-4" />
                Preview
              </button>

              {/* SAVE DRAFT */}

              <button
                type="button"
                disabled={
                  saving
                }
                onClick={() =>
                  handleSave(
                    "draft"
                  )
                }
                className="inline-flex items-center justify-center gap-2 border border-black/15 px-5 py-3 text-sm font-medium hover:bg-black/5 disabled:opacity-50"
              >

                {savingAction ===
                "draft" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}

                {savingAction ===
                "draft"
                  ? "Saving..."
                  : "Save Draft"}

              </button>

              {/* SCHEDULE */}

              <button
                type="button"
                disabled={
                  saving
                }
                onClick={() =>
                  handleSave(
                    "scheduled"
                  )
                }
                className="inline-flex items-center justify-center gap-2 border border-[#F22B2B] px-5 py-3 text-sm font-medium text-[#F22B2B] hover:bg-[#F22B2B] hover:text-white disabled:opacity-50"
              >

                {savingAction ===
                "scheduled" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}

                {savingAction ===
                "scheduled"
                  ? "Scheduling..."
                  : "Schedule"}

              </button>

              {/* PUBLISH */}

              <button
                type="button"
                disabled={
                  saving
                }
                onClick={() =>
                  handleSave(
                    "published"
                  )
                }
                className="col-span-2 inline-flex items-center justify-center gap-2 bg-[#F22B2B] px-6 py-3 text-sm font-medium text-white hover:bg-[#D92323] disabled:opacity-50 sm:col-span-1"
              >

                {savingAction ===
                "published" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}

                {savingAction ===
                "published"
                  ? "Publishing..."
                  : "Publish"}

              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   FLAG COMPONENT
========================================================= */

function Flag({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (
    value: boolean
  ) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 border border-black/10 p-4 hover:border-black/30">

      <input
        type="checkbox"
        checked={checked}
        onChange={(e) =>
          onChange(
            e.target.checked
          )
        }
        className="h-4 w-4 accent-[#F22B2B]"
      />

      <div>

        <p className="text-sm font-medium">
          {label}
        </p>

        <p className="text-xs text-[#888]">
          {description}
        </p>

      </div>

    </label>
  );
}