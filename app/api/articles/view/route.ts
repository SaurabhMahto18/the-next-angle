import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const articleId =
      typeof body?.articleId === "string"
        ? body.articleId.trim()
        : "";

    if (!articleId) {
      return NextResponse.json(
        {
          ok: false,
          error: "Article ID is required.",
        },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { error } = await supabase.rpc(
      "increment_article_views",
      {
        article_id: articleId,
      }
    );

    if (error) {
      console.error(
        "Failed to increment article views:",
        error
      );

      return NextResponse.json(
        {
          ok: false,
          error: "Failed to track article view.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
    });
  } catch (error) {
    console.error(
      "Article view tracking request failed:",
      error
    );

    return NextResponse.json(
      {
        ok: false,
        error: "Invalid request.",
      },
      { status: 400 }
    );
  }
}