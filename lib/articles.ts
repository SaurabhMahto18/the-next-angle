
import { createClient } from "@/lib/supabase/server";

/* --------------------------------
   TYPES
--------------------------------- */

type SupabaseError = {
  message: string;
  details: string | null;
  hint: string | null;
  code: string;
};

/* --------------------------------
   ERROR HANDLER
--------------------------------- */

function logSupabaseError(
  label: string,
  error: SupabaseError
) {
  const errorDetails = {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  };

  console.error(
    `[Supabase Error] ${label}`,
    JSON.stringify(errorDetails, null, 2)
  );
}

/* --------------------------------
   ADMIN ARTICLES
--------------------------------- */

export async function getAdminArticles() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      status,
      published_at,
      scheduled_at,
      created_at,
      updated_at,
      reading_time,
      views,
      is_featured,
      is_trending,
      is_daily,
      cover_image_url,
      category_id,
      author_id,

      categories:categories!articles_category_id_fkey (
        name,
        slug
      ),

      authors:authors!articles_author_id_fkey (
        name,
        slug
      )
    `)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    logSupabaseError(
      "Failed to fetch admin articles",
      error
    );

    return [];
  }

  return data ?? [];
}

/* --------------------------------
   MOST READ ARTICLES
--------------------------------- */

export async function getMostReadArticles(
  limit = 5
) {
  const supabase = await createClient();

  const safeLimit = Math.max(
    1,
    Math.min(Math.floor(limit), 50)
  );

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      published_at,
      views,
      reading_time,
      cover_image_url,

      categories:categories!articles_category_id_fkey (
        name,
        slug
      ),

      authors:authors!articles_author_id_fkey (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .order("views", {
      ascending: false,
      nullsFirst: false,
    })
    .limit(safeLimit);

  if (error) {
    logSupabaseError(
      "Failed to fetch most read articles",
      error
    );

    return [];
  }

  return data ?? [];
}

/* --------------------------------
   SMART TRENDING ARTICLES
--------------------------------- */

export async function getSmartTrendingArticles(
  limit = 5
) {
  const supabase = await createClient();

  const safeLimit = Math.max(
    1,
    Math.min(Math.floor(limit), 50)
  );

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      subtitle,
      cover_image_url,
      published_at,
      views,
      reading_time,
      is_featured,
      is_trending,

      categories:categories!articles_category_id_fkey (
        name,
        slug
      ),

      authors:authors!articles_author_id_fkey (
        name,
        slug
      )
    `)
    .eq("status", "published")
    .not("published_at", "is", null)
    .order("published_at", {
      ascending: false,
    })
    .limit(30);

  if (error) {
    logSupabaseError(
      "Failed to fetch smart trending articles",
      error
    );

    return [];
  }

  const now = Date.now();

  /* --------------------------------
     TRENDING SCORE CALCULATION
  --------------------------------- */

  const scoredArticles = (data ?? []).map(
    (article) => {
      const publishedTime = new Date(
        article.published_at!
      ).getTime();

      const ageHours = Number.isNaN(publishedTime)
        ? Infinity
        : Math.max(
            0,
            (now - publishedTime) /
              (1000 * 60 * 60)
          );

      let recencyFactor = 0.25;

      if (ageHours <= 24) {
        recencyFactor = 1;
      } else if (ageHours <= 48) {
        recencyFactor = 0.85;
      } else if (ageHours <= 72) {
        recencyFactor = 0.7;
      } else if (ageHours <= 168) {
        recencyFactor = 0.5;
      }

      const views = Math.max(
        0,
        article.views ?? 0
      );

      const editorialBoost = article.is_trending
        ? 1.25
        : 1;

      const featuredBoost = article.is_featured
        ? 1.05
        : 1;

      const trendingScore =
        views *
        recencyFactor *
        editorialBoost *
        featuredBoost;

      return {
        ...article,
        trendingScore,
      };
    }
  );

  /* --------------------------------
     SORT BY TRENDING SCORE
  --------------------------------- */

  scoredArticles.sort(
    (a, b) =>
      b.trendingScore - a.trendingScore
  );

  return scoredArticles.slice(
    0,
    safeLimit
  );
}
