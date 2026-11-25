
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  FileText,
  Languages,
  Lightbulb,
  Loader2,
  Search,
  SearchCheck,
  Sparkles,
  WandSparkles,
  Zap,
  RotateCcw,
  Link2,
  Newspaper,
  ShieldCheck,
  PenLine,
  Send,
  X,
} from "lucide-react";

/* =========================================
   TYPES
========================================= */

type ToolMode =
  | "draft"
  | "rewrite"
  | "headlines"
  | "seo"
  | "summary"
  | "social"
  | "claims"
  | "translate"
  | "push"
  | "explainer";

type Tool = {
  id: ToolMode;
  label: string;
  short: string;
  description: string;
  group: string;
  icon: typeof Sparkles;
  prompt: string;
};

type OutputTab = "result" | "preview";

/* =========================================
   TOOLS
========================================= */

const tools: Tool[] = [
  {
    id: "draft",
    label: "News Article Writer",
    short: "Full article",
    description:
      "Turn reporting notes, verified facts and source material into a structured newsroom article.",
    group: "Create",
    icon: FileText,
    prompt:
      "Paste your reporting notes, verified facts, interview excerpts and background information. Include all important details for the article.",
  },
  {
    id: "rewrite",
    label: "Article Rewriter",
    short: "Improve story",
    description:
      "Improve structure, readability, grammar and clarity while preserving the original facts.",
    group: "Create",
    icon: WandSparkles,
    prompt:
      "Paste the article you want to improve. Include any editorial instructions or areas that need attention.",
  },
  {
    id: "headlines",
    label: "Headline Generator",
    short: "Headline ideas",
    description:
      "Generate multiple accurate headline options with different editorial angles.",
    group: "Create",
    icon: Lightbulb,
    prompt:
      "Paste the complete story or a summary. The tool will suggest accurate headline options.",
  },
  {
    id: "explainer",
    label: "News Explainer",
    short: "Deep explanation",
    description:
      "Break down complex news with context, background, timelines and clear explanations.",
    group: "Create",
    icon: SearchCheck,
    prompt:
      "Describe the topic or issue. Include relevant facts, background and questions that the explainer should answer.",
  },
  {
    id: "summary",
    label: "News Summarizer",
    short: "Quick summary",
    description:
      "Convert long stories into concise summaries, key points and reader takeaways.",
    group: "Optimize",
    icon: FileText,
    prompt:
      "Paste the article or reporting material you want summarized.",
  },
  {
    id: "seo",
    label: "SEO Content Studio",
    short: "Search optimization",
    description:
      "Prepare SEO titles, meta descriptions, slugs and keyword suggestions.",
    group: "Optimize",
    icon: Zap,
    prompt:
      "Paste your article or story topic. Include the target audience or search intent if known.",
  },
  {
    id: "social",
    label: "Social Media Writer",
    short: "Social content",
    description:
      "Create platform-specific content for WhatsApp, X and Instagram.",
    group: "Optimize",
    icon: Copy,
    prompt:
      "Paste your article or story summary. Mention any specific social platform requirements.",
  },
  {
    id: "push",
    label: "Breaking News Alert",
    short: "Push notification",
    description:
      "Write concise breaking news notifications with a clear and factual message.",
    group: "Optimize",
    icon: Zap,
    prompt:
      "Paste the verified breaking news details. Include the most important confirmed information.",
  },
  {
    id: "translate",
    label: "News Translator",
    short: "Language translation",
    description:
      "Translate newsroom content while preserving names, figures, quotes and attribution.",
    group: "Review",
    icon: Languages,
    prompt:
      "Paste the content you want translated. Select the output language below.",
  },
  {
    id: "claims",
    label: "Fact & Claim Review",
    short: "Verification checklist",
    description:
      "Identify factual claims, potential gaps and evidence an editor should verify.",
    group: "Review",
    icon: ShieldCheck,
    prompt:
      "Paste the article or claims you want reviewed. Include source material where available.",
  },
];

const groups = ["Create", "Optimize", "Review"];

const languages = [
  "English",
  "Hindi",
  "Hinglish",
];

const tones = [
  "Neutral newsroom",
  "Explainer",
  "Concise and factual",
  "Feature journalism",
  "Business reporting",
];

/* =========================================
   HELPERS
========================================= */

function extractField(
  text: string,
  label: string,
  nextLabels: string[]
) {
  const escapedLabel = label.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const escapedNextLabels = nextLabels.map((item) =>
    item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  const nextPattern = escapedNextLabels.length
    ? `(?=^(?:${escapedNextLabels.join("|")}):|\\s*$)`
    : "$";

  const regex = new RegExp(
    `^${escapedLabel}:\\s*([\\s\\S]*?)${nextPattern}`,
    "im"
  );

  return text.match(regex)?.[1]?.trim() || "";
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/* =========================================
   MAIN COMPONENT
========================================= */

export default function AdminAIStudio() {
  const router = useRouter();

  const [mode, setMode] = useState<ToolMode>("draft");

  const [input, setInput] = useState("");
  const [sourceUrls, setSourceUrls] = useState("");

  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("Neutral newsroom");

  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [transferring, setTransferring] = useState(false);

  const [outputTab, setOutputTab] =
    useState<OutputTab>("result");

  const selectedTool = useMemo(
    () => tools.find((tool) => tool.id === mode)!,
    [mode]
  );

  const SelectedIcon = selectedTool.icon;

  const inputWordCount = useMemo(() => {
    return input.trim()
      ? input.trim().split(/\s+/).length
      : 0;
  }, [input]);

  const resultWordCount = useMemo(() => {
    return result.trim()
      ? result.trim().split(/\s+/).length
      : 0;
  }, [result]);

  /* =========================================
     GENERATE AI OUTPUT
  ========================================= */

  async function generate() {
    if (!input.trim()) {
      setError(
        "Add your reporting notes or story material before generating."
      );
      return;
    }

    setLoading(true);
    setError("");
    setResult("");
    setCopied(false);
    setOutputTab("result");

    try {
      const response = await fetch(
        "/api/admin/ai-newsroom",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mode,
            input: input.trim(),
            sourceUrls: sourceUrls.trim(),
            language,
            tone,
          }),
        }
      );

      const payload = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          payload.error ||
            "AI request failed. Please try again."
        );
      }

      if (typeof payload.result !== "string" || !payload.result.trim()) {
        throw new Error(
          "The AI returned an empty result. Please try again."
        );
      }

      setResult(payload.result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating the output."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =========================================
     TRANSFER TO NEW ARTICLE
  ========================================= */

  function useInNewArticle() {
    if (!result.trim()) {
      setError("Generate an article before transferring it.");
      return;
    }

    if (mode !== "draft") {
      setError(
        "Use News Article Writer to transfer a complete article into the New Article form."
      );
      return;
    }

    setTransferring(true);
    setError("");

    try {
      const title =
        extractField(result, "TITLE", [
          "SUBTITLE",
          "EXCERPT",
          "SEO_TITLE",
          "SEO_DESCRIPTION",
          "ARTICLE_BODY",
        ]) ||
        input.trim().split("\n")[0].slice(0, 120) ||
        "AI-assisted article";

      const subtitle = extractField(result, "SUBTITLE", [
        "EXCERPT",
        "SEO_TITLE",
        "SEO_DESCRIPTION",
        "ARTICLE_BODY",
      ]);

      const excerpt = extractField(result, "EXCERPT", [
        "SEO_TITLE",
        "SEO_DESCRIPTION",
        "ARTICLE_BODY",
      ]);

      const seoTitle = extractField(result, "SEO_TITLE", [
        "SEO_DESCRIPTION",
        "ARTICLE_BODY",
      ]);

      const seoDescription = extractField(
        result,
        "SEO_DESCRIPTION",
        ["ARTICLE_BODY"]
      );

      const bodyMatch = result.match(
        /^ARTICLE_BODY:\s*([\s\S]*?)(?:^END_ARTICLE_BODY\s*$|$)/im
      );

      const content =
        bodyMatch?.[1]?.trim() ||
        extractField(result, "ARTICLE BODY", [
          "EDITOR_CHECKLIST",
          "EDITOR'S CHECKLIST",
        ]) ||
        result.trim();

      const draft = {
        title,
        slug: makeSlug(title),
        subtitle,
        excerpt,
        content,
        seoTitle,
        seoDescription,
        createdAt: new Date().toISOString(),
      };

      sessionStorage.setItem(
        "tna-ai-article-draft",
        JSON.stringify(draft)
      );

      router.push(
        "/admin/articles/new/standard?from=ai"
      );
    } catch (err) {
      console.error("AI article transfer error:", err);

      setError(
        "Could not transfer this draft. Please copy the output and try again."
      );

      setTransferring(false);
    }
  }

  /* =========================================
     COPY RESULT
  ========================================= */

  async function copyResult() {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError(
        "Clipboard access failed. Select and copy the result manually."
      );
    }
  }

  /* =========================================
     RESET WORKSPACE
  ========================================= */

  function resetWorkspace() {
    if (loading || transferring) return;

    setInput("");
    setSourceUrls("");
    setResult("");
    setError("");
    setCopied(false);
    setOutputTab("result");
  }

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-12">

      {/* =====================================
          HERO
      ====================================== */}

      <section className="relative overflow-hidden border border-[#28282A] bg-[#101114] text-white">

        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 border border-white/[0.08]" />

        <div className="pointer-events-none absolute right-20 top-0 h-full w-px bg-white/[0.06]" />

        <div className="relative grid gap-7 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[1fr_auto] lg:items-end">

          <div>
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#F07878]">
              <Sparkles size={14} />
              The Next Angle / Editorial Intelligence
            </p>

            <h1 className="mt-4 text-3xl font-black leading-[1.02] tracking-[-0.055em] sm:text-5xl">
              AI Newsroom
              <span className="text-[#D52B2B]">
                {" "}Studio.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-xs leading-6 text-white/55 sm:text-sm">
              Your editorial workspace to research,
              create, refine and prepare news content.
              Keep editorial decisions and final publishing
              under human control.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white/65">
              <Bot size={15} className="text-[#F07878]" />
              AI Assisted
            </span>

            <span className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white/65">
              <ShieldCheck size={15} className="text-[#F07878]" />
              Editorial Review
            </span>

            <span className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white/65">
              <Newspaper size={15} className="text-[#F07878]" />
              Manual Publishing
            </span>
          </div>
        </div>

        <div className="relative grid grid-cols-3 border-t border-white/10">

          <div className="border-r border-white/10 px-4 py-4 sm:px-8">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
              AI Workflows
            </p>

            <p className="mt-1 text-2xl font-black">
              10
            </p>
          </div>

          <div className="border-r border-white/10 px-4 py-4 sm:px-8">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
              Workspace
            </p>

            <p className="mt-1 text-lg font-black sm:text-xl">
              Editorial
            </p>
          </div>

          <div className="px-4 py-4 sm:px-8">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
              Final Approval
            </p>

            <p className="mt-1 text-lg font-black sm:text-xl">
              Human
            </p>
          </div>
        </div>
      </section>

      {/* =====================================
          MAIN WORKSPACE
      ====================================== */}

      <div className="grid min-w-0 gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">

        {/* TOOL SIDEBAR */}

        <aside className="min-w-0 border border-[#E7E4DC] bg-white">

          <div className="border-b border-[#E7E4DC] px-5 py-5">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#D52B2B]">
              Workspace
            </p>

            <h2 className="mt-1 text-lg font-black tracking-tight text-[#17181B]">
              Select AI Tool
            </h2>

            <p className="mt-1 text-xs leading-5 text-black/45">
              Choose the workflow for your editorial task.
            </p>
          </div>

          <div className="space-y-4 p-3">

            {groups.map((group) => {
              const groupTools = tools.filter(
                (tool) => tool.group === group
              );

              return (
                <div key={group}>
                  <p className="px-2 pb-2 text-[9px] font-black uppercase tracking-[0.17em] text-[#AAA69C]">
                    {group}
                  </p>

                  <div className="space-y-1">
                    {groupTools.map((tool) => {
                      const Icon = tool.icon;
                      const active = mode === tool.id;

                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            setMode(tool.id);
                            setError("");
                            setCopied(false);
                          }}
                          className={`group flex w-full items-center gap-3 border p-3 text-left transition ${
                            active
                              ? "border-[#D52B2B] bg-[#FFF6F5]"
                              : "border-transparent hover:border-[#E7E4DC] hover:bg-[#FAF9F6]"
                          }`}
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center border transition ${
                              active
                                ? "border-[#D52B2B] bg-[#D52B2B] text-white"
                                : "border-[#E7E4DC] bg-white text-[#77766F] group-hover:border-[#D52B2B] group-hover:text-[#D52B2B]"
                            }`}
                          >
                            <Icon size={17} />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span
                              className={`block text-xs font-bold ${
                                active
                                  ? "text-[#B92127]"
                                  : "text-[#343434]"
                              }`}
                            >
                              {tool.label}
                            </span>

                            <span className="mt-1 block text-[10px] text-[#969187]">
                              {tool.short}
                            </span>
                          </span>

                          {active && (
                            <ArrowRight
                              size={15}
                              className="shrink-0 text-[#D52B2B]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[#E7E4DC] bg-[#FAF9F6] p-4">
            <div className="flex items-start gap-2">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-[#D52B2B]"
              />

              <p className="text-[10px] leading-5 text-black/50">
                AI output is a working draft. Verify facts
                and review the content before publication.
              </p>
            </div>
          </div>
        </aside>

        {/* EDITOR WORKSPACE */}

        <section className="min-w-0 border border-[#E7E4DC] bg-white">

          {/* TOOL HEADER */}

          <div className="flex flex-col justify-between gap-4 border-b border-[#E7E4DC] bg-[#FCFBF8] px-5 py-5 sm:flex-row sm:items-center sm:px-7">

            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#F1D4D1] bg-[#FFF6F5] text-[#D52B2B]">
                <SelectedIcon size={21} />
              </span>

              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#D52B2B]">
                  Selected Workflow
                </p>

                <h2 className="mt-1 truncate text-lg font-black tracking-tight text-[#17181B] sm:text-xl">
                  {selectedTool.label}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={resetWorkspace}
              disabled={loading || transferring}
              className="inline-flex min-h-10 items-center justify-center gap-2 self-start border border-[#E7E4DC] bg-white px-4 py-2 text-[9px] font-black uppercase tracking-[0.1em] text-[#77766F] transition hover:border-[#D52B2B] hover:text-[#D52B2B] disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto"
            >
              <RotateCcw size={14} />
              Clear Workspace
            </button>
          </div>

          <div className="space-y-6 p-5 sm:p-7">

            {/* TOOL DESCRIPTION */}

            <div className="border-l-[3px] border-[#D52B2B] bg-[#FAF9F6] px-4 py-4">
              <h3 className="text-sm font-bold text-[#24262B]">
                {selectedTool.description}
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#89857C]">
                Provide accurate reporting material. The
                output quality depends on the information
                supplied and the server-side AI workflow.
              </p>
            </div>

            {/* INPUT HEADER */}

            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ai-story-input"
                  className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#343434]"
                >
                  <PenLine size={15} className="text-[#D52B2B]" />
                  Reporting Notes / Story Material
                </label>

                <span className="text-[10px] tabular-nums text-[#AAA69C]">
                  {input.length.toLocaleString("en-IN")} / 30,000
                </span>
              </div>

              <textarea
                id="ai-story-input"
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                rows={11}
                maxLength={30000}
                placeholder={selectedTool.prompt}
                className="min-h-[240px] w-full resize-y border border-[#DCD9D0] bg-[#FCFBF8] p-4 text-sm leading-7 text-[#292929] outline-none transition placeholder:text-[#AAA69C] focus:border-[#D52B2B] sm:p-5"
              />

              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-[10px] text-black/40">
                  {inputWordCount} words
                </p>

                <button
                  type="button"
                  onClick={() => setInput("")}
                  disabled={!input || loading}
                  className="text-[10px] font-bold text-black/40 transition hover:text-[#D52B2B] disabled:opacity-30"
                >
                  Clear input
                </button>
              </div>
            </div>

            {/* LANGUAGE AND TONE */}

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="ai-language"
                  className="mb-2 block text-[10px] font-black uppercase tracking-[0.12em] text-[#77766F]"
                >
                  Output Language
                </label>

                <select
                  id="ai-language"
                  value={language}
                  onChange={(event) =>
                    setLanguage(event.target.value)
                  }
                  className={inputClass}
                >
                  {languages.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ai-tone"
                  className="mb-2 block text-[10px] font-black uppercase tracking-[0.12em] text-[#77766F]"
                >
                  Editorial Style
                </label>

                <select
                  id="ai-tone"
                  value={tone}
                  onChange={(event) =>
                    setTone(event.target.value)
                  }
                  className={inputClass}
                >
                  {tones.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* SOURCE URLS */}

            <div>
              <label
                htmlFor="ai-source-urls"
                className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.12em] text-[#77766F]"
              >
                <Link2 size={14} className="text-[#D52B2B]" />
                Source References
                <span className="font-medium normal-case tracking-normal text-[#AAA69C]">
                  Optional
                </span>
              </label>

              <textarea
                id="ai-source-urls"
                value={sourceUrls}
                onChange={(event) =>
                  setSourceUrls(event.target.value)
                }
                rows={2}
                placeholder="Paste source URLs, separated by commas or new lines..."
                className="min-h-[76px] w-full resize-y border border-[#DCD9D0] bg-white px-4 py-3 text-xs leading-6 outline-none transition placeholder:text-[#AAA69C] focus:border-[#D52B2B]"
              />

              <p className="mt-2 text-[10px] leading-5 text-black/40">
                Source access and web research depend on the
                server-side API configuration. Always verify
                source details before publication.
              </p>
            </div>

            {/* GENERATE ACTION */}

            <div className="flex flex-col gap-4 border-t border-[#EEECE6] pt-5 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-start gap-2">
                <ShieldCheck
                  size={15}
                  className="mt-0.5 shrink-0 text-[#D52B2B]"
                />

                <p className="max-w-md text-[10px] leading-5 text-[#99958B]">
                  Do not submit confidential or unpublished
                  personal information unless you are
                  authorized to process it.
                </p>
              </div>

              <button
                type="button"
                onClick={generate}
                disabled={loading || !input.trim()}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#D52B2B] px-7 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-white transition hover:bg-[#A91F25] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                {loading ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Sparkles size={17} />
                )}

                {loading
                  ? "Generating..."
                  : "Generate with AI"}

                {!loading && <ArrowRight size={15} />}
              </button>
            </div>

            {/* ERROR */}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-xs leading-5 text-red-700"
              >
                <X size={16} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* LOADING STATE */}

            {loading && (
              <div className="border border-[#E7E4DC] bg-[#FCFBF8] p-5">
                <div className="flex items-center gap-3">
                  <Loader2
                    size={21}
                    className="animate-spin text-[#D52B2B]"
                  />

                  <div>
                    <p className="text-sm font-bold text-[#24262B]">
                      Preparing your editorial output
                    </p>

                    <p className="mt-1 text-xs text-black/40">
                      Processing your material. Please keep
                      this page open.
                    </p>
                  </div>
                </div>

                <div className="mt-5 h-1 overflow-hidden bg-[#E7E4DC]">
                  <div className="h-full w-1/2 animate-pulse bg-[#D52B2B]" />
                </div>
              </div>
            )}

            {/* GENERATED OUTPUT */}

            {result && (
              <section className="min-w-0 border border-[#D9D5CB]">

                {/* OUTPUT HEADER */}

                <div className="flex flex-col justify-between gap-4 border-b border-[#E7E4DC] bg-[#F7F6F2] px-4 py-4 sm:flex-row sm:items-center sm:px-5">

                  <div>
                    <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.13em] text-[#D52B2B]">
                      <CheckCircle2 size={15} />
                      Generated Output
                    </p>

                    <p className="mt-1 text-xs text-[#8A887F]">
                      Working copy · Review before publication
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">

                    <button
                      type="button"
                      onClick={copyResult}
                      className="inline-flex min-h-10 items-center justify-center gap-2 border border-[#DCD9D0] bg-white px-4 py-2 text-[9px] font-black uppercase tracking-[0.08em] transition hover:border-[#D52B2B]"
                    >
                      {copied ? (
                        <Check size={14} />
                      ) : (
                        <Clipboard size={14} />
                      )}

                      {copied ? "Copied" : "Copy Output"}
                    </button>

                    {mode === "draft" && (
                      <button
                        type="button"
                        onClick={useInNewArticle}
                        disabled={transferring}
                        className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#D52B2B] px-4 py-2 text-[9px] font-black uppercase tracking-[0.08em] text-white transition hover:bg-[#A91F25] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {transferring ? (
                          <Loader2
                            size={14}
                            className="animate-spin"
                          />
                        ) : (
                          <ArrowRight size={14} />
                        )}

                        {transferring
                          ? "Transferring..."
                          : "Fill New Article Form"}
                      </button>
                    )}
                  </div>
                </div>

                {/* OUTPUT TABS */}

                <div className="flex border-b border-[#E7E4DC] bg-white">
                  <button
                    type="button"
                    onClick={() => setOutputTab("result")}
                    className={`border-b-2 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.1em] ${
                      outputTab === "result"
                        ? "border-[#D52B2B] text-[#D52B2B]"
                        : "border-transparent text-black/40 hover:text-black"
                    }`}
                  >
                    Full Output
                  </button>

                  <button
                    type="button"
                    onClick={() => setOutputTab("preview")}
                    className={`border-b-2 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.1em] ${
                      outputTab === "preview"
                        ? "border-[#D52B2B] text-[#D52B2B]"
                        : "border-transparent text-black/40 hover:text-black"
                    }`}
                  >
                    Preview
                  </button>
                </div>

                {/* OUTPUT BODY */}

                <div className="p-4 sm:p-6">
                  {outputTab === "result" ? (
                    <pre className="max-h-[760px] min-h-[260px] overflow-auto whitespace-pre-wrap break-words font-sans text-xs leading-7 text-[#292929]">
                      {result}
                    </pre>
                  ) : (
                    <article className="max-h-[760px] min-h-[260px] overflow-auto whitespace-pre-wrap break-words text-sm leading-7 text-[#292929]">
                      {result}
                    </article>
                  )}
                </div>

                {/* OUTPUT FOOTER */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E4DC] bg-[#FAF9F6] px-4 py-3 sm:px-5">
                  <p className="text-[10px] text-black/40">
                    {resultWordCount.toLocaleString("en-IN")} words generated
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setResult("");
                      setCopied(false);
                      setOutputTab("result");
                    }}
                    className="inline-flex items-center gap-2 text-[10px] font-bold text-black/45 transition hover:text-[#D52B2B]"
                  >
                    <RotateCcw size={13} />
                    Remove Output
                  </button>
                </div>
              </section>
            )}

            {/* EDITORIAL DISCLAIMER */}

            <div className="flex items-start gap-3 border-t border-[#EEECE6] pt-5">
              <SearchCheck
                size={16}
                className="mt-0.5 shrink-0 text-[#D52B2B]"
              />

              <p className="text-[10px] leading-5 text-[#969187]">
                AI can make mistakes. Verify names, dates,
                figures, quotations, allegations and claims
                against reliable primary sources. This
                workspace does not automatically publish
                or save articles.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* =========================================
   SHARED INPUT STYLE
========================================= */

const inputClass =
  "h-12 w-full border border-[#DCD9D0] bg-white px-4 text-xs text-[#292929] outline-none transition focus:border-[#D52B2B]";
