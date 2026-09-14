import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = body?.email?.trim().toLowerCase();
    const consent = body?.consent;

    if (!email || !consent) {
      return NextResponse.json(
        {
          error: "Email and consent are required.",
        },
        {
          status: 400,
        }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          error: "Please enter a valid email address.",
        },
        {
          status: 400,
        }
      );
    }

    const supabase = await createClient();

    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({
        email,
        consent: true,
      });

    if (error) {
      // Duplicate email
      if (error.code === "23505") {
        return NextResponse.json(
          {
            error: "This email is already subscribed.",
          },
          {
            status: 409,
          }
        );
      }

      console.error("Newsletter subscription error:", error);

      return NextResponse.json(
        {
          error: "Unable to subscribe right now.",
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Successfully subscribed.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Newsletter API error:", error);

    return NextResponse.json(
      {
        error: "Invalid request.",
      },
      {
        status: 400,
      }
    );
  }
}