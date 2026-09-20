import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/* =================================
   ADMIN CHECK
================================= */

async function getAdminUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail || user.email !== adminEmail) {
    return null;
  }

  return user;
}

/* =================================
   GET
   Published articles
================================= */

export async function GET() {
  try {
    const user = await getAdminUser();

    if (!user) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("articles")
      .select(`
        id,
        title,
        slug,
        status,
        published_at,
        is_featured,
        categories (
          name,
          slug
        )
      `)
      .eq("status", "published")
      .order("published_at", {
        ascending: false,
      });

    if (error) {
      console.error("Featured GET error:", error);

      return NextResponse.json(
        {
          ok: false,
          error: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      articles: data ?? [],
    });
  } catch (error) {
    console.error("Featured GET exception:", error);

    return NextResponse.json(
      {
        ok: false,
        error: "Failed to load Featured articles.",
      },
      { status: 500 }
    );
  }
}

/* =================================
   POST
   Set / Remove Featured
================================= */

export async function POST(request: Request) {
  try {
    const user = await getAdminUser();

    if (!user) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const articleId =
      typeof body.articleId === "string"
        ? body.articleId
        : "";

    const isFeatured = body.isFeatured === true;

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

    /* Make sure the article exists and is published */
    const { data: article, error: articleError } =
      await supabase
        .from("articles")
        .select("id, status")
        .eq("id", articleId)
        .single();

    if (articleError || !article) {
      return NextResponse.json(
        {
          ok: false,
          error: "Article not found.",
        },
        { status: 404 }
      );
    }

    if (article.status !== "published") {
      return NextResponse.json(
        {
          ok: false,
          error: "Only published articles can be Featured.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("articles")
      .update({
        is_featured: isFeatured,
      })
      .eq("id", articleId)
      .select("id, is_featured")
      .single();

    if (error) {
      console.error("Featured POST error:", error);

      return NextResponse.json(
        {
          ok: false,
          error: error.message,
          code: error.code ?? null,
          details: error.details ?? null,
          hint: error.hint ?? null,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      article: data,
    });
  } catch (error) {
    console.error("Featured POST exception:", error);

    return NextResponse.json(
      {
        ok: false,
        error: "Failed to update Featured status.",
      },
      { status: 500 }
    );
  }
}