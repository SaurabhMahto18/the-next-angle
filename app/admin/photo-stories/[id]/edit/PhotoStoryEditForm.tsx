"use client";

import {
  ChangeEvent,
  FormEvent,
  useState,
} from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Status =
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
  category_id: string | null;
  author_id: string | null;
  reading_time: number | null;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  status: Status;
  published_at: string | null;
  scheduled_at: string | null;
  is_photo_story: boolean;
};

type PhotoStory = {
  id: string;
  article_id: string;
};

type PhotoItem = {
  id: string;
  image_url: string;
  caption: string | null;
  credit: string | null;
  sort_order: number;
};

type Category = {
  id: string;
  name: string;
};

type Author = {
  id: string;
  name: string;
};

type LocalPhoto = PhotoItem & {
  isNew?: boolean;
  file?: File;
};

type Props = {
  article: Article;
  photoStory: PhotoStory;
  items: PhotoItem[];
  categories: Category[];
  authors: Author[];
};

export default function PhotoStoryEditForm({
  article,
  photoStory,
  items,
  categories,
  authors,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState(article.title);
  const [slug, setSlug] = useState(article.slug);
  const [subtitle, setSubtitle] = useState(
    article.subtitle ?? ""
  );
  const [excerpt, setExcerpt] = useState(
    article.excerpt ?? ""
  );

  const [categoryId, setCategoryId] = useState(
    article.category_id ?? ""
  );

  const [authorId, setAuthorId] = useState(
    article.author_id ?? ""
  );

  const [coverImageUrl, setCoverImageUrl] = useState(
    article.cover_image_url ?? ""
  );

  const [seoTitle, setSeoTitle] = useState(
    article.seo_title ?? ""
  );

  const [seoDescription, setSeoDescription] = useState(
    article.seo_description ?? ""
  );

  const [status, setStatus] = useState<Status>(
    article.status
  );

  const [scheduledAt, setScheduledAt] = useState(
    article.scheduled_at
      ? toDatetimeLocal(article.scheduled_at)
      : ""
  );

  const [photos, setPhotos] = useState<LocalPhoto[]>(
    items.map((item) => ({
      ...item,
      caption: item.caption ?? "",
      credit: item.credit ?? "",
      isNew: false,
    }))
  );

  const [uploadingCover, setUploadingCover] =
    useState(false);

  const [uploadingPhotoId, setUploadingPhotoId] =
    useState<string | null>(null);

  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");

  /*
   * ---------------------------------------------------------
   * STORAGE
   * ---------------------------------------------------------
   */

  async function uploadFile(
    file: File,
    folder: string
  ): Promise<string> {
    const extension =
      file.name.split(".").pop()?.toLowerCase() || "jpg";

    const fileName = `${crypto.randomUUID()}.${extension}`;

    const path = `${folder}/${fileName}`;

    const { error } = await supabase.storage
      .from("article-images")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      throw error;
    }

    const {
      data: { publicUrl },
    } = supabase.storage
      .from("article-images")
      .getPublicUrl(path);

    return publicUrl;
  }

  /*
   * ---------------------------------------------------------
   * COVER IMAGE
   * ---------------------------------------------------------
   */

  async function handleCoverUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Cover image must be under 5MB.");
      event.target.value = "";
      return;
    }

    setUploadingCover(true);
    setMessage("");

    try {
      const url = await uploadFile(
        file,
        "covers"
      );

      setCoverImageUrl(url);
    } catch (error) {
      console.error(
        "Cover upload error:",
        error
      );

      alert("Cover image upload failed.");
    } finally {
      setUploadingCover(false);
      event.target.value = "";
    }
  }

  /*
   * ---------------------------------------------------------
   * PHOTO UPLOAD
   * ---------------------------------------------------------
   */

  async function handlePhotoUpload(
    photoId: string,
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Photo must be under 5MB.");
      event.target.value = "";
      return;
    }

    setUploadingPhotoId(photoId);
    setMessage("");

    try {
      const url = await uploadFile(
        file,
        "photo-stories"
      );

      setPhotos((current) =>
        current.map((photo) =>
          photo.id === photoId
            ? {
                ...photo,
                image_url: url,
                file: undefined,
              }
            : photo
        )
      );
    } catch (error) {
      console.error(
        "Photo upload error:",
        error
      );

      alert("Photo upload failed.");
    } finally {
      setUploadingPhotoId(null);
      event.target.value = "";
    }
  }

  /*
   * ---------------------------------------------------------
   * PHOTO MANAGEMENT
   * ---------------------------------------------------------
   */

  function addPhoto() {
    const newPhoto: LocalPhoto = {
      id: crypto.randomUUID(),
      image_url: "",
      caption: "",
      credit: "",
      sort_order: photos.length,
      isNew: true,
    };

    setPhotos((current) => [
      ...current,
      newPhoto,
    ]);
  }

  function removePhoto(id: string) {
    setPhotos((current) =>
      current.filter(
        (photo) => photo.id !== id
      )
    );
  }

  function updateCaption(
    id: string,
    caption: string
  ) {
    setPhotos((current) =>
      current.map((photo) =>
        photo.id === id
          ? {
              ...photo,
              caption,
            }
          : photo
      )
    );
  }

  function updateCredit(
    id: string,
    credit: string
  ) {
    setPhotos((current) =>
      current.map((photo) =>
        photo.id === id
          ? {
              ...photo,
              credit,
            }
          : photo
      )
    );
  }

  function movePhoto(
    index: number,
    direction: "up" | "down"
  ) {
    const targetIndex =
      direction === "up"
        ? index - 1
        : index + 1;

    if (
      targetIndex < 0 ||
      targetIndex >= photos.length
    ) {
      return;
    }

    const next = [...photos];

    const temp = next[index];

    next[index] = next[targetIndex];
    next[targetIndex] = temp;

    setPhotos(next);
  }

  /*
   * ---------------------------------------------------------
   * VALIDATION
   * ---------------------------------------------------------
   */

  function validateForm() {
    if (!title.trim()) {
      return "Please enter a title.";
    }

    if (!slug.trim()) {
      return "Please enter a slug.";
    }

    if (!categoryId) {
      return "Please select a category.";
    }

    if (!authorId) {
      return "Please select an author.";
    }

    if (!coverImageUrl.trim()) {
      return "Cover image is required.";
    }

    if (photos.length === 0) {
      return "Add at least one photo.";
    }

    const incompletePhoto = photos.find(
      (photo) => !photo.image_url
    );

    if (incompletePhoto) {
      return "Every photo item must have an image.";
    }

    if (
      status === "scheduled" &&
      !scheduledAt
    ) {
      return "Please select a scheduled publication date and time.";
    }

    if (
      status === "scheduled" &&
      scheduledAt
    ) {
      const selectedTime =
        new Date(scheduledAt);

      if (
        Number.isNaN(
          selectedTime.getTime()
        )
      ) {
        return "Please select a valid scheduled date and time.";
      }

      if (
        selectedTime.getTime() <=
        Date.now()
      ) {
        return "Scheduled time must be in the future.";
      }
    }

    return null;
  }

  /*
   * ---------------------------------------------------------
   * SAVE
   * ---------------------------------------------------------
   */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const validationError =
      validateForm();

    if (validationError) {
      alert(validationError);
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const now =
        new Date().toISOString();

      let publishedAt =
        article.published_at;

      let scheduledAtUtc:
        | string
        | null = null;

      /*
       * Scheduled
       */

      if (
        status === "scheduled" &&
        scheduledAt
      ) {
        scheduledAtUtc =
          new Date(
            scheduledAt
          ).toISOString();
      }

      /*
       * Published
       */

      if (status === "published") {
        publishedAt =
          article.published_at ||
          now;

        scheduledAtUtc = null;
      }

      /*
       * Draft
       */

      if (status === "draft") {
        publishedAt = null;
        scheduledAtUtc = null;
      }

      /*
       * Archived
       *
       * Keep existing published_at so the
       * original publication date remains
       * available for the story.
       */

      if (status === "archived") {
        scheduledAtUtc = null;
      }

      /*
       * Reading time
       */

      const readingTime =
        Math.max(
          1,
          Math.ceil(
            photos.length / 4
          )
        );

      /*
       * Update article
       */

      const {
        error: articleError,
      } = await supabase
        .from("articles")
        .update({
          title: title.trim(),
          slug: slug.trim(),
          subtitle:
            subtitle.trim() || null,
          excerpt:
            excerpt.trim() || null,
          category_id: categoryId,
          author_id: authorId,
          reading_time: readingTime,
          cover_image_url:
            coverImageUrl.trim(),
          seo_title:
            seoTitle.trim() || null,
          seo_description:
            seoDescription.trim() || null,
          status,
          published_at: publishedAt,
          scheduled_at:
            scheduledAtUtc,
          is_photo_story: true,
          is_visual_story: false,
          updated_at: now,
        })
        .eq("id", article.id);

      if (articleError) {
        throw articleError;
      }

      /*
       * Make sure Photo Story record
       * remains connected to this article.
       */

      const {
        error: storyUpdateError,
      } = await supabase
        .from("photo_stories")
        .update({
          updated_at: now,
        })
        .eq("id", photoStory.id);

      if (storyUpdateError) {
        throw storyUpdateError;
      }

      /*
       * Replace gallery items.
       *
       * This guarantees that:
       * - deleted photos disappear
       * - reordered photos are saved
       * - captions are updated
       * - credits are updated
       */

      const {
        error: deleteError,
      } = await supabase
        .from("photo_story_items")
        .delete()
        .eq(
          "photo_story_id",
          photoStory.id
        );

      if (deleteError) {
        throw deleteError;
      }

      const itemRows = photos.map(
        (photo, index) => ({
          photo_story_id:
            photoStory.id,
          image_url:
            photo.image_url,
          caption:
            photo.caption?.trim() ||
            null,
          credit:
            photo.credit?.trim() ||
            null,
          sort_order: index,
        })
      );

      const {
        error: insertError,
      } = await supabase
        .from("photo_story_items")
        .insert(itemRows);

      if (insertError) {
        throw insertError;
      }

      setMessage(
        "Photo Story saved successfully."
      );

      /*
       * Go back to dedicated Photo Stories
       * directory after successful save.
       */

      router.push(
        "/admin/photo-stories"
      );

      router.refresh();
    } catch (error) {
      console.error(
        "Photo Story save error:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the Photo Story."
      );
    } finally {
      setSaving(false);
    }
  }

  /*
   * ---------------------------------------------------------
   * UI
   * ---------------------------------------------------------
   */

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        {/* HEADER */}

        <div className="border-b border-[#0A0A0A]/10 pb-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <button
                type="button"
                onClick={() =>
                  router.push(
                    "/admin/photo-stories"
                  )
                }
                className="mb-5 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[#777] transition-colors hover:text-[#F22B2B]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Photo Stories
              </button>

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Editorial / Photo Story
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Edit Photo Story
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#666]">
                Manage the story information,
                cover, gallery sequence,
                captions and photo credits
                from one dedicated editorial
                workspace.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="border border-[#F22B2B]/20 bg-[#F22B2B]/5 px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#F22B2B]">
                Photo Story
              </span>

              <span className="border border-[#0A0A0A]/10 bg-white px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-[#666]">
                {photos.length} Photos
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8"
        >
          <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
            {/* MAIN */}

            <div className="space-y-8">
              {/* STORY DETAILS */}

              <section className="border border-[#0A0A0A]/10 bg-white">
                <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                    Story Details
                  </p>

                  <h2 className="mt-1 text-xl font-black">
                    Editorial Information
                  </h2>
                </div>

                <div className="space-y-5 p-6">
                  <Field
                    label="Title"
                    value={title}
                    onChange={setTitle}
                    required
                  />

                  <Field
                    label="Slug"
                    value={slug}
                    onChange={setSlug}
                    required
                  />

                  <Field
                    label="Subtitle"
                    value={subtitle}
                    onChange={setSubtitle}
                  />

                  <div>
                    <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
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
                      className="w-full resize-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none transition-colors focus:border-[#F22B2B]"
                    />
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <SelectField
                      label="Category"
                      value={categoryId}
                      onChange={setCategoryId}
                      options={categories}
                    />

                    <SelectField
                      label="Author"
                      value={authorId}
                      onChange={setAuthorId}
                      options={authors}
                    />
                  </div>
                </div>
              </section>

              {/* COVER */}

              <section className="border border-[#0A0A0A]/10 bg-white">
                <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                    Cover Image
                  </p>

                  <h2 className="mt-1 text-xl font-black">
                    Story Cover
                  </h2>
                </div>

                <div className="p-6">
                  {coverImageUrl ? (
                    <div className="relative overflow-hidden border border-[#0A0A0A]/10 bg-[#111]">
                      <img
                        src={coverImageUrl}
                        alt={title}
                        className="max-h-[460px] w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-56 items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#F7F5F0]">
                      <ImageIcon className="h-10 w-10 text-[#F22B2B]" />
                    </div>
                  )}

                  <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 border border-[#0A0A0A]/15 bg-[#F7F5F0] px-5 py-3 text-[10px] font-black uppercase tracking-[0.12em] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]">
                    {uploadingCover ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Replace Cover Image
                      </>
                    )}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={
                        handleCoverUpload
                      }
                      className="hidden"
                      disabled={
                        uploadingCover
                      }
                    />
                  </label>
                </div>
              </section>

              {/* PHOTO GALLERY */}

              <section className="border border-[#0A0A0A]/10 bg-white">
                <div className="flex flex-col gap-4 border-b border-[#0A0A0A]/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#F22B2B]">
                      Photo Gallery
                    </p>

                    <h2 className="mt-1 text-xl font-black">
                      Story Photos
                    </h2>

                    <p className="mt-1 text-xs text-[#777]">
                      Manage image order,
                      captions and photo
                      credits.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addPhoto}
                    className="inline-flex items-center justify-center gap-2 bg-[#0A0A0A] px-4 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Photo
                  </button>
                </div>

                <div className="space-y-px bg-[#0A0A0A]/10">
                  {photos.length === 0 ? (
                    <div className="bg-white px-6 py-16 text-center">
                      <ImageIcon className="mx-auto h-10 w-10 text-[#F22B2B]" />

                      <h3 className="mt-4 text-lg font-black">
                        No photos added
                      </h3>

                      <p className="mt-2 text-sm text-[#777]">
                        Add photos to build
                        the gallery.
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
                  ) : (
                    photos.map(
                      (photo, index) => (
                        <div
                          key={photo.id}
                          className="bg-white p-5"
                        >
                          <div className="flex flex-col gap-5 lg:flex-row">
                            {/* NUMBER */}

                            <div className="flex shrink-0 items-start gap-3 lg:w-16">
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

                            <div className="w-full lg:w-[260px]">
                              <div className="relative aspect-[4/3] overflow-hidden border border-[#0A0A0A]/10 bg-[#111]">
                                {photo.image_url ? (
                                  <img
                                    src={
                                      photo.image_url
                                    }
                                    alt={
                                      photo.caption ||
                                      `Photo ${
                                        index +
                                        1
                                      }`
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center">
                                    <ImageIcon className="h-8 w-8 text-white/30" />
                                  </div>
                                )}

                                {uploadingPhotoId ===
                                  photo.id && (
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                                    <Loader2 className="h-7 w-7 animate-spin text-white" />
                                  </div>
                                )}
                              </div>

                              <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-[#0A0A0A]/15 px-4 py-3 text-[9px] font-black uppercase tracking-[0.1em] hover:border-[#F22B2B] hover:text-[#F22B2B]">
                                <Upload className="h-3.5 w-3.5" />

                                {photo.image_url
                                  ? "Replace Photo"
                                  : "Upload Photo"}

                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={(
                                    event
                                  ) =>
                                    handlePhotoUpload(
                                      photo.id,
                                      event
                                    )
                                  }
                                  className="hidden"
                                  disabled={
                                    uploadingPhotoId ===
                                    photo.id
                                  }
                                />
                              </label>
                            </div>

                            {/* DETAILS */}

                            <div className="min-w-0 flex-1">
                              {/* CAPTION */}

                              <div>
                                <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
                                  Caption
                                </label>

                                <textarea
                                  value={
                                    photo.caption ??
                                    ""
                                  }
                                  onChange={(
                                    event
                                  ) =>
                                    updateCaption(
                                      photo.id,
                                      event
                                        .target
                                        .value
                                    )
                                  }
                                  rows={4}
                                  placeholder="Write a clear caption or context for this image..."
                                  className="w-full resize-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none transition-colors focus:border-[#F22B2B]"
                                />
                              </div>

                              {/* PHOTO CREDIT */}

                              <div className="mt-4">
                                <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
                                  Photo Credit
                                </label>

                                <input
                                  value={
                                    photo.credit ??
                                    ""
                                  }
                                  onChange={(
                                    event
                                  ) =>
                                    updateCredit(
                                      photo.id,
                                      event
                                        .target
                                        .value
                                    )
                                  }
                                  placeholder="Photo: Photographer / Agency / Wikimedia Commons"
                                  className="h-11 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm outline-none transition-colors focus:border-[#F22B2B]"
                                />
                              </div>

                              {/* ACTIONS */}

                              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="text-[9px] font-black uppercase tracking-[0.1em] text-[#999]">
                                  Gallery position{" "}
                                  {index + 1}
                                </div>

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      movePhoto(
                                        index,
                                        "up"
                                      )
                                    }
                                    disabled={
                                      index ===
                                      0
                                    }
                                    className="border border-[#0A0A0A]/15 p-2 transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-30"
                                    aria-label="Move photo up"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      movePhoto(
                                        index,
                                        "down"
                                      )
                                    }
                                    disabled={
                                      index ===
                                      photos.length -
                                        1
                                    }
                                    className="border border-[#0A0A0A]/15 p-2 transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-30"
                                    aria-label="Move photo down"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      removePhoto(
                                        photo.id
                                      )
                                    }
                                    className="ml-2 border border-red-200 p-2 text-red-600 transition-colors hover:bg-red-600 hover:text-white"
                                    aria-label="Delete photo"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    )
                  )}
                </div>
              </section>
            </div>

            {/* SIDEBAR */}

            <aside className="space-y-6">
              {/* PUBLICATION */}

              <section className="border border-[#0A0A0A]/10 bg-white">
                <div className="border-b border-[#0A0A0A]/10 px-5 py-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
                    Publication
                  </p>

                  <h2 className="mt-1 text-lg font-black">
                    Status
                  </h2>
                </div>

                <div className="space-y-5 p-5">
                  <div>
                    <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
                      Publishing Status
                    </label>

                    <select
                      value={status}
                      onChange={(event) =>
                        setStatus(
                          event.target
                            .value as Status
                        )
                      }
                      className="h-11 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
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

                  {status ===
                    "scheduled" && (
                    <div>
                      <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
                        Schedule Date & Time
                      </label>

                      <input
                        type="datetime-local"
                        value={scheduledAt}
                        onChange={(event) =>
                          setScheduledAt(
                            event.target
                              .value
                          )
                        }
                        className="h-11 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
                      />

                      <p className="mt-2 text-[10px] leading-5 text-[#888]">
                        Time is interpreted in
                        your local browser timezone
                        and stored in UTC.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* SEO */}

              <section className="border border-[#0A0A0A]/10 bg-white">
                <div className="border-b border-[#0A0A0A]/10 px-5 py-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
                    Search
                  </p>

                  <h2 className="mt-1 text-lg font-black">
                    SEO
                  </h2>
                </div>

                <div className="space-y-5 p-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
                        SEO Title
                      </label>

                      <span className="text-[9px] text-[#999]">
                        {seoTitle.length}/70
                      </span>
                    </div>

                    <input
                      value={seoTitle}
                      maxLength={70}
                      onChange={(event) =>
                        setSeoTitle(
                          event.target
                            .value
                        )
                      }
                      className="h-11 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
                        SEO Description
                      </label>

                      <span className="text-[9px] text-[#999]">
                        {
                          seoDescription.length
                        }
                        /160
                      </span>
                    </div>

                    <textarea
                      value={seoDescription}
                      maxLength={160}
                      rows={5}
                      onChange={(event) =>
                        setSeoDescription(
                          event.target
                            .value
                        )
                      }
                      className="w-full resize-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                    />
                  </div>
                </div>
              </section>

              {/* SAVE */}

              <section className="border border-[#0A0A0A] bg-[#0A0A0A] p-5 text-white">
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white/40">
                  Editorial Action
                </p>

                <h3 className="mt-2 text-xl font-black">
                  Save Photo Story
                </h3>

                <p className="mt-2 text-xs leading-5 text-white/50">
                  Your gallery order,
                  captions, credits,
                  metadata and publication
                  status will be updated
                  together.
                </p>

                {message && (
                  <div className="mt-4 border border-white/10 bg-white/5 px-3 py-3 text-xs text-white/80">
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="mt-5 flex w-full items-center justify-center gap-2 bg-[#F22B2B] px-5 py-3.5 text-[10px] font-black uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Photo Story
                    </>
                  )}
                </button>
              </section>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function Field({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
        {label}

        {required && (
          <span className="ml-1 text-[#F22B2B]">
            *
          </span>
        )}
      </label>

      <input
        value={value}
        required={required}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm outline-none transition-colors focus:border-[#F22B2B]"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: {
    id: string;
    name: string;
  }[];
}) {
  return (
    <div>
      <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.15em] text-[#777]">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-3 text-sm outline-none focus:border-[#F22B2B]"
      >
        <option value="">
          Select {label}
        </option>

        {options.map((option) => (
          <option
            key={option.id}
            value={option.id}
          >
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function toDatetimeLocal(
  isoDate: string
) {
  const date = new Date(isoDate);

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