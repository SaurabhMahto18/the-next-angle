import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyEpaperAdmin } from "@/lib/admin-auth";
import type { EpaperLayout } from "@/lib/epaper/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("epaper_editions")
      .select("id, title, slug, description, edition_date, page_count, status, pdf_path, layout_json, source_article_ids")
      .eq("id", id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Newspaper edition not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ edition: data });
  } catch (error) {
    console.error("E-paper layout load error:", error);

    return NextResponse.json(
      { error: "Unable to load newspaper layout." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const layout = body.layout as EpaperLayout;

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

    const sourceArticleIds = body.source_article_ids;

    if (
      !Array.isArray(sourceArticleIds) ||
      sourceArticleIds.some((value: unknown) => typeof value !== "string")
    ) {
      return NextResponse.json(
        { error: "Invalid source article list." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data: existing, error: findError } = await supabase
      .from("epaper_editions")
      .select("id, status")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      return NextResponse.json(
        { error: "Newspaper edition not found." },
        { status: 404 }
      );
    }

    if (existing.status !== "draft") {
      return NextResponse.json(
        { error: "Only draft editions can be edited." },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from("epaper_editions")
      .update({
        layout_json: layout,
        source_article_ids: sourceArticleIds,
        page_count: layout.pages.length,
        layout_updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("status", "draft")
      .select("id, page_count, layout_updated_at")
      .single();

    if (error) {
      console.error("E-paper layout save error:", error);

      return NextResponse.json(
        { error: "Unable to save newspaper layout." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Newspaper layout saved.",
      edition: data,
    });
  } catch (error) {
    console.error("E-paper layout API error:", error);

    return NextResponse.json(
      { error: "Unable to save newspaper layout." },
      { status: 500 }
    );
  }
}