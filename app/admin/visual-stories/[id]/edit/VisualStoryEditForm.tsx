"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
    ArrowDown,
    ArrowUp,
    ImagePlus,
    Loader2,
    Trash2,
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
    status: "draft" | "scheduled" | "published" | "archived";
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

export default function VisualStoryEditForm({
    article,
    visualStory,
    items,
    categories,
    authors,
}: VisualStoryEditFormProps) {
    const supabase = createClient();
    const router = useRouter();

    /* --------------------------------
       ARTICLE
    --------------------------------- */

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

    const [categoryId, setCategoryId] = useState(
        article.category_id || ""
    );

    const [authorId, setAuthorId] = useState(
        article.author_id || ""
    );

    /* --------------------------------
       COVER
    --------------------------------- */

    const [coverImage, setCoverImage] =
        useState<File | null>(null);

    const [coverPreview, setCoverPreview] =
        useState(article.cover_image_url || "");

    const [uploadingCover, setUploadingCover] =
        useState(false);

    /* --------------------------------
       SLIDES
    --------------------------------- */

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

    /* --------------------------------
       SEO
    --------------------------------- */

    const [seoTitle, setSeoTitle] = useState(
        article.seo_title || ""
    );

    const [seoDescription, setSeoDescription] =
        useState(article.seo_description || "");

    /* --------------------------------
       PUBLISHING
    --------------------------------- */

    const [status, setStatus] = useState<
        "draft" | "scheduled" | "published"
    >(
        article.status === "scheduled"
            ? "scheduled"
            : article.status === "published"
                ? "published"
                : "draft"
    );

    const [scheduledAt, setScheduledAt] =
        useState(() => {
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
                date.getTime() - offset * 60 * 1000
            );

            return localDate
                .toISOString()
                .slice(0, 16);
        });

    /* --------------------------------
       STATE
    --------------------------------- */

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    /* --------------------------------
       AUTO SLUG
    --------------------------------- */

    const [slugManuallyEdited, setSlugManuallyEdited] =
        useState(true);

    useEffect(() => {
        if (
            !slugManuallyEdited &&
            title.trim()
        ) {
            const generatedSlug = title
                .toLowerCase()
                .trim()
                .replace(/[^\w\s-]/g, "")
                .replace(/\s+/g, "-")
                .replace(/-+/g, "-");

            setSlug(generatedSlug);
        }
    }, [title, slugManuallyEdited]);

    /* --------------------------------
       STATS
    --------------------------------- */

    const slideCount = slides.length;

    const hasImages = useMemo(() => {
        return slides.some(
            (slide) =>
                slide.imageFile ||
                slide.imageUrl
        );
    }, [slides]);

    /* --------------------------------
       COVER CHANGE
    --------------------------------- */

    function handleCoverChange(
        file: File | null
    ) {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage(
                "Please select a valid cover image."
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage(
                "Cover image must be smaller than 5MB."
            );
            return;
        }

        setCoverImage(file);

        const previewUrl =
            URL.createObjectURL(file);

        setCoverPreview(previewUrl);

        setMessage("");
    }

    /* --------------------------------
       SLIDE IMAGE CHANGE
    --------------------------------- */

    function handleSlideImageChange(
        index: number,
        file: File | null
    ) {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage(
                "Please select a valid slide image."
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage(
                "Each slide image must be smaller than 5MB."
            );
            return;
        }

        const previewUrl =
            URL.createObjectURL(file);

        setSlides((current) =>
            current.map((slide, slideIndex) =>
                slideIndex === index
                    ? {
                        ...slide,
                        imageFile: file,
                        previewUrl,
                        imageUrl: "",
                    }
                    : slide
            )
        );

        setMessage("");
    }

    /* --------------------------------
       ADD SLIDE
    --------------------------------- */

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

    /* --------------------------------
       REMOVE SLIDE
    --------------------------------- */

    function removeSlide(index: number) {
        setSlides((current) =>
            current.filter(
                (_, slideIndex) =>
                    slideIndex !== index
            )
        );
    }

    /* --------------------------------
       MOVE SLIDE
    --------------------------------- */

    function moveSlide(
        index: number,
        direction: "up" | "down"
    ) {
        setSlides((current) => {
            const next = [...current];

            const targetIndex =
                direction === "up"
                    ? index - 1
                    : index + 1;

            if (
                targetIndex < 0 ||
                targetIndex >= next.length
            ) {
                return current;
            }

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

    /* --------------------------------
       UPLOAD FILE
    --------------------------------- */

    async function uploadFile(
        file: File,
        folder: string
    ) {
        const extension =
            file.name.split(".").pop() || "jpg";

        const fileName =
            `${crypto.randomUUID()}.${extension}`;

        const filePath =
            `${folder}/${fileName}`;

        const { error } =
            await supabase.storage
                .from("article-images")
                .upload(
                    filePath,
                    file,
                    {
                        cacheControl: "3600",
                        upsert: false,
                    }
                );

        if (error) {
            console.error(
                "Visual story upload error:",
                error
            );

            throw new Error(
                `Image upload failed: ${error.message}`
            );
        }

        const { data } =
            supabase.storage
                .from("article-images")
                .getPublicUrl(filePath);

        return data.publicUrl;
    }

    /* --------------------------------
       SAVE
    --------------------------------- */

    async function handleSave(
        saveStatus:
            | "draft"
            | "scheduled"
            | "published"
    ) {
        if (!title.trim()) {
            setMessage(
                "Visual story title is required."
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

        if (slides.length === 0) {
            setMessage(
                "Please add at least one slide."
            );
            return;
        }

        const invalidSlide = slides.find(
            (slide) =>
                !slide.imageFile &&
                !slide.imageUrl
        );

        if (invalidSlide) {
            setMessage(
                "Every slide must have an image."
            );
            return;
        }

        if (
            saveStatus === "scheduled" &&
            !scheduledAt
        ) {
            setMessage(
                "Please select a publish date and time."
            );
            return;
        }

        let scheduledDate: Date | null =
            null;

        if (
            saveStatus === "scheduled" &&
            scheduledAt
        ) {
            scheduledDate =
                new Date(scheduledAt);

            if (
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
                scheduledDate.getTime() <=
                Date.now()
            ) {
                setMessage(
                    "Scheduled time must be in the future."
                );
                return;
            }
        }

        setSaving(true);
        setMessage("");

        try {
            /* ------------------------------
               COVER
            ------------------------------- */

            let finalCoverUrl =
                article.cover_image_url;

            if (coverImage) {
                setUploadingCover(true);

                finalCoverUrl =
                    await uploadFile(
                        coverImage,
                        "covers"
                    );

                setUploadingCover(false);
            }

            /* ------------------------------
               SLIDE IMAGES
            ------------------------------- */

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

            /* ------------------------------
               ARTICLE UPDATE
            ------------------------------- */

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
                    slides.length
                ),

                status: saveStatus,

                published_at:
                    saveStatus === "published"
                        ? article.published_at ||
                        new Date().toISOString()
                        : article.published_at,

                scheduled_at:
                    saveStatus === "scheduled" &&
                        scheduledDate
                        ? scheduledDate.toISOString()
                        : null,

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

                is_photo_story: false,
                is_visual_story: true,
            };

            const {
                error: articleError,
            } = await supabase
                .from("articles")
                .update(articlePayload)
                .eq("id", article.id)
                .eq("is_visual_story", true);

            if (articleError) {
                console.error(
                    "Visual story article update error:",
                    articleError
                );

                throw new Error(
                    articleError.message
                );
            }

            /* ------------------------------
               VISUAL STORY
            ------------------------------- */

            const {
                error: storyError,
            } = await supabase
                .from("visual_stories")
                .update({
                    updated_at:
                        new Date().toISOString(),
                })
                .eq("id", visualStory.id);

            if (storyError) {
                console.error(
                    "Visual story update error:",
                    storyError
                );

                throw new Error(
                    storyError.message
                );
            }

            /* ------------------------------
               DELETE OLD SLIDES
            ------------------------------- */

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
                console.error(
                    "Visual story slide delete error:",
                    deleteError
                );

                throw new Error(
                    deleteError.message
                );
            }

            /* ------------------------------
               INSERT NEW SLIDES
            ------------------------------- */

            const rows =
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
                .insert(rows);

            if (insertError) {
                console.error(
                    "Visual story slide insert error:",
                    insertError
                );

                throw new Error(
                    insertError.message
                );
            }

            /* ------------------------------
               SUCCESS
            ------------------------------- */

            if (saveStatus === "published") {
                setMessage(
                    "Visual story updated and published successfully."
                );
            } else if (
                saveStatus === "scheduled"
            ) {
                setMessage(
                    "Visual story updated and scheduled successfully."
                );
            } else {
                setMessage(
                    "Visual story draft saved successfully."
                );
            }

            setStatus(saveStatus);
            
            router.push(`/admin/visual-stories/${article.id}/edit`);

            router.refresh();
        } catch (error) {
            console.error(
                "Visual story save error:",
                error
            );

            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong while saving the visual story."
            );
        } finally {
            setUploadingCover(false);
            setSaving(false);
        }
    }

    return (
        <div className="space-y-8">

            {/* =========================================
          HEADER
      ========================================== */}

            <section className="border border-black/10 bg-white p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">

                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
                            Editorial / Visual Stories
                        </p>

                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                            Edit Visual Story
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm text-black/50">
                            Build a visual-first story using
                            slides, images and concise editorial
                            context.
                        </p>
                    </div>

                    <div className="border border-black/10 px-4 py-3">
                        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/40">
                            Slides
                        </p>

                        <p className="mt-1 text-2xl font-semibold">
                            {slideCount}
                        </p>
                    </div>

                </div>
            </section>

            {/* =========================================
          STORY INFORMATION
      ========================================== */}

            <section className="border border-black/10 bg-white p-6">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold">
                        Story Information
                    </h2>

                    <p className="mt-1 text-sm text-black/50">
                        Edit the core information of this
                        visual story.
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
                            onChange={(event) =>
                                setTitle(
                                    event.target.value
                                )
                            }
                            placeholder="Enter visual story title"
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
                            onChange={(event) => {
                                setSlug(
                                    event.target.value
                                );
                                setSlugManuallyEdited(true);
                            }}
                            placeholder="visual-story-url-slug"
                            className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 font-mono text-sm outline-none transition focus:border-[#F22B2B]"
                        />

                        <p className="mt-2 text-xs text-black/40">
                            /story/{slug || "visual-story-slug"}
                        </p>
                    </div>

                    {/* SUBTITLE */}

                    <div>
                        <label className="mb-2 block text-sm font-medium">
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
                            onChange={(event) =>
                                setExcerpt(
                                    event.target.value
                                )
                            }
                            placeholder="Short summary of the visual story"
                            rows={4}
                            className="w-full resize-none border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none transition focus:border-[#F22B2B]"
                        />
                    </div>

                </div>
            </section>

            {/* =========================================
          STORY SETTINGS
      ========================================== */}

            <section className="border border-black/10 bg-white p-6">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold">
                        Story Settings
                    </h2>

                    <p className="mt-1 text-sm text-black/50">
                        Control the category, author and
                        reading information.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">

                    {/* CATEGORY */}

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Category
                        </label>

                        <select
                            value={categoryId}
                            onChange={(event) =>
                                setCategoryId(
                                    event.target.value
                                )
                            }
                            className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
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

                    {/* AUTHOR */}

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Author
                        </label>

                        <select
                            value={authorId}
                            onChange={(event) =>
                                setAuthorId(
                                    event.target.value
                                )
                            }
                            className="w-full border border-black/10 bg-[#F7F5F0] px-4 py-3 outline-none focus:border-[#F22B2B]"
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

                    <label className="flex min-h-[220px] cursor-pointer items-center justify-center border-2 border-dashed border-black/10 bg-[#F7F5F0] p-10 text-center transition hover:border-[#F22B2B]">

                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(event) =>
                                handleCoverChange(
                                    event.target.files?.[0] ||
                                    null
                                )
                            }
                        />

                        <div>
                            <ImagePlus
                                className="mx-auto mb-3 h-8 w-8 text-black/30"
                            />

                            <p className="font-medium">
                                Replace cover image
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
                                alt="Visual story cover preview"
                                className="aspect-[16/9] w-full object-cover"
                            />
                        </div>
                    )}

                </div>
            </section>

            {/* =========================================
          VISUAL STORY SLIDES
      ========================================== */}

            <section className="border border-black/10 bg-white p-6">

                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
                            Visual sequence
                        </p>

                        <h2 className="mt-1 text-lg font-semibold">
                            Story Slides
                        </h2>

                        <p className="mt-1 text-sm text-black/50">
                            Each slide should have one strong
                            image and concise editorial context.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={addSlide}
                        className="flex items-center justify-center gap-2 bg-[#0A0A0A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#F22B2B]"
                    >
                        <ImagePlus className="h-4 w-4" />
                        Add Slide
                    </button>

                </div>

                <div className="space-y-5">

                    {slides.map(
                        (slide, index) => (
                            <article
                                key={slide.id}
                                className="border border-black/10 bg-[#F7F5F0]"
                            >

                                {/* SLIDE HEADER */}

                                <div className="flex items-center justify-between border-b border-black/10 bg-white px-4 py-3">

                                    <div className="flex items-center gap-3">

                                        <span className="flex h-8 w-8 items-center justify-center bg-[#0A0A0A] text-xs font-bold text-white">
                                            {String(
                                                index + 1
                                            ).padStart(2, "0")}
                                        </span>

                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/40">
                                                Slide
                                            </p>

                                            <p className="text-sm font-semibold">
                                                {index + 1}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="flex items-center gap-2">

                                        <button
                                            type="button"
                                            disabled={
                                                index === 0
                                            }
                                            onClick={() =>
                                                moveSlide(
                                                    index,
                                                    "up"
                                                )
                                            }
                                            className="border border-black/10 bg-white p-2 transition hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                                            aria-label="Move slide up"
                                        >
                                            <ArrowUp className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            disabled={
                                                index ===
                                                slides.length - 1
                                            }
                                            onClick={() =>
                                                moveSlide(
                                                    index,
                                                    "down"
                                                )
                                            }
                                            className="border border-black/10 bg-white p-2 transition hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                                            aria-label="Move slide down"
                                        >
                                            <ArrowDown className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeSlide(index)
                                            }
                                            className="border border-black/10 bg-white p-2 text-black/50 transition hover:border-[#F22B2B] hover:text-[#F22B2B]"
                                            aria-label="Remove slide"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>

                                    </div>

                                </div>

                                {/* SLIDE CONTENT */}

                                <div className="grid gap-6 p-5 lg:grid-cols-[360px_1fr]">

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
                                                        event.target.files?.[0] ||
                                                        null
                                                    )
                                                }
                                            />

                                            {slide.previewUrl ? (
                                                <div className="group relative overflow-hidden border border-black/10 bg-white">

                                                    <img
                                                        src={
                                                            slide.previewUrl
                                                        }
                                                        alt={`Slide ${index + 1
                                                            }`}
                                                        className="aspect-[16/10] w-full object-cover transition group-hover:scale-[1.02]"
                                                    />

                                                    <div className="absolute inset-x-0 bottom-0 bg-black/70 px-3 py-2 text-center text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                                                        Replace image
                                                    </div>

                                                </div>
                                            ) : (
                                                <div className="flex aspect-[16/10] items-center justify-center border-2 border-dashed border-black/10 bg-white text-center transition hover:border-[#F22B2B]">

                                                    <div>
                                                        <ImagePlus className="mx-auto mb-3 h-7 w-7 text-black/30" />

                                                        <p className="text-sm font-medium">
                                                            Upload slide image
                                                        </p>

                                                        <p className="mt-1 text-xs text-black/40">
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
                                            <label className="mb-2 block text-sm font-medium">
                                                Slide Title
                                            </label>

                                            <input
                                                value={
                                                    slide.slideTitle
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    setSlides(
                                                        (current) =>
                                                            current.map(
                                                                (
                                                                    item,
                                                                    slideIndex
                                                                ) =>
                                                                    slideIndex ===
                                                                        index
                                                                        ? {
                                                                            ...item,
                                                                            slideTitle:
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                        }
                                                                        : item
                                                            )
                                                    )
                                                }
                                                placeholder="Enter slide title"
                                                className="w-full border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-[#F22B2B]"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium">
                                                Description
                                            </label>

                                            <textarea
                                                value={
                                                    slide.description
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    setSlides(
                                                        (current) =>
                                                            current.map(
                                                                (
                                                                    item,
                                                                    slideIndex
                                                                ) =>
                                                                    slideIndex ===
                                                                        index
                                                                        ? {
                                                                            ...item,
                                                                            description:
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                        }
                                                                        : item
                                                            )
                                                    )
                                                }
                                                placeholder="Add concise context for this slide"
                                                rows={6}
                                                className="w-full resize-none border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-[#F22B2B]"
                                            />
                                        </div>

                                    </div>

                                </div>
                            </article>
                        )
                    )}

                    {slides.length === 0 && (
                        <div className="border-2 border-dashed border-black/10 bg-[#F7F5F0] px-6 py-16 text-center">

                            <ImagePlus className="mx-auto mb-4 h-8 w-8 text-black/30" />

                            <p className="font-semibold">
                                No slides added yet
                            </p>

                            <p className="mt-1 text-sm text-black/40">
                                Add the first visual story slide.
                            </p>

                            <button
                                type="button"
                                onClick={addSlide}
                                className="mt-5 bg-[#F22B2B] px-5 py-3 text-sm font-medium text-white"
                            >
                                Add First Slide
                            </button>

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
                        Optimize how this visual story appears
                        in search engines.
                    </p>
                </div>

                <div className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            SEO Title
                        </label>

                        <input
                            value={seoTitle}
                            onChange={(event) =>
                                setSeoTitle(
                                    event.target.value
                                )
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

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            SEO Description
                        </label>

                        <textarea
                            value={seoDescription}
                            onChange={(event) =>
                                setSeoDescription(
                                    event.target.value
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
          PUBLISHING
      ========================================== */}

            <section className="border border-black/10 bg-white p-6">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold">
                        Publishing Options
                    </h2>

                    <p className="mt-1 text-sm text-black/50">
                        Update the story now, save it as a
                        draft or schedule publication.
                    </p>
                </div>

                <div className="max-w-xl">

                    <label
                        htmlFor="visualScheduledAt"
                        className="mb-2 block text-sm font-medium"
                    >
                        Schedule Date & Time
                    </label>

                    <input
                        id="visualScheduledAt"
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
                        Select a future date and time to
                        automatically publish this story.
                    </p>

                </div>
            </section>

            {/* =========================================
          SAVE BAR
      ========================================== */}

            <section className="sticky bottom-0 z-20 border border-black/10 bg-white p-4 shadow-lg">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-h-5">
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

                    <div className="flex flex-wrap gap-3">

                        {/* SAVE DRAFT */}

                        <button
                            type="button"
                            disabled={
                                saving ||
                                uploadingCover
                            }
                            onClick={() =>
                                handleSave("draft")
                            }
                            className="border border-black/15 px-6 py-3 text-sm font-medium transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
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
                                saving ||
                                uploadingCover ||
                                !scheduledAt
                            }
                            onClick={() =>
                                handleSave(
                                    "scheduled"
                                )
                            }
                            className="border border-[#F22B2B] px-6 py-3 text-sm font-medium text-[#F22B2B] transition hover:bg-[#F22B2B]/5 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving &&
                                status === "scheduled"
                                ? "Scheduling..."
                                : "Schedule Publish"}
                        </button>

                        {/* PUBLISH */}

                        <button
                            type="button"
                            disabled={
                                saving ||
                                uploadingCover ||
                                !hasImages
                            }
                            onClick={() =>
                                handleSave(
                                    "published"
                                )
                            }
                            className="flex items-center gap-2 bg-[#F22B2B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#d92323] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving &&
                                status === "published" ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Publishing...
                                </>
                            ) : (
                                "Publish Now"
                            )}
                        </button>

                    </div>
                </div>
            </section>

        </div>
    );
}