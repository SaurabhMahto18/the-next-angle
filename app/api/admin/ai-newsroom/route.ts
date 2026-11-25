
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedModes = new Set([
  "draft",
  "rewrite",
  "headlines",
  "seo",
  "summary",
  "social",
  "claims",
  "translate",
  "push",
  "explainer",
]);

const MAX_INPUT_LENGTH = 30000;
const MAX_SOURCE_URL_LENGTH = 5000;

function buildPrompt(
  mode: string,
  input: string,
  sourceUrls: string,
  language: string,
  tone: string
) {
  const common = `
You are the editorial assistant for The Next Angle, an independent digital news publication.

OUTPUT LANGUAGE: ${language}
EDITORIAL TONE: ${tone}

NON-NEGOTIABLE ACCURACY RULES:

- Use only facts supported by the supplied material.
- Never invent names, dates, numbers, quotes, events, statistics or sources.
- If information is missing or uncertain, clearly mark it [NEEDS VERIFICATION].
- Do not present allegations as established facts.
- Preserve attribution and distinguish fact, allegation, opinion and analysis.
- Do not sensationalise, speculate or create misleading headlines.
- Do not claim to have opened, read or verified source URLs.
- Source URLs are references supplied by the editor only.
- Preserve exact spellings of names and all supplied figures unless clearly instructed otherwise.
- Do not create fabricated quotations.
- Do not silently remove important qualifications or context.
- Return plain text, not markdown code fences.
`;

  const tasks: Record<string, string> = {
    draft: `
Create a complete newsroom working draft suitable for transfer into The Next Angle's article editor.

IMPORTANT: Your output MUST follow the exact field structure below. Do not rename, remove, reorder or merge these field labels.

TITLE:
Write one accurate, reader-friendly headline.

SUBTITLE:
Write a short supporting headline. If not appropriate, write nothing after the label.

EXCERPT:
Write a concise article summary suitable for a story card.

SEO_TITLE:
Write an SEO title, ideally under 60 characters.

SEO_DESCRIPTION:
Write a search description, ideally under 160 characters.

ARTICLE_BODY:
Write the complete article body below this label.

Use a strong factual lead and logically ordered paragraphs.
Use meaningful section headings when appropriate.
Preserve supplied quotes and attribution exactly.
Include relevant context only when supported by the supplied material.
Mark uncertain claims with [NEEDS VERIFICATION].

END_ARTICLE_BODY

EDITOR_CHECKLIST:
List specific facts, claims, names, figures, dates and quotations that an editor should verify before publication.

STRICT OUTPUT REQUIREMENTS:
- Always include all seven labels exactly as shown.
- Put each field label on its own line.
- Do not put the title or field values on the same line as another field label.
- ARTICLE_BODY must contain the complete story, not an outline.
- END_ARTICLE_BODY must appear on its own line after the complete article.
- Do not include the editor checklist inside ARTICLE_BODY.
- Do not add commentary before TITLE or after EDITOR_CHECKLIST.
- Never invent missing information to make the story appear complete.
`,

    rewrite: `
Rewrite the supplied story for clarity, grammar, structure and readability.

Preserve meaning, facts, quotes and attribution.
Do not add new facts.

After the rewritten story, list ambiguous or unsupported claims separately.
`,

    headlines: `
Generate 10 accurate headline options with varied framing:

- Straight news
- Explanatory
- Reader-focused

Avoid clickbait and unsupported certainty.

Recommend the strongest three and explain briefly why each is suitable.
`,

    seo: `
Create an SEO package containing:

1. SEO title (maximum approximately 60 characters).
2. Meta description (maximum approximately 160 characters).
3. URL slug.
4. Eight relevant keywords.
5. Social preview description.
6. Suggested internal-link topics.

Do not keyword-stuff.
Do not invent facts.
`,

    summary: `
Summarise the supplied story using these sections:

1. One-line brief.
2. Three to five key points.
3. What is confirmed.
4. What remains unclear.
5. What readers should watch next.

Use no information beyond the supplied material.
`,

    social: `
Create accurate platform-specific copy for:

1. WhatsApp.
2. X.
3. Instagram.

For each platform provide:
- A short caption.
- A slightly longer caption.
- Suitable hashtags where relevant.

Distinguish confirmed facts from claims.
Do not use clickbait.
`,

    claims: `
Extract each key factual claim.

For each claim provide:

1. Exact claim wording.
2. Evidence required.
3. Primary-source types to consult.
4. Missing context.
5. Verification priority.

Do not label claims true or false because independent verification has not been performed.
`,

    translate: `
Translate the supplied material into the requested language.

Preserve:
- Meaning.
- Names.
- Places.
- Dates.
- Numbers.
- Quotations.
- Attribution.

Do not summarise or add information.
Flag phrases that do not translate cleanly.
`,

    push: `
Write five push-notification options.

Each option must have:
- A concise title.
- A factual message.
- A useful reader hook.

Avoid clickbait.
Do not imply urgency unsupported by the supplied material.
Keep messages under 140 characters where possible.
`,

    explainer: `
Turn the supplied material into a clear explainer for general readers.

Use these sections:

1. What happened?
2. Why does it matter?
3. What is known?
4. What is not yet clear?
5. Key terms, if present in the source.
6. What happens next?

Do not fill gaps with invented context.
`,
  };

  return `
${common}

TASK:
${tasks[mode]}

EDITOR'S MATERIAL:
${input}

SOURCE URLS PROVIDED BY EDITOR:
${sourceUrls || "None supplied"}

FINAL INSTRUCTION:
Follow the selected task exactly.
Accuracy is more important than completeness.
Never fabricate information.
`;
}

export async function POST(request: Request) {
  try {
    /* --------------------------------
       AUTHENTICATION
    --------------------------------- */

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          error:
            "Please sign in to use the newsroom assistant.",
        },
        { status: 401 }
      );
    }

    /* --------------------------------
       ADMIN AUTHORIZATION
    --------------------------------- */

    const adminEmails = (
      process.env.ADMIN_EMAILS || ""
    )
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    const appRole = user.app_metadata?.role;
    const appRoles = user.app_metadata?.roles;

    const hasAdminRole =
      appRole === "admin" ||
      (
        Array.isArray(appRoles) &&
        appRoles.includes("admin")
      );

    const isAllowlisted = Boolean(
      user.email &&
      adminEmails.includes(user.email.toLowerCase())
    );

    if (!hasAdminRole && !isAllowlisted) {
      return NextResponse.json(
        {
          error:
            "Admin access is required. Configure ADMIN_EMAILS or an admin role in Supabase app metadata.",
        },
        { status: 403 }
      );
    }

    /* --------------------------------
       REQUEST VALIDATION
    --------------------------------- */

    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const mode = body.mode;
    const input = body.input;

    const sourceUrls =
      body.sourceUrls === undefined
        ? ""
        : body.sourceUrls;

    const language =
      body.language === undefined
        ? "English"
        : body.language;

    const tone =
      body.tone === undefined
        ? "Neutral newsroom"
        : body.tone;

    if (
      typeof mode !== "string" ||
      !allowedModes.has(mode)
    ) {
      return NextResponse.json(
        { error: "Please select a valid AI tool." },
        { status: 400 }
      );
    }

    if (
      typeof input !== "string" ||
      !input.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide reporting notes or story material.",
        },
        { status: 400 }
      );
    }

    if (
      typeof sourceUrls !== "string" ||
      typeof language !== "string" ||
      typeof tone !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid request parameters." },
        { status: 400 }
      );
    }

    if (
      input.length > MAX_INPUT_LENGTH ||
      sourceUrls.length > MAX_SOURCE_URL_LENGTH
    ) {
      return NextResponse.json(
        {
          error:
            "Input is too long. Please shorten the story material or source URLs.",
        },
        { status: 413 }
      );
    }

    if (
      language.length > 50 ||
      tone.length > 100
    ) {
      return NextResponse.json(
        {
          error:
            "Language or editorial tone value is too long.",
        },
        { status: 400 }
      );
    }

    /* --------------------------------
       GROQ CONFIGURATION
    --------------------------------- */

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GROQ_API_KEY is not configured on the server.",
        },
        { status: 503 }
      );
    }

    const model =
      process.env.GROQ_MODEL ||
      "openai/gpt-oss-20b";

    /* --------------------------------
       AI REQUEST
    --------------------------------- */

    const prompt = buildPrompt(
      mode,
      input.trim(),
      sourceUrls.trim(),
      language.trim(),
      tone.trim()
    );

    const aiResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
          max_tokens: 3000,
          temperature: 0.35,
        }),
        signal: AbortSignal.timeout(60000),
      }
    );

    /* --------------------------------
       PROVIDER RESPONSE
    --------------------------------- */

    let data: {
      choices?: {
        message?: {
          content?: string | null;
        };
      }[];
      error?: {
        message?: string;
      };
    };

    try {
      data = await aiResponse.json();
    } catch {
      return NextResponse.json(
        {
          error:
            "The AI provider returned an invalid response.",
        },
        { status: 502 }
      );
    }

    if (!aiResponse.ok) {
      console.error(
        "Groq newsroom request failed:",
        data
      );

      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            "The AI provider could not complete the request.",
        },
        {
          status:
            aiResponse.status === 429
              ? 429
              : 502,
        }
      );
    }

    /* --------------------------------
       EXTRACT RESULT
    --------------------------------- */

    const result =
      data?.choices?.[0]?.message?.content?.trim() ||
      "";

    if (!result) {
      return NextResponse.json(
        {
          error:
            "The AI response was empty. Please try again.",
        },
        { status: 502 }
      );
    }

    /* --------------------------------
       RETURN RESULT
    --------------------------------- */

    return NextResponse.json({
      success: true,
      result,
      model,
      mode,
    });

  } catch (error) {
    console.error(
      "AI newsroom route error:",
      error
    );

    if (
      error instanceof Error &&
      error.name === "TimeoutError"
    ) {
      return NextResponse.json(
        {
          error:
            "The AI request timed out. Please try again.",
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Unable to process the AI request right now.",
      },
      { status: 500 }
    );
  }
}
