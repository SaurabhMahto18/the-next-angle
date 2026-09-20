import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("articles")
      .select(`
        id,
        title,
        slug,
        status,
        published_at,
        is_trending,
        categories (
          name,
          slug
        )
      `)
      .eq("status", "published")
      .order("published_at", {
        ascending: false,
        nullsFirst: false,
      });

    if (error) {
      console.error("Trending GET error:", error);

      return NextResponse.json(
        {
          ok: false,
          error: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      articles: data ?? [],
    });
  } catch (error) {
    console.error("Trending GET unexpected error:", error);

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load Trending articles.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const articleId = body?.articleId;
    const isTrending = body?.isTrending;

    if (!articleId) {
      return NextResponse.json(
        {
          ok: false,
          error: "Article ID is required.",
        },
        { status: 400 }
      );
    }

    if (typeof isTrending !== "boolean") {
      return NextResponse.json(
        {
          ok: false,
          error: "isTrending must be a boolean.",
        },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("articles")
      .update({
        is_trending: isTrending,
        updated_at: new Date().toISOString(),
      })
      .eq("id", articleId)
      .select("id,title,is_trending")
      .single();

    if (error) {
      console.error("Trending POST error:", error);

      return NextResponse.json(
        {
          ok: false,
          error: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      article: data,
    });
  } catch (error) {
    console.error("Trending POST unexpected error:", error);

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update Trending status.",
      },
      { status: 500 }
    );
  }
}
