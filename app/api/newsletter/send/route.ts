import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    // --------------------------------------------------
    // 1. Authorization check
    // --------------------------------------------------
    const authHeader = request.headers.get("authorization");
    const secret = process.env.NEWSLETTER_CRON_SECRET;

    if (!secret || authHeader !== `Bearer ${secret}`) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // --------------------------------------------------
    // 2. Environment variables check
    // --------------------------------------------------
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    const brevoApiKey = process.env.BREVO_API_KEY;
    const fromEmail = process.env.NEWSLETTER_FROM;
    const fromName =
      process.env.NEWSLETTER_FROM_NAME || "The Next Angle";

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        {
          success: false,
          error: "Supabase environment variables are missing.",
        },
        { status: 500 }
      );
    }

    if (!brevoApiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "BREVO_API_KEY is missing.",
        },
        { status: 500 }
      );
    }

    if (!fromEmail) {
      return NextResponse.json(
        {
          success: false,
          error: "NEWSLETTER_FROM is missing.",
        },
        { status: 500 }
      );
    }

    // --------------------------------------------------
    // 3. Supabase client
    // --------------------------------------------------
    const supabase = createClient(
      supabaseUrl,
      supabaseServiceKey
    );

    // --------------------------------------------------
    // 4. Fetch active subscribers
    // --------------------------------------------------
    const { data: subscribers, error: subscriberError } =
      await supabase
        .from("newsletter_subscribers")
        .select("id, email, is_active")
        .eq("is_active", true);

    console.log("SUBSCRIBERS:", subscribers);
    console.log("SUBSCRIBER ERROR:", subscriberError);

    if (subscriberError) {
      return NextResponse.json(
        {
          success: false,
          error: subscriberError.message,
          details: subscriberError.details,
          hint: subscriberError.hint,
        },
        { status: 500 }
      );
    }

    if (!subscribers || subscribers.length === 0) {
      return NextResponse.json({
        success: true,
        totalSubscribers: 0,
        sentCount: 0,
        failedCount: 0,
        failedEmails: [],
        message: "No active subscribers found.",
      });
    }

    // --------------------------------------------------
    // 5. Send newsletter through Brevo
    // --------------------------------------------------
    let sentCount = 0;

    const failedEmails: Array<{
      email: string;
      error: string;
    }> = [];

    for (const subscriber of subscribers) {
      try {
        const brevoResponse = await fetch(
          "https://api.brevo.com/v3/smtp/email",
          {
            method: "POST",
            headers: {
              accept: "application/json",
              "api-key": brevoApiKey,
              "content-type": "application/json",
            },
            body: JSON.stringify({
              sender: {
                name: fromName,
                email: fromEmail,
              },

              to: [
                {
                  email: subscriber.email,
                },
              ],

              subject:
                "The Next Angle — Latest News & Updates",

            htmlContent : `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>The Next Angle Newsletter</title>
                </head>

                <body style="margin:0; padding:0; background:#eeeeee; font-family:Arial, Helvetica, sans-serif;">

                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eeeeee;">
                    <tr>
                    <td align="center" style="padding:24px 10px;">

                        <table
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                        style="max-width:680px; background:#ffffff;"
                        >

                        <!-- Top Black Bar -->
                        <tr>
                            <td
                            style="
                                background:#080808;
                                color:#ffffff;
                                padding:12px 24px;
                                font-size:11px;
                                font-weight:bold;
                                letter-spacing:1.5px;
                                text-align:center;
                            "
                            >
                            INDEPENDENT IDEAS. DIFFERENT PERSPECTIVES.
                            </td>
                        </tr>

                        <!-- Header -->
                        <tr>
                            <td style="padding:28px 30px 22px; border-bottom:1px solid #dddddd;">

                            <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                <td align="left" valign="middle">

                                    <a
                                    href="https://thenextangle.vercel.app"
                                    style="text-decoration:none;"
                                    >
                                    <img
                                        src="https://thenextangle.vercel.app/logo/logo.png"
                                        alt="The Next Angle"
                                        width="175"
                                        style="display:block; width:175px; max-width:100%; height:auto;"
                                    />
                                    </a>

                                </td>

                                <td align="right" valign="middle">
                                    <div
                                    style="
                                        font-size:13px;
                                        font-weight:bold;
                                        letter-spacing:1px;
                                        color:#111111;
                                    "
                                    >
                                    THE NEWSLETTER
                                    </div>

                                    <div
                                    style="
                                        margin-top:6px;
                                        font-size:11px;
                                        letter-spacing:1px;
                                        color:#777777;
                                    "
                                    >
                                    NEWS. IDEAS. PERSPECTIVES.
                                    </div>
                                </td>
                                </tr>
                            </table>

                            </td>
                        </tr>

                        <!-- Navigation -->
                        <tr>
                            <td
                            style="
                                padding:15px 24px;
                                border-bottom:1px solid #dddddd;
                                text-align:center;
                            "
                            >
                            <a
                                href="https://thenextangle.vercel.app"
                                style="
                                color:#333333;
                                text-decoration:none;
                                font-size:12px;
                                letter-spacing:1.5px;
                                margin:0 12px;
                                "
                            >
                                LATEST
                            </a>

                            <a
                                href="https://thenextangle.vercel.app"
                                style="
                                color:#333333;
                                text-decoration:none;
                                font-size:12px;
                                letter-spacing:1.5px;
                                margin:0 12px;
                                "
                            >
                                TRENDING
                            </a>

                            <a
                                href="https://thenextangle.vercel.app"
                                style="
                                color:#333333;
                                text-decoration:none;
                                font-size:12px;
                                letter-spacing:1.5px;
                                margin:0 12px;
                                "
                            >
                                THE DAILY
                            </a>
                            </td>
                        </tr>

                        <!-- Intro -->
                        <tr>
                            <td style="padding:35px 30px 20px;">

                            <div
                                style="
                                color:#ef1b2d;
                                font-size:12px;
                                font-weight:bold;
                                letter-spacing:1.5px;
                                text-transform:uppercase;
                                margin-bottom:12px;
                                "
                            >
                                THE NEXT ANGLE DAILY
                            </div>

                            <h1
                                style="
                                margin:0;
                                color:#080808;
                                font-size:34px;
                                line-height:1.15;
                                font-weight:800;
                                "
                            >
                                Stories that give you<br />
                                a wider angle.
                            </h1>

                            <p
                                style="
                                margin:18px 0 0;
                                color:#666666;
                                font-size:16px;
                                line-height:1.7;
                                "
                            >
                                Important updates, meaningful stories and fresh perspectives
                                delivered straight to your inbox.
                            </p>

                            </td>
                        </tr>

                        <!-- Featured Article -->
                        <tr>
                            <td style="padding:10px 30px 30px;">

                            <table
                                width="100%"
                                cellpadding="0"
                                cellspacing="0"
                                border="0"
                                style="border-top:4px solid #111111;"
                            >
                                <tr>
                                <td style="padding-top:22px;">

                                    <div
                                    style="
                                        color:#ef1b2d;
                                        font-size:12px;
                                        font-weight:bold;
                                        letter-spacing:1.2px;
                                        text-transform:uppercase;
                                    "
                                    >
                                    FEATURED STORY
                                    </div>

                                    <h2
                                    style="
                                        margin:10px 0;
                                        color:#111111;
                                        font-size:26px;
                                        line-height:1.25;
                                    "
                                    >
                                    Your latest important story headline goes here
                                    </h2>

                                    <p
                                    style="
                                        margin:0 0 20px;
                                        color:#666666;
                                        font-size:15px;
                                        line-height:1.7;
                                    "
                                    >
                                    A short and engaging summary of your featured article
                                    will appear here.
                                    </p>

                                    <a
                                    href="https://thenextangle.vercel.app"
                                    style="
                                        display:inline-block;
                                        background:#ef1b2d;
                                        color:#ffffff;
                                        text-decoration:none;
                                        padding:13px 20px;
                                        font-size:13px;
                                        font-weight:bold;
                                    "
                                    >
                                    READ FULL STORY →
                                    </a>

                                </td>
                                </tr>
                            </table>

                            </td>
                        </tr>

                        <!-- Section Heading -->
                        <tr>
                            <td style="padding:0 30px 20px;">

                            <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                <td width="35" valign="middle">
                                    <div style="height:4px; background:#ef1b2d;"></div>
                                </td>

                                <td style="padding-left:12px;">
                                    <div
                                    style="
                                        color:#111111;
                                        font-size:17px;
                                        font-weight:bold;
                                        letter-spacing:1.5px;
                                    "
                                    >
                                    TOP STORIES TODAY
                                    </div>
                                </td>
                                </tr>
                            </table>

                            </td>
                        </tr>

                        <!-- Story 1 -->
                        <tr>
                            <td style="padding:0 30px 24px;">

                            <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                <td width="100" valign="top">
                                    <div
                                    style="
                                        width:85px;
                                        height:85px;
                                        background:#eeeeee;
                                        text-align:center;
                                        padding-top:15px;
                                        box-sizing:border-box;
                                        color:#111111;
                                        font-size:12px;
                                        font-weight:bold;
                                    "
                                    >
                                    STORY<br />01
                                    </div>
                                </td>

                                <td valign="top" style="padding-left:15px;">
                                    <div
                                    style="
                                        color:#ef1b2d;
                                        font-size:11px;
                                        font-weight:bold;
                                        letter-spacing:1px;
                                        text-transform:uppercase;
                                    "
                                    >
                                    LATEST
                                    </div>

                                    <h3
                                    style="
                                        margin:6px 0;
                                        color:#111111;
                                        font-size:19px;
                                        line-height:1.3;
                                    "
                                    >
                                    Your first article headline goes here
                                    </h3>

                                    <a
                                    href="https://thenextangle.vercel.app"
                                    style="
                                        color:#111111;
                                        font-size:13px;
                                        font-weight:bold;
                                        text-decoration:underline;
                                    "
                                    >
                                    Read Story →
                                    </a>
                                </td>
                                </tr>
                            </table>

                            </td>
                        </tr>

                        <!-- Story 2 -->
                        <tr>
                            <td style="padding:0 30px 24px;">

                            <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                <td width="100" valign="top">
                                    <div
                                    style="
                                        width:85px;
                                        height:85px;
                                        background:#eeeeee;
                                        text-align:center;
                                        padding-top:15px;
                                        box-sizing:border-box;
                                        color:#111111;
                                        font-size:12px;
                                        font-weight:bold;
                                    "
                                    >
                                    STORY<br />02
                                    </div>
                                </td>

                                <td valign="top" style="padding-left:15px;">
                                    <div
                                    style="
                                        color:#ef1b2d;
                                        font-size:11px;
                                        font-weight:bold;
                                        letter-spacing:1px;
                                        text-transform:uppercase;
                                    "
                                    >
                                    TRENDING
                                    </div>

                                    <h3
                                    style="
                                        margin:6px 0;
                                        color:#111111;
                                        font-size:19px;
                                        line-height:1.3;
                                    "
                                    >
                                    Your second article headline goes here
                                    </h3>

                                    <a
                                    href="https://thenextangle.vercel.app"
                                    style="
                                        color:#111111;
                                        font-size:13px;
                                        font-weight:bold;
                                        text-decoration:underline;
                                    "
                                    >
                                    Read Story →
                                    </a>
                                </td>
                                </tr>
                            </table>

                            </td>
                        </tr>

                        <!-- Story 3 -->
                        <tr>
                            <td style="padding:0 30px 30px;">

                            <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                <td width="100" valign="top">
                                    <div
                                    style="
                                        width:85px;
                                        height:85px;
                                        background:#eeeeee;
                                        text-align:center;
                                        padding-top:15px;
                                        box-sizing:border-box;
                                        color:#111111;
                                        font-size:12px;
                                        font-weight:bold;
                                    "
                                    >
                                    STORY<br />03
                                    </div>
                                </td>

                                <td valign="top" style="padding-left:15px;">
                                    <div
                                    style="
                                        color:#ef1b2d;
                                        font-size:11px;
                                        font-weight:bold;
                                        letter-spacing:1px;
                                        text-transform:uppercase;
                                    "
                                    >
                                    INSIGHT
                                    </div>

                                    <h3
                                    style="
                                        margin:6px 0;
                                        color:#111111;
                                        font-size:19px;
                                        line-height:1.3;
                                    "
                                    >
                                    Your third article headline goes here
                                    </h3>

                                    <a
                                    href="https://thenextangle.vercel.app"
                                    style="
                                        color:#111111;
                                        font-size:13px;
                                        font-weight:bold;
                                        text-decoration:underline;
                                    "
                                    >
                                    Read Story →
                                    </a>
                                </td>
                                </tr>
                            </table>

                            </td>
                        </tr>

                        <!-- Quote Section -->
                        <tr>
                            <td
                            style="
                                background:#f5f5f5;
                                padding:28px 30px;
                                border-top:1px solid #dddddd;
                                border-bottom:1px solid #dddddd;
                            "
                            >

                            <div
                                style="
                                border-left:4px solid #ef1b2d;
                                padding-left:18px;
                                color:#222222;
                                font-size:20px;
                                line-height:1.5;
                                font-style:italic;
                                "
                            >
                                Same news. A wider angle.
                            </div>

                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td style="padding:30px; text-align:center;">

                            <img
                                src="https://thenextangle.vercel.app/logo.png"
                                alt="The Next Angle"
                                width="145"
                                style="display:inline-block; width:145px; height:auto;"
                            />

                            <p
                                style="
                                margin:18px 0 12px;
                                color:#666666;
                                font-size:12px;
                                line-height:1.7;
                                "
                            >
                                You are receiving this email because you subscribed
                                to The Next Angle newsletter.
                            </p>

                            <p style="margin:0 0 12px;">
                                <a
                                href="https://thenextangle.vercel.app"
                                style="color:#111111; font-size:12px; text-decoration:none;"
                                >
                                Website
                                </a>

                                &nbsp; | &nbsp;

                                <a
                                href="mailto:hello.thenextangle@gmail.com"
                                style="color:#111111; font-size:12px; text-decoration:none;"
                                >
                                Contact
                                </a>

                                &nbsp; | &nbsp;

                                <a
                                href="{{ unsubscribe }}"
                                style="color:#ef1b2d; font-size:12px; text-decoration:underline;"
                                >
                                Unsubscribe
                                </a>
                            </p>

                            <p
                                style="
                                margin:0;
                                color:#999999;
                                font-size:11px;
                                "
                            >
                                © The Next Angle. All rights reserved.
                            </p>

                            </td>
                        </tr>

                        </table>

                    </td>
                    </tr>
                </table>

                </body>
                </html>
`
            }),
          }
        );

        const brevoResult = await brevoResponse.json();

        if (!brevoResponse.ok) {
          console.error(
            "BREVO ERROR:",
            subscriber.email,
            brevoResult
          );

          failedEmails.push({
            email: subscriber.email,
            error:
              brevoResult?.message ||
              JSON.stringify(brevoResult),
          });
        } else {
          console.log(
            "EMAIL SENT:",
            subscriber.email,
            brevoResult
          );

          sentCount++;
        }
      } catch (emailError) {
        console.error(
          "EMAIL SEND FAILED:",
          subscriber.email,
          emailError
        );

        failedEmails.push({
          email: subscriber.email,
          error:
            emailError instanceof Error
              ? emailError.message
              : String(emailError),
        });
      }
    }

    // --------------------------------------------------
    // 6. Final response
    // --------------------------------------------------
    return NextResponse.json({
      success: failedEmails.length === 0,
      totalSubscribers: subscribers.length,
      sentCount,
      failedCount: failedEmails.length,
      failedEmails,
      message: `Newsletter sent to ${sentCount} subscribers.`,
    });
  } catch (error) {
    console.error("NEWSLETTER API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}