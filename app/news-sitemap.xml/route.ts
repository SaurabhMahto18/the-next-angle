import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const baseUrl = "https://thenextangle.vercel.app";
const siteName = "The Next Angle";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const supabase = await createClient();

  // Pichle 48 ghante ke published articles (Google News guidelines ke hisaab se)
  const fortyEightHoursAgo = new Date(
    Date.now() - 48 * 60 * 60 * 1000
  ).toISOString();

  const { data: articles, error } = await supabase
    .from("articles")
    .select("slug, title, published_at")
    .eq("status", "published")
    .not("published_at", "is", null)
    .gte("published_at", fortyEightHoursAgo)
    .order("published_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("News sitemap fetch error:", error);
    return new NextResponse("Error generating news sitemap", { status: 500 });
  }

  const itemsXml = (articles ?? [])
    .filter((article) => article.slug && article.title && article.published_at)
    .map((article) => {
      const loc = `${baseUrl}/story/${encodeURIComponent(article.slug)}`;
      const pubDate = new Date(article.published_at as string).toISOString();

      return `
  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(siteName)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(pubDate)}</news:publication_date>
      <news:title>${escapeXml(article.title)}</news:title>
    </news:news>
  </url>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${itemsXml}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
    },
  });
}