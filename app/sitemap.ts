import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();

  const { data: articles } = await supabase
    .from("articles")
    .select("slug, updated_at, published_at")
    .eq("status", "published");

  const { data: categories } = await supabase
    .from("categories")
    .select("slug");

  const { data: authors } = await supabase
    .from("authors")
    .select("slug");

  const baseUrl = "https://thenextangle.vercel.app/";

  const staticPages = [
    "",
    "/latest",
    "/trending",
    "/daily-angle",
    "/about",
    "/editorial-standards",
    "/newsletter",
    "/search",
    "/privacy",
    "/terms",
  ];

  const pages: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const articlePages: MetadataRoute.Sitemap =
    articles?.map((article) => ({
      url: `${baseUrl}/story/${article.slug}`,
      lastModified: article.updated_at || article.published_at || undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    })) ?? [];

  const categoryPages: MetadataRoute.Sitemap =
    categories?.map((category) => ({
      url: `${baseUrl}/category/${category.slug}`,
      changeFrequency: "weekly",
      priority: 0.6,
    })) ?? [];

  const authorPages: MetadataRoute.Sitemap =
    authors?.map((author) => ({
      url: `${baseUrl}/author/${author.slug}`,
      changeFrequency: "monthly",
      priority: 0.5,
    })) ?? [];

  return [
    ...pages,
    ...articlePages,
    ...categoryPages,
    ...authorPages,
  ];
}