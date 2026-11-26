import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyEpaperAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PDF_SIZE = 50 * 1024 * 1024;
const MAX_PAGE_COUNT = 200;

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown server error";
  }
}

export async function GET() {
  const auth = await verifyEpaperAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("epaper_editions")
      .select("*")
      .order("edition_date", { ascending: false });

    if (error) {
      console.error("E-paper list database error:", error);
      return NextResponse.json(
        { error: "Unable to load E-paper editions." },
        { status: 500 }
      );
    }

    return NextResponse.json({ editions: data ?? [] });
  } catch (error) {
    console.error("E-paper list error:", error);
    return NextResponse.json(
      { error: "Unable to load editions." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyEpaperAdmin();
  if (!auth.authorized) return auth.response;

  let uploadedPath: string | null = null;
  let uploadStage = "request";

  try {
    uploadStage = "form-data";
    const formData = await request.formData();

    const title = String(formData.get("title") ?? "").trim();
    const city = String(formData.get("city") ?? "").trim();
    const description =
      String(formData.get("description") ?? "").trim() || null;
    const editionDate = String(formData.get("edition_date") ?? "").trim();
    const pageCount = Number(formData.get("page_count") ?? 0);
    const requestedSlug = String(formData.get("slug") ?? "").trim();
    const status = String(formData.get("status") ?? "draft");
    const file = formData.get("pdf");

    if (
      !title ||
      !city ||
      !editionDate ||
      !(file instanceof File)
    ) {
      return NextResponse.json(
        { error: "Title, city, edition date and PDF file are required." },
        { status: 400 }
      );
    }

    if (title.length > 200) {
      return NextResponse.json(
        { error: "Edition title cannot exceed 200 characters." },
        { status: 400 }
      );
    }

    if (city.length > 100) {
      return NextResponse.json(
        { error: "City name cannot exceed 100 characters." },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(editionDate)) {
      return NextResponse.json(
        { error: "Please provide a valid edition date." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(`${editionDate}T00:00:00.000Z`);
    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== editionDate
    ) {
      return NextResponse.json(
        { error: "Please provide a valid edition date." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(pageCount) ||
      pageCount < 1 ||
      pageCount > MAX_PAGE_COUNT
    ) {
      return NextResponse.json(
        { error: `Page count must be between 1 and ${MAX_PAGE_COUNT}.` },
        { status: 400 }
      );
    }

    if (!["draft", "published"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid edition status." },
        { status: 400 }
      );
    }

    uploadStage = "file-validation";

    // Some browsers provide an empty MIME type for a valid local PDF.
    // The extension and PDF signature are checked independently below.
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only PDF files are allowed." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_PDF_SIZE) {
      return NextResponse.json(
        { error: "PDF must be larger than 0 bytes and no bigger than 50 MB." },
        { status: 400 }
      );
    }

    const fileBytes = new Uint8Array(await file.arrayBuffer());
    const pdfHeader = new TextDecoder().decode(fileBytes.slice(0, 5));

    if (pdfHeader !== "%PDF-") {
      return NextResponse.json(
        { error: "The selected file is not a valid PDF." },
        { status: 400 }
      );
    }

    const slug = makeSlug(requestedSlug || title);
    if (!slug) {
      return NextResponse.json(
        { error: "Please provide a valid title or slug." },
        { status: 400 }
      );
    }

    uploadStage = "admin-client";
    const supabase = createAdminClient();

    uploadStage = "storage-upload";
    const fileName = `${crypto.randomUUID()}.pdf`;
    const filePath = `${editionDate}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("epaper")
      .upload(filePath, fileBytes, {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("E-paper PDF upload error:", uploadError);
      return NextResponse.json(
        {
          error: `PDF upload failed: ${uploadError.message}`,
          stage: uploadStage,
          code: uploadError.name ?? null,
        },
        { status: 500 }
      );
    }

    uploadedPath = filePath;

    uploadStage = "database-insert";
    const { data: edition, error: insertError } = await supabase
      .from("epaper_editions")
      .insert({
        title,
        slug,
        city,
        description,
        edition_date: editionDate,
        page_count: pageCount,
        pdf_path: filePath,
        status,
        published_at:
          status === "published" ? new Date().toISOString() : null,
      })
      .select("*")
      .single();

    if (insertError) {
      console.error("E-paper database insert error:", insertError);

      await supabase.storage.from("epaper").remove([filePath]);
      uploadedPath = null;

      return NextResponse.json(
        {
          error:
            insertError.code === "23505"
              ? "An edition with this slug already exists. Please use a different slug."
              : `Database save failed: ${insertError.message}`,
          stage: uploadStage,
          code: insertError.code ?? null,
        },
        { status: insertError.code === "23505" ? 409 : 400 }
      );
    }

    uploadedPath = null;

    return NextResponse.json(
      {
        message:
          status === "published"
            ? "E-paper edition published successfully."
            : "E-paper draft saved successfully.",
        edition,
      },
      { status: 201 }
    );
  } catch (error) {
    const details = getErrorMessage(error);

    console.error("E-paper create failed:", {
      stage: uploadStage,
      error,
    });

    if (uploadedPath) {
      try {
        const supabase = createAdminClient();
        const { error: cleanupError } = await supabase.storage
          .from("epaper")
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error("E-paper file cleanup error:", cleanupError);
        }
      } catch (cleanupError) {
        console.error("E-paper cleanup exception:", cleanupError);
      }
    }

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? `E-paper save failed during ${uploadStage}: ${details}`
            : `Something went wrong while saving the edition (${uploadStage}).`,
        stage: uploadStage,
      },
      { status: 500 }
    );
  }
}
