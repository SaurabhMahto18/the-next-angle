
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EpaperViewer from "./EpaperViewer";

export const dynamic = "force-dynamic";

type Edition = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  city: string | null;
  edition_date: string;
  page_count: number;
  pdf_path: string;
};

async function getEdition(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("epaper_editions")
    .select(
      "id, title, slug, description, city, edition_date, page_count, pdf_path"
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("E-paper edition query error:", error);
    return null;
  }

  return (data ?? null) as Edition | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const edition = await getEdition(slug);

  if (!edition) {
    return {
      title: "Edition Not Found | The Next Angle",
      robots: { index: false, follow: false },
    };
  }

  const title = `${edition.title} | The Next Angle E-Paper`;
  const description =
    edition.description ||
    `Read the ${edition.title} digital newspaper edition from The Next Angle.`;

  const canonical = `/epaper/${edition.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "The Next Angle",
      type: "article",
      publishedTime: new Date(
        `${edition.edition_date}T00:00:00`
      ).toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function EpaperEditionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const edition = await getEdition(slug);

  if (!edition) notFound();

  const supabase = await createClient();

  const { data: editionsData, error: editionsError } = await supabase
    .from("epaper_editions")
    .select("id, title, slug, city, edition_date, page_count")
    .eq("status", "published")
    .order("edition_date", { ascending: false });

  if (editionsError) {
    console.error("E-paper editions list error:", editionsError);
  }

  const availableEditions = (editionsData ?? []).map((item) => ({
    title: item.title,
    slug: item.slug,
    city: item.city,
    editionDate: item.edition_date,
  }));

  const { data: fileData } = supabase.storage
    .from("epaper")
    .getPublicUrl(edition.pdf_path);

  if (!fileData.publicUrl) notFound();

  return (
    <EpaperViewer
      edition={{
        title: edition.title,
        slug: edition.slug,
        description: edition.description,
        city: edition.city,
        editionDate: edition.edition_date,
        pageCount: edition.page_count,
        pdfUrl: fileData.publicUrl,
      }}
      availableEditions={availableEditions}
    />
  );
}
