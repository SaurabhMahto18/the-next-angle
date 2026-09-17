import type { MetadataRoute } from "next";

import { createClient } from "@/lib/supabase/server";

const baseUrl = "https://thenextangle.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();

  const [{ data: articles }, { data: categories }, { data: authors }] =
    await Promise.all([
      supabase
        .from("articles")
        .select("slug, updated_at, published_at")
        .eq("status", "published"),

      supabase.from("categories").select("slug"),

      supabase.from("authors").select("slug"),
    ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/latest`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/trending`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/daily-angle`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/categories`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/editorial-standards`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/disclaimer`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/newsletter`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const articlePages: MetadataRoute.Sitemap =
    articles?.map((article) => ({
      url: `${baseUrl}/story/${article.slug}`,
      ...(article.updated_at || article.published_at
        ? {
            lastModified:
              article.updated_at || article.published_at,
          }
        : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    })) ?? [];

  const categoryPages: MetadataRoute.Sitemap =
    categories?.map((category) => ({
      url: `${baseUrl}/category/${category.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    })) ?? [];

  const authorPages: MetadataRoute.Sitemap =
    authors?.map((author) => ({
      url: `${baseUrl}/author/${author.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    })) ?? [];

  return [
    ...staticPages,
    ...articlePages,
    ...categoryPages,
    ...authorPages,
  ];
}