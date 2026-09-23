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
    ArrowUp,
    Check,
    ImagePlus,
    Loader2,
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

type PhotoItem = {
    id: string;
    file: File | null;
    previewUrl: string;
    imageUrl: string;
    caption: string;
    credit: string;
};

type PhotoStoryFormProps = {
    categories: Category[];
    authors: Author[];
};

type Status = "draft" | "scheduled" | "published";

function createPhotoItem(): PhotoItem {
    return {
        id: crypto.randomUUID(),
        file: null,
        previewUrl: "",
        imageUrl: "",
        caption: "",
        credit: "",
    };
}

export default function PhotoStoryForm({
    categories,
    authors,
}: PhotoStoryFormProps) {
    const router = useRouter();

    const supabase = useMemo(
        () => createClient(),
        []
    );

    const coverInputRef =
        useRef<HTMLInputElement | null>(null);

    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [slugEdited, setSlugEdited] = useState(false);

    const [subtitle, setSubtitle] = useState("");
    const [excerpt, setExcerpt] = useState("");

    const [categoryId, setCategoryId] = useState("");
    const [authorId, setAuthorId] = useState("");

    const [coverFile, setCoverFile] =
        useState<File | null>(null);

    const [coverPreview, setCoverPreview] =
        useState("");

    const [coverImageUrl, setCoverImageUrl] =
        useState("");

    const [photos, setPhotos] =
        useState<PhotoItem[]>([
            createPhotoItem(),
        ]);

    const [seoTitle, setSeoTitle] = useState("");
    const [seoDescription, setSeoDescription] =
        useState("");

    const [status, setStatus] =
        useState<Status>("draft");

    const [scheduledAt, setScheduledAt] =
        useState("");

    const [saving, setSaving] =
        useState(false);

    const [uploading, setUploading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    /*
     * ---------------------------------------------------------
     * SLUG
     * ---------------------------------------------------------
     */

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

    /*
     * ---------------------------------------------------------
     * COVER IMAGE
     * ---------------------------------------------------------
     */

    function handleCoverChange(
        event: ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError(
                "Please select a valid image file."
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
        setCoverFile(file);

        if (coverPreview) {
            URL.revokeObjectURL(coverPreview);
        }

        const preview =
            URL.createObjectURL(file);

        setCoverPreview(preview);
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

    /*
     * ---------------------------------------------------------
     * PHOTO UPLOAD
     * ---------------------------------------------------------
     */

    function handlePhotoFiles(
        event: ChangeEvent<HTMLInputElement>
    ) {
        const files = Array.from(
            event.target.files ?? []
        );

        if (!files.length) return;

        const invalidFile =
            files.find(
                (file) =>
                    !file.type.startsWith("image/") ||
                    file.size > 5 * 1024 * 1024
            );

        if (invalidFile) {
            setError(
                "Please select valid image files. Each image must be smaller than 5MB."
            );
            event.target.value = "";
            return;
        }

        setError("");

        const newPhotos: PhotoItem[] =
            files.map((file) => ({
                id: crypto.randomUUID(),
                file,
                previewUrl:
                    URL.createObjectURL(file),
                imageUrl: "",
                caption: "",
                credit: "",
            }));

        setPhotos((current) => {
            const emptyFirst =
                current.length === 1 &&
                !current[0].file &&
                !current[0].imageUrl;

            if (emptyFirst) {
                return newPhotos;
            }

            return [
                ...current,
                ...newPhotos,
            ];
        });

        event.target.value = "";
    }

    function removePhoto(id: string) {
        setPhotos((current) => {
            const photo = current.find(
                (item) => item.id === id
            );

            if (photo?.previewUrl) {
                URL.revokeObjectURL(
                    photo.previewUrl
                );
            }

            const next = current.filter(
                (item) => item.id !== id
            );

            return next.length
                ? next
                : [createPhotoItem()];
        });
    }

    function updatePhoto(
        id: string,
        field: "caption" | "credit",
        value: string
    ) {
        setPhotos((current) =>
            current.map((photo) =>
                photo.id === id
                    ? {
                        ...photo,
                        [field]: value,
                    }
                    : photo
            )
        );
    }

    function movePhoto(
        id: string,
        direction: "up" | "down"
    ) {
        setPhotos((current) => {
            const index =
                current.findIndex(
                    (photo) =>
                        photo.id === id
                );

            if (index === -1) {
                return current;
            }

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

            [
                next[index],
                next[newIndex],
            ] = [
                    next[newIndex],
                    next[index],
                ];

            return next;
        });
    }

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

    /*
     * ---------------------------------------------------------
     * VALIDATION
     * ---------------------------------------------------------
     */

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

        if (
            !coverFile &&
            !coverImageUrl
        ) {
            return "Cover image is required.";
        }

        const usablePhotos =
            photos.filter(
                (photo) =>
                    photo.file ||
                    photo.imageUrl
            );

        if (!usablePhotos.length) {
            return (
                "Add at least one photo to the Photo Story."
            );
        }

        if (
            status === "scheduled" &&
            !scheduledAt
        ) {
            return (
                "Please select a scheduled date and time."
            );
        }

        if (status === "scheduled") {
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

    /*
     * ---------------------------------------------------------
     * SAVE
     * ---------------------------------------------------------
     */

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");
        setSuccess("");

        const validationError =
            validateForm();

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

            /*
             * Upload cover
             */

            let finalCoverUrl =
                coverImageUrl;

            if (coverFile) {
                setUploading(true);

                finalCoverUrl =
                    await uploadFile(
                        coverFile,
                        "covers"
                    );

                setUploading(false);
            }

            /*
             * Upload gallery photos
             */

            const finalPhotos: Array<{
                imageUrl: string;
                caption: string;
                credit: string;
                sortOrder: number;
            }> = [];

            const usablePhotos =
                photos.filter(
                    (photo) =>
                        photo.file ||
                        photo.imageUrl
                );

            for (
                let index = 0;
                index < usablePhotos.length;
                index++
            ) {
                const photo =
                    usablePhotos[index];

                setUploading(true);

                let imageUrl =
                    photo.imageUrl;

                if (photo.file) {
                    imageUrl =
                        await uploadFile(
                            photo.file,
                            "photo-stories"
                        );
                }

                finalPhotos.push({
                    imageUrl,
                    caption:
                        photo.caption.trim(),
                    credit:
                        photo.credit.trim(),
                    sortOrder: index,
                });
            }

            setUploading(false);

            /*
             * Convert local datetime to UTC
             */

            let finalScheduledAt:
                string | null = null;

            if (
                status === "scheduled" &&
                scheduledAt
            ) {
                finalScheduledAt =
                    new Date(
                        scheduledAt
                    ).toISOString();
            }

            const now =
                new Date().toISOString();

            /*
             * Create base article
             */

            const {
                data: article,
                error: articleError,
            } = await supabase
                .from("articles")
                .insert({
                    title: title.trim(),

                    slug: slug.trim(),

                    subtitle:
                        subtitle.trim() ||
                        null,

                    excerpt:
                        excerpt.trim() ||
                        null,

                    content: "",

                    category_id:
                        categoryId,

                    author_id:
                        authorId,

                    reading_time:
                        Math.max(
                            1,
                            Math.ceil(
                                finalPhotos.length *
                                0.5
                            )
                        ),

                    is_featured: false,

                    is_trending: false,

                    is_daily: false,

                    is_photo_story: true,

                    is_visual_story: false,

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

            if (
                articleError ||
                !article
            ) {
                throw new Error(
                    articleError?.message ||
                    "Failed to create article."
                );
            }

            /*
             * Create Photo Story record
             */

            const {
                data: photoStory,
                error: storyError,
            } = await supabase
                .from("photo_stories")
                .insert({
                    article_id:
                        article.id,
                })
                .select("id")
                .single();

            if (
                storyError ||
                !photoStory
            ) {
                throw new Error(
                    storyError?.message ||
                    "Failed to create Photo Story."
                );
            }

            /*
             * Create Photo Story items
             *
             * IMPORTANT:
             * credit is stored separately
             * for every photo.
             */

            const galleryRows =
                finalPhotos.map(
                    (photo) => ({
                        photo_story_id:
                            photoStory.id,

                        image_url:
                            photo.imageUrl,

                        caption:
                            photo.caption ||
                            null,

                        credit:
                            photo.credit ||
                            null,

                        sort_order:
                            photo.sortOrder,
                    })
                );

            const {
                error: galleryError,
            } = await supabase
                .from(
                    "photo_story_items"
                )
                .insert(
                    galleryRows
                );

            if (galleryError) {
                throw new Error(
                    galleryError.message
                );
            }

            setSuccess(
                "Photo Story saved successfully."
            );

            /*
             * IMPORTANT:
             * Go to dedicated Photo Story editor,
             * not standard article editor.
             */

            router.push(
                `/admin/photo-stories/${article.id}/edit`
            );

            router.refresh();
        } catch (submitError) {
            console.error(
                "Photo Story save error:",
                submitError
            );

            setError(
                submitError instanceof Error
                    ? submitError.message
                    : "Something went wrong while saving the Photo Story."
            );
        } finally {
            setUploading(false);
            setSaving(false);
        }
    }

    /*
     * ---------------------------------------------------------
     * UI
     * ---------------------------------------------------------
     */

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
                        onClick={() =>
                            setError("")
                        }
                        className="shrink-0"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* SUCCESS */}

            {success && (
                <div className="flex items-center gap-3 border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
                    <Check className="h-4 w-4" />

                    <p>{success}</p>
                </div>
            )}

            {/* BASIC INFORMATION */}

            <section className="border border-[#0A0A0A]/10 bg-white">
                <div className="border-b border-[#0A0A0A]/10 px-6 py-5">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                        Photo Story
                    </p>

                    <h2 className="mt-1 text-xl font-black tracking-tight">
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
                            placeholder="Enter Photo Story title"
                            className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-4 text-lg font-semibold outline-none transition-colors focus:border-[#F22B2B]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
                            Slug
                        </label>

                        <input
                            value={slug}
                            onChange={(event) => {
                                setSlugEdited(
                                    true
                                );

                                setSlug(
                                    makeSlug(
                                        event
                                            .target
                                            .value
                                    )
                                );
                            }}
                            placeholder="story-slug"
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
                                    event.target
                                        .value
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
                                    event.target
                                        .value
                                )
                            }
                            rows={4}
                            placeholder="Short description of the Photo Story"
                            className="w-full resize-y border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                        />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
                                Category
                            </label>

                            <select
                                value={
                                    categoryId
                                }
                                onChange={(event) =>
                                    setCategoryId(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
                            >
                                <option value="">
                                    Select category
                                </option>

                                {categories.map(
                                    (
                                        category
                                    ) => (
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

                        <div>
                            <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em]">
                                Author
                            </label>

                            <select
                                value={
                                    authorId
                                }
                                onChange={(event) =>
                                    setAuthorId(
                                        event
                                            .target
                                            .value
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
                </div>

                <div className="p-6">
                    {coverPreview ? (
                        <div className="relative overflow-hidden border border-[#0A0A0A]/10">
                            <img
                                src={
                                    coverPreview
                                }
                                alt=""
                                className="aspect-[16/9] w-full object-cover"
                            />

                            <button
                                type="button"
                                onClick={
                                    removeCover
                                }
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
                            className="flex min-h-[240px] w-full flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#F7F5F0] transition-colors hover:border-[#F22B2B] hover:bg-white"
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
                        ref={
                            coverInputRef
                        }
                        type="file"
                        accept="image/*"
                        onChange={
                            handleCoverChange
                        }
                        className="hidden"
                    />
                </div>
            </section>

            {/* PHOTO GALLERY */}

            <section className="border border-[#0A0A0A]/10 bg-white">
                <div className="flex flex-col gap-4 border-b border-[#0A0A0A]/10 px-6 py-5 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                            Gallery
                        </p>

                        <h2 className="mt-1 text-xl font-black">
                            Photo Story Gallery
                        </h2>

                        <p className="mt-1 text-xs text-[#777]">
                            Upload the photos in story order. Add a caption and photo credit for every image.
                        </p>
                    </div>

                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F22B2B]">
                        <Upload className="h-4 w-4" />

                        Add Photos

                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={
                                handlePhotoFiles
                            }
                            className="hidden"
                        />
                    </label>
                </div>

                <div className="space-y-6 p-6">
                    {photos.map(
                        (
                            photo,
                            index
                        ) => (
                            <div
                                key={
                                    photo.id
                                }
                                className="border border-[#0A0A0A]/10 bg-[#F7F5F0]"
                            >
                                <div className="flex items-center justify-between border-b border-[#0A0A0A]/10 px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-8 w-8 items-center justify-center bg-[#0A0A0A] text-xs font-black text-white">
                                            {String(
                                                index +
                                                1
                                            ).padStart(
                                                2,
                                                "0"
                                            )}
                                        </span>

                                        <span className="text-xs font-black uppercase tracking-[0.12em]">
                                            Photo{" "}
                                            {String(
                                                index +
                                                1
                                            ).padStart(
                                                2,
                                                "0"
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                movePhoto(
                                                    photo.id,
                                                    "up"
                                                )
                                            }
                                            disabled={
                                                index ===
                                                0
                                            }
                                            className="border border-[#0A0A0A]/10 bg-white p-2 disabled:opacity-30"
                                            aria-label="Move photo up"
                                        >
                                            <ArrowUp className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                movePhoto(
                                                    photo.id,
                                                    "down"
                                                )
                                            }
                                            disabled={
                                                index ===
                                                photos.length -
                                                1
                                            }
                                            className="border border-[#0A0A0A]/10 bg-white p-2 disabled:opacity-30"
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
                                            className="border border-[#0A0A0A]/10 bg-white p-2 text-[#777] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                            aria-label="Delete photo"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid gap-6 p-4 lg:grid-cols-[360px_1fr]">
                                    <div>
                                        {photo.previewUrl ? (
                                            <div className="overflow-hidden border border-[#0A0A0A]/10 bg-black">
                                                <img
                                                    src={
                                                        photo.previewUrl
                                                    }
                                                    alt=""
                                                    className="aspect-[4/3] w-full object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex aspect-[4/3] items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-white">
                                                <div className="text-center">
                                                    <ImagePlus className="mx-auto mb-3 h-7 w-7 text-[#F22B2B]" />

                                                    <p className="text-xs font-bold">
                                                        Add a photo
                                                    </p>

                                                    <p className="mt-1 text-[11px] text-[#888]">
                                                        Use the Add Photos button above
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-5">
                                        {/* CAPTION */}

                                        <div>
                                            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.15em]">
                                                Caption
                                            </label>

                                            <textarea
                                                value={
                                                    photo.caption
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    updatePhoto(
                                                        photo.id,
                                                        "caption",
                                                        event
                                                            .target
                                                            .value
                                                    )
                                                }
                                                rows={5}
                                                placeholder="Write a clear caption explaining what the photo shows..."
                                                className="w-full resize-y border border-[#0A0A0A]/15 bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                                            />
                                        </div>

                                        {/* PHOTO CREDIT */}

                                        <div>
                                            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.15em]">
                                                Photo Credit
                                            </label>

                                            <input
                                                value={
                                                    photo.credit
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    updatePhoto(
                                                        photo.id,
                                                        "credit",
                                                        event
                                                            .target
                                                            .value
                                                    )
                                                }
                                                placeholder="Photographer / Agency / Source"
                                                className="w-full border border-[#0A0A0A]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
                                            />

                                            <p className="mt-2 text-[11px] leading-5 text-[#888]">
                                                Add the photographer, agency or source of this image.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    )}

                    {/* ADD MORE PHOTOS */}

                    <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center border border-dashed border-[#0A0A0A]/20 bg-[#F7F5F0] transition-colors hover:border-[#F22B2B] hover:bg-white">
                        <ImagePlus className="mb-2 h-6 w-6 text-[#F22B2B]" />

                        <span className="text-xs font-black uppercase tracking-[0.12em]">
                            Add More Photos
                        </span>

                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={
                                handlePhotoFiles
                            }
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
                                {
                                    seoTitle.length
                                }
                                /70
                            </span>
                        </label>

                        <input
                            value={
                                seoTitle
                            }
                            maxLength={
                                70
                            }
                            onChange={(
                                event
                            ) =>
                                setSeoTitle(
                                    event
                                        .target
                                        .value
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
                                {
                                    seoDescription.length
                                }
                                /160
                            </span>
                        </label>

                        <textarea
                            value={
                                seoDescription
                            }
                            maxLength={
                                160
                            }
                            onChange={(
                                event
                            ) =>
                                setSeoDescription(
                                    event
                                        .target
                                        .value
                                )
                            }
                            rows={4}
                            placeholder="SEO description"
                            className="w-full resize-y border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm leading-6 outline-none focus:border-[#F22B2B]"
                        />
                    </div>
                </div>
            </section>

            {/* PUBLICATION */}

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
                                [
                                    "draft",
                                    "Draft",
                                ],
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
                            ([
                                value,
                                label,
                            ]) => (
                                <button
                                    key={
                                        value
                                    }
                                    type="button"
                                    onClick={() =>
                                        setStatus(
                                            value
                                        )
                                    }
                                    className={`border px-4 py-4 text-left transition-colors ${status === value
                                        ? "border-[#F22B2B] bg-[#F22B2B] text-white"
                                        : "border-[#0A0A0A]/10 bg-[#F7F5F0] hover:border-[#0A0A0A]"
                                        }`}
                                >
                                    <span className="block text-xs font-black uppercase tracking-[0.12em]">
                                        {
                                            label
                                        }
                                    </span>

                                    <span
                                        className={`mt-1 block text-[11px] ${status === value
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

                    {status ===
                        "scheduled" && (
                            <div>
                                <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.15em]">
                                    Schedule Date & Time
                                </label>

                                <input
                                    type="datetime-local"
                                    value={
                                        scheduledAt
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setScheduledAt(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    className="border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-3 text-sm outline-none focus:border-[#F22B2B]"
                                />

                                <p className="mt-2 text-xs text-[#888]">
                                    Time is based on your local browser time and will be stored in UTC.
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
                        router.back()
                    }
                    disabled={saving}
                    className="border border-[#0A0A0A]/15 bg-white px-6 py-3 text-sm font-bold transition-colors hover:border-[#0A0A0A] disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 bg-[#0A0A0A] px-7 py-3 text-sm font-black text-white transition-colors hover:bg-[#F22B2B] disabled:cursor-not-allowed disabled:opacity-60"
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

                            {status ===
                                "published"
                                ? "Publish Photo Story"
                                : status ===
                                    "scheduled"
                                    ? "Schedule Photo Story"
                                    : "Save Photo Story"}
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}