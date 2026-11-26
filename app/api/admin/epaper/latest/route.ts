import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("epaper_editions")
    .select("slug")
    .eq("status", "published")
    .order("edition_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { slug: null },
      { status: 404 }
    );
  }

  return NextResponse.json({ slug: data.slug });
}