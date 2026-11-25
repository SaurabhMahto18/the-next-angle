import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyEpaperAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) return auth.response;

  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("articles")
      .select(`
        id,
        title,
        slug,
        subtitle,
        excerpt,
        content,
        cover_image_url,
        published_at,
        reading_time,
        categories(name),
        authors(name)
      `)
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error) {
      console.error("E-paper articles query error:", error);

      return NextResponse.json(
        { error: "Unable to load published articles." },
        { status: 500 }
      );
    }

    const articles = (data ?? []).map((article: any) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      content: article.content,
      cover_image_url: article.cover_image_url,
      published_at: article.published_at,
      reading_time: article.reading_time,
      category: article.categories?.name ?? null,
      author: article.authors?.name ?? null,
    }));

    return NextResponse.json({ articles });
  } catch (error) {
    console.error("E-paper articles API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while loading articles." },
      { status: 500 }
    );
  }
}