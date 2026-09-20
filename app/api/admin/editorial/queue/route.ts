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
        scheduled_at,
        created_at,
        updated_at,
        is_featured,
        is_trending,
        is_daily,
        categories (
          name,
          slug
        )
      `)
      .in("status", [
        "draft",
        "scheduled",
        "published",
      ])
      .order("created_at", {
        ascending: false,
        nullsFirst: false,
      });

    if (error) {
      console.error(
        "Editorial Queue GET error:",
        error
      );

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
    console.error(
      "Editorial Queue unexpected error:",
      error
    );

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load Editorial Queue.",
      },
      { status: 500 }
    );
  }
}