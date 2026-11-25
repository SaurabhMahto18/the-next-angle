
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function verifyEpaperAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      ),
    };
  }

  const allowedEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  const userEmail = user.email?.trim().toLowerCase();

  if (!userEmail || !allowedEmails.includes(userEmail)) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      ),
    };
  }

  return {
    authorized: true as const,
    user,
  };
}
