import type { MetadataRoute } from "next";

import { createClient } from "@/lib/supabase/server";

const baseUrl = "https://thenextangle.vercel.app";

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
      url: `${baseUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/editorial-standards`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/newsletter`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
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
      lastModified:
        article.updated_at ||
        article.published_at ||
        new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    })) || [];

  const categoryPages: MetadataRoute.Sitemap =
    categories?.map((category) => ({
      url: `${baseUrl}/category/${category.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    })) || [];

  const authorPages: MetadataRoute.Sitemap =
    authors?.map((author) => ({
      url: `${baseUrl}/author/${author.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    })) || [];

  return [
    ...staticPages,
    ...articlePages,
    ...categoryPages,
    ...authorPages,
  ];
}