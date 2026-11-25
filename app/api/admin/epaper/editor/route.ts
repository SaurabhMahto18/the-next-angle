import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyEpaperAdmin } from "@/lib/admin-auth";
import type { EpaperLayout } from "@/lib/epaper/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

export async function POST(request: NextRequest) {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const editionDate = String(body.edition_date ?? "").trim();
    const requestedSlug = String(body.slug ?? "").trim();
    const layout = body.layout as EpaperLayout;
    const sourceArticleIds = body.source_article_ids;

    if (!title || !editionDate || !requestedSlug) {
      return NextResponse.json(
        { error: "Title, slug and edition date are required." },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(editionDate)) {
      return NextResponse.json(
        { error: "Invalid edition date." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(`${editionDate}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== editionDate
    ) {
      return NextResponse.json(
        { error: "Invalid edition date." },
        { status: 400 }
      );
    }

    const slug = makeSlug(requestedSlug);

    if (!slug) {
      return NextResponse.json(
        { error: "Please provide a valid slug." },
        { status: 400 }
      );
    }

    if (
      !layout ||
      layout.version !== 1 ||
      layout.pageSize !== "A4" ||
      layout.orientation !== "portrait" ||
      !Array.isArray(layout.pages)
    ) {
      return NextResponse.json(
        { error: "Invalid newspaper layout." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(sourceArticleIds) ||
      sourceArticleIds.some((id: unknown) => typeof id !== "string")
    ) {
      return NextResponse.json(
        { error: "Invalid source article list." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data: edition, error } = await supabase
      .from("epaper_editions")
      .insert({
        title,
        slug,
        description,
        edition_date: editionDate,
        page_count: layout.pages.length,
        pdf_path: null,
        status: "draft",
        published_at: null,
        layout_json: layout,
        source_article_ids: sourceArticleIds,
        layout_updated_at: new Date().toISOString(),
      })
      .select("id, title, slug, status")
      .single();

    if (error) {
      console.error("E-paper editor create error:", error);

      return NextResponse.json(
        {
          error:
            error.code === "23505"
              ? "This edition slug already exists. Choose another slug."
              : "Unable to create the newspaper draft.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Newspaper draft created.", edition },
      { status: 201 }
    );
  } catch (error) {
    console.error("E-paper editor API error:", error);

    return NextResponse.json(
      { error: "Unable to create the newspaper draft." },
      { status: 500 }
    );
  }
}