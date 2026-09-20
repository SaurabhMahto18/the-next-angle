import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type SetDailyAngleBody = {
  articleId?: string;
};

async function getAdminUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
    };
  }

  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail || user.email !== adminEmail) {
    return {
      supabase,
      user: null,
    };
  }

  return {
    supabase,
    user,
  };
}

/* ================================
   GET — Published Articles
================================ */

export async function GET() {
  const { supabase, user } = await getAdminUser();

  if (!user) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized.",
      },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      slug,
      status,
      published_at,
      is_daily,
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
    console.error("Failed to fetch Daily Angle articles:", error);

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
}

/* ================================
   POST — Set Daily Angle
================================ */

export async function POST(request: Request) {
  const { supabase, user } = await getAdminUser();

  if (!user) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized.",
      },
      { status: 401 }
    );
  }

  let body: SetDailyAngleBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid request body.",
      },
      { status: 400 }
    );
  }

  const articleId = body.articleId?.trim();

  if (!articleId) {
    return NextResponse.json(
      {
        ok: false,
        error: "Article ID is required.",
      },
      { status: 400 }
    );
  }

  /* --------------------------------
     Make sure selected article exists
     and is published
  -------------------------------- */

  const { data: article, error: articleError } = await supabase
    .from("articles")
    .select("id, title, status")
    .eq("id", articleId)
    .eq("status", "published")
    .single();

  if (articleError || !article) {
    return NextResponse.json(
      {
        ok: false,
        error: "Only published articles can be selected as Daily Angle.",
      },
      { status: 400 }
    );
  }

  /* --------------------------------
     Remove Daily Angle from ALL
     articles first
  -------------------------------- */

  const { error: clearError } = await supabase
    .from("articles")
    .update({
      is_daily: false,
    })
    .eq("is_daily", true);

  if (clearError) {
    console.error(
      "Failed to clear existing Daily Angle:",
      clearError
    );

    return NextResponse.json(
      {
        ok: false,
        error: clearError.message,
      },
      { status: 500 }
    );
  }

  /* --------------------------------
     Set selected article
  -------------------------------- */

  const { data: updatedArticle, error: setError } = await supabase
    .from("articles")
    .update({
      is_daily: true,
    })
    .eq("id", articleId)
    .eq("status", "published")
    .select("id, title, is_daily")
    .single();

  if (setError || !updatedArticle) {
    console.error(
      "Failed to set Daily Angle:",
      setError
    );

    return NextResponse.json(
      {
        ok: false,
        error:
          setError?.message ??
          "Failed to set Daily Angle.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Daily Angle updated successfully.",
    article: updatedArticle,
  });
}

/* ================================
   DELETE — Remove Daily Angle
================================ */

export async function DELETE() {
  const { supabase, user } = await getAdminUser();

  if (!user) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized.",
      },
      { status: 401 }
    );
  }

  const { error } = await supabase
    .from("articles")
    .update({
      is_daily: false,
    })
    .eq("is_daily", true);

  if (error) {
    console.error(
      "Failed to remove Daily Angle:",
      error
    );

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
    message: "Daily Angle removed successfully.",
  });
}