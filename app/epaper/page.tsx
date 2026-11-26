
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Friday Edition | The Next Angle",
  description:
    "Read the latest weekly digital newspaper from The Next Angle.",
};


export type Edition = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  city: string | null;
  edition_date: string;
  page_count: number;
  pdf_path: string;
};


export default async function EpaperPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("epaper_editions")
    .select("slug")
    .eq("status", "published")
    .order("edition_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Latest E-Paper error:", error);
  }

  if (data?.slug) {
    redirect(`/epaper/${data.slug}`);
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#f3f2ee] px-5 text-center text-[#171717]">
      <div className="max-w-md">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#d52b2b]">
          The Next Angle
        </p>

        <h1 className="mt-3 text-3xl font-black tracking-tight">
          The Friday Edition.
        </h1>

        <p className="mt-2 text-sm text-black/55">
          The next weekly newspaper edition will be available here.
        </p>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-black/40">
          New Edition Every Friday
        </p>
      </div>
    </main>
  );
}
