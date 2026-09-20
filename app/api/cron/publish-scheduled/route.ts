import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  // -----------------------------
  // 1. Verify Cron Secret
  // -----------------------------
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      {
        ok: false,
        error: "CRON_SECRET is not configured.",
      },
      { status: 500 }
    );
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized.",
      },
      { status: 401 }
    );
  }

  // -----------------------------
  // 2. Check Supabase credentials
  // -----------------------------
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      {
        ok: false,
        error: "Supabase server credentials are not configured.",
      },
      { status: 500 }
    );
  }

  // -----------------------------
  // 3. Create admin Supabase client
  // -----------------------------
  const supabase = createClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  const now = new Date().toISOString();

  // -----------------------------
  // 4. Publish due scheduled articles
  // -----------------------------
  const { data, error } = await supabase
    .from("articles")
    .update({
      status: "published",
      published_at: now,
      scheduled_at: null,
      updated_at: now,
    })
    .eq("status", "scheduled")
    .not("scheduled_at", "is", null)
    .lte("scheduled_at", now)
    .select("id, title, slug");

  // -----------------------------
  // 5. Handle database error
  // -----------------------------
  if (error) {
    console.error("Scheduled publishing failed:", error);

    return NextResponse.json(
      {
        ok: false,
        error: error.message,
      },
      { status: 500 }
    );
  }

  // -----------------------------
  // 6. Success
  // -----------------------------
  return NextResponse.json({
    ok: true,
    published: data?.length ?? 0,
    articles: data ?? [],
    checked_at: now,
  });
}