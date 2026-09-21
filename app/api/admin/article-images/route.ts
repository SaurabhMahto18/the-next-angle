import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: "No image file received.",
        },
        {
          status: 400,
        }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        {
          error: "Only image files are allowed.",
        },
        {
          status: 400,
        }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        {
          error: "Image must be smaller than 5MB.",
        },
        {
          status: 400,
        }
      );
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const serviceRoleKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        {
          error:
            "Supabase server credentials are not configured.",
        },
        {
          status: 500,
        }
      );
    }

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

    const originalName =
      file.name || "image";

    const extension =
      originalName.split(".").pop()?.toLowerCase() ||
      "jpg";

    const fileName =
      `${crypto.randomUUID()}.${extension}`;

    const filePath =
      `content/${fileName}`;

    const arrayBuffer =
      await file.arrayBuffer();

    const buffer =
      Buffer.from(arrayBuffer);

    const { error: uploadError } =
      await supabase.storage
        .from("article-images")
        .upload(
          filePath,
          buffer,
          {
            contentType: file.type,
            cacheControl: "31536000",
            upsert: false,
          }
        );

    if (uploadError) {
      console.error(
        "Article content image upload error:",
        uploadError
      );

      return NextResponse.json(
        {
          error:
            uploadError.message ||
            "Image upload failed.",
        },
        {
          status: 500,
        }
      );
    }

    const { data } =
      supabase.storage
        .from("article-images")
        .getPublicUrl(filePath);

    return NextResponse.json({
      ok: true,
      url: data.publicUrl,
    });
  } catch (error) {
    console.error(
      "Article image API error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unexpected image upload error.",
      },
      {
        status: 500,
      }
    );
  }
}