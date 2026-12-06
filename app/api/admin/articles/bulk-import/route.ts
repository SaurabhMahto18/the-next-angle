
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import {
  isBulkImportAdmin,
  isBulkImportAdminConfigured,
} from "@/lib/admin/bulk-import-auth";

type ImportRow = {
  title?: string;
  slug?: string;
  subtitle?: string;
  excerpt?: string;
  content?: string;
  categoryId?: string;
  subcategoryId?: string;
  authorId?: string;
  readingTime?: number;
  seoTitle?: string;
  seoDescription?: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  isDaily?: boolean;
};

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// Word counter
function countWords(content: string) {
  const plainText = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/[#>*_`~|\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return plainText
    ? plainText.split(" ").filter(Boolean).length
    : 0;
}

// Get next half-hour scheduling slot
function getNextHalfHour(from: Date) {
  const next = new Date(from);

  next.setSeconds(0, 0);

  const remainder = next.getMinutes() % 30;

  next.setMinutes(
    next.getMinutes() +
      (remainder === 0 ? 30 : 30 - remainder)
  );

  return next;
}

// Admin authentication
async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      response: jsonError("Authentication required.", 401),
    };
  }

  if (!isBulkImportAdminConfigured()) {
    console.error(
      "Bulk Import configuration error: TNA_ADMIN_USER_IDS is missing."
    );

    return {
      supabase,
      response: jsonError(
        "Bulk Import admin configuration is missing.",
        500
      ),
    };
  }

  if (!isBulkImportAdmin(user.id)) {
    return {
      supabase,
      response: jsonError(
        "You are not authorized to use Bulk Import.",
        403
      ),
    };
  }

  return {
    supabase,
    response: null,
  };
}

// POST API
export async function POST(request: Request) {
  const auth = await requireAdmin();

  if (auth.response) return auth.response;

  const { supabase } = auth;

  let body: {
    action?: string;
    slugs?: string[];
    rows?: ImportRow[];
  };

  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request.");
  }

  // Duplicate slug check
  if (body.action === "check") {
    if (!Array.isArray(body.slugs)) {
      return jsonError("Invalid slug list.");
    }

    const slugs = [
      ...new Set(
        body.slugs
          .map((slug) => String(slug).trim())
          .filter(Boolean)
      ),
    ];

    if (slugs.length > 100) {
      return jsonError(
        "Maximum 100 slugs per duplicate check."
      );
    }

    if (!slugs.length) {
      return NextResponse.json({ existingSlugs: [] });
    }

    const { data, error } = await supabase
      .from("articles")
      .select("slug")
      .in("slug", slugs);

    if (error) {
      console.error(
        "Bulk import duplicate check:",
        error.message
      );

      return jsonError(
        "Could not check existing article slugs.",
        500
      );
    }

    return NextResponse.json({
      existingSlugs: (data ?? []).map(
        (article) => article.slug
      ),
    });
  }

  // Validate action
  if (body.action !== "import") {
    return jsonError("Unknown import action.");
  }

  const rows = body.rows;

  if (
    !Array.isArray(rows) ||
    !rows.length ||
    rows.length > 100
  ) {
    return jsonError(
      "Import must contain between 1 and 100 articles."
    );
  }

  // Word limits
  const MIN_WORDS = 800;
  const MAX_WORDS = 1500;

  // Validate every row before creating articles
  for (const row of rows) {
    if (
      !row.title?.trim() ||
      !row.slug?.trim() ||
      !row.content?.trim()
    ) {
      return jsonError(
        "Every article requires a title, slug and content."
      );
    }

    if (!row.categoryId || !row.authorId) {
      return jsonError(
        `Category and author are required for "${row.title}".`
      );
    }

    const words = countWords(row.content);

    if (words < MIN_WORDS || words > MAX_WORDS) {
      return jsonError(
        `"${row.title}" has ${words} words. Every article must contain 800–1,500 words.`
      );
    }
  }

  // Check duplicate slugs inside import
  const slugs = rows.map((row) => row.slug!.trim());

  if (new Set(slugs).size !== slugs.length) {
    return jsonError(
      "Duplicate slugs found inside the import request."
    );
  }

  // Check existing article slugs
  const { data: existingArticles, error: duplicateError } =
    await supabase
      .from("articles")
      .select("slug")
      .in("slug", slugs);

  if (duplicateError) {
    console.error(
      "Bulk import database duplicate check:",
      duplicateError.message
    );

    return jsonError(
      "Could not verify duplicate article slugs.",
      500
    );
  }

  const existingSlugs = new Set(
    (existingArticles ?? []).map(
      (article) => article.slug
    )
  );

  const duplicateSlug = slugs.find((slug) =>
    existingSlugs.has(slug)
  );

  if (duplicateSlug) {
    return jsonError(
      `Article slug already exists: ${duplicateSlug}. Refresh the preview and resolve the duplicate.`
    );
  }

  // Collect reference IDs
  const categoryIds = [
    ...new Set(rows.map((row) => row.categoryId!)),
  ];

  const subcategoryIds = [
    ...new Set(
      rows
        .map((row) => row.subcategoryId)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const authorIds = [
    ...new Set(rows.map((row) => row.authorId!)),
  ];

  // Validate categories, subcategories and authors
  const [
    categoriesResult,
    subcategoriesResult,
    authorsResult,
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, parent_id")
      .in("id", categoryIds),

    subcategoryIds.length
      ? supabase
          .from("subcategories")
          .select("id, category_id")
          .in("id", subcategoryIds)
      : Promise.resolve({
          data: [],
          error: null,
        }),

    supabase
      .from("authors")
      .select("id")
      .in("id", authorIds),
  ]);

  const {
    data: categories,
    error: categoriesError,
  } = categoriesResult;

  const {
    data: subcategories,
    error: subcategoriesError,
  } = subcategoriesResult;

  const {
    data: authors,
    error: authorsError,
  } = authorsResult;

  if (
    categoriesError ||
    subcategoriesError ||
    authorsError
  ) {
    console.error(
      "Bulk import reference validation:",
      {
        categoriesError,
        subcategoriesError,
        authorsError,
      }
    );

    return jsonError(
      "Could not verify categories, subcategories or authors.",
      500
    );
  }

  const mainCategoryIds = new Set(
    (categories ?? [])
      .filter((item) => item.parent_id === null)
      .map((item) => item.id)
  );

  const subcategoryMap = new Map(
    (subcategories ?? []).map((item) => [
      item.id,
      item.category_id,
    ])
  );

  const authorSet = new Set(
    (authors ?? []).map((item) => item.id)
  );

  // Validate references for every row
  for (const row of rows) {
    if (!mainCategoryIds.has(row.categoryId!)) {
      return jsonError(
        `Invalid main category for "${row.title}".`
      );
    }

    if (!authorSet.has(row.authorId!)) {
      return jsonError(
        `Invalid author for "${row.title}".`
      );
    }

    if (
      row.subcategoryId &&
      subcategoryMap.get(row.subcategoryId) !==
        row.categoryId
    ) {
      return jsonError(
        `Subcategory does not belong to the selected category for "${row.title}".`
      );
    }
  }

  // Scheduling
  // First article: next half-hour boundary
  // Next articles: every 30 minutes
  const firstSlot = getNextHalfHour(new Date());

  const importedIds: string[] = [];

  const scheduled: {
    title: string;
    scheduledAt: string;
  }[] = [];

  const failed: {
    title: string;
    error: string;
  }[] = [];

  // Import articles
  for (
    let index = 0;
    index < rows.length;
    index++
  ) {
    const row = rows[index];

    let articleId: string | null = null;

    const scheduledAt = new Date(
      firstSlot.getTime() +
        index * 30 * 60 * 1000
    );

    try {
      const content = row.content!.trim();

      const words = countWords(content);

      const estimatedReadingTime = Math.max(
        1,
        Math.ceil(words / 220)
      );

      const readingTime = Math.max(
        1,
        Math.floor(
          Number(row.readingTime) ||
            estimatedReadingTime
        )
      );

      // Insert article
      const {
        data: article,
        error: insertError,
      } = await supabase
        .from("articles")
        .insert({
          title: row.title!.trim(),
          slug: row.slug!.trim(),

          subtitle:
            row.subtitle?.trim() || null,

          excerpt:
            row.excerpt?.trim() || null,

          content,

          category_id: row.categoryId,
          author_id: row.authorId,

          status: "scheduled",
          published_at: null,

          scheduled_at: scheduledAt.toISOString(),

          reading_time: readingTime,

          is_featured: Boolean(row.isFeatured),
          is_trending: Boolean(row.isTrending),
          is_daily: Boolean(row.isDaily),

          cover_image_url: null,

          seo_title:
            row.seoTitle?.trim() ||
            row.title!.trim(),

          seo_description:
            row.seoDescription?.trim() ||
            row.excerpt?.trim() ||
            row.subtitle?.trim() ||
            null,
        })
        .select("id")
        .single();

      if (insertError || !article) {
        throw new Error(
          insertError?.message ||
            "Article creation failed."
        );
      }

      articleId = article.id;

      // Assign main category
      const { error: categoryError } =
        await supabase
          .from("article_categories")
          .insert({
            article_id: article.id,
            category_id: row.categoryId,
            is_primary: true,
          });

      if (categoryError) {
        throw new Error(
          `Category assignment failed: ${categoryError.message}`
        );
      }

      // Assign subcategory
      if (row.subcategoryId) {
        const { error: subcategoryError } =
          await supabase
            .from("article_subcategories")
            .insert({
              article_id: article.id,
              subcategory_id: row.subcategoryId,
            });

        if (subcategoryError) {
          throw new Error(
            `Subcategory assignment failed: ${subcategoryError.message}`
          );
        }
      }

      importedIds.push(article.id);

      scheduled.push({
        title: row.title!.trim(),
        scheduledAt: scheduledAt.toISOString(),
      });
    } catch (error) {
      // Cleanup partially imported article
      if (articleId) {
        const { error: cleanupError } =
          await supabase
            .from("articles")
            .delete()
            .eq("id", articleId);

        if (cleanupError) {
          console.error(
            "Bulk import cleanup failed:",
            cleanupError.message
          );
        }
      }

      failed.push({
        title: row.title || "(Untitled)",

        error:
          error instanceof Error
            ? error.message
            : "Unknown import error.",
      });
    }
  }

  return NextResponse.json({
    imported: importedIds.length,
    importedIds,
    scheduled,
    failed,
  });
}
