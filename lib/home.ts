import { createClient } from "@/lib/supabase/server";

export async function getHomeData() {
  const supabase = await createClient();

  const [featuredResult, latestResult, trendingResult, categoriesResult] =
    await Promise.all([
      supabase
        .from("articles")
        .select(`
          id,
          title,
          slug,
          subtitle,
          excerpt,
          cover_image_url,
          reading_time,
          published_at,
          category:categories (
            id,
            name,
            slug
          ),
          author:authors (
            id,
            name,
            slug,
            avatar_url
          )
        `)
        .eq("status", "published")
        .eq("is_featured", true)
        .order("published_at", { ascending: false })
        .limit(1),

      supabase
        .from("articles")
        .select(`
          id,
          title,
          slug,
          subtitle,
          excerpt,
          cover_image_url,
          reading_time,
          published_at,
          category:categories (
            id,
            name,
            slug
          ),
          author:authors (
            id,
            name,
            slug,
            avatar_url
          )
        `)
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(6),

      supabase
        .from("articles")
        .select(`
          id,
          title,
          slug,
          subtitle,
          excerpt,
          cover_image_url,
          reading_time,
          published_at,
          category:categories (
            id,
            name,
            slug
          ),
          author:authors (
            id,
            name,
            slug,
            avatar_url
          )
        `)
        .eq("status", "published")
        .eq("is_trending", true)
        .order("published_at", { ascending: false })
        .limit(5),

      supabase
        .from("categories")
        .select("id, name, slug")
        .order("name", { ascending: true }),
    ]);

  if (featuredResult.error) {
    console.error("Featured articles error:", featuredResult.error);
  }

  if (latestResult.error) {
    console.error("Latest articles error:", latestResult.error);
  }

  if (trendingResult.error) {
    console.error("Trending articles error:", trendingResult.error);
  }

  if (categoriesResult.error) {
    console.error("Categories error:", categoriesResult.error);
  }

  return {
    featured: featuredResult.data?.[0] ?? null,
    latest: latestResult.data ?? [],
    trending: trendingResult.data ?? [],
    categories: categoriesResult.data ?? [],
  };
}