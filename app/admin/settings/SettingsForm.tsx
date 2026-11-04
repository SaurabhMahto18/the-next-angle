
"use client";

import { useMemo, useState } from "react";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  Globe2,
  Image as ImageIcon,
  Loader2,
  Mail,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Settings = {
  id: string;
  site_name: string;
  tagline: string;
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  contact_email: string;
  newsletter_enabled: boolean;
};

type FormValues = {
  site_name: string;
  tagline: string;
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  contact_email: string;
  newsletter_enabled: boolean;
};

const inputClass =
  "mt-2 h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm font-medium text-[#0A0A0A] outline-none transition-colors placeholder:text-[#AAA] focus:border-[#F22B2B] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50";

const textareaClass =
  "mt-2 w-full resize-y border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-4 text-sm font-medium leading-6 text-[#0A0A0A] outline-none transition-colors placeholder:text-[#AAA] focus:border-[#F22B2B] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50";

function getInitialValues(settings: Settings): FormValues {
  return {
    site_name: settings.site_name ?? "",
    tagline: settings.tagline ?? "",
    seo_title: settings.seo_title ?? "",
    seo_description: settings.seo_description ?? "",
    og_image_url: settings.og_image_url ?? "",
    contact_email: settings.contact_email ?? "",
    newsletter_enabled: settings.newsletter_enabled ?? true,
  };
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export default function SettingsForm({
  settings,
}: {
  settings: Settings;
}) {
  const supabase = useMemo(() => createClient(), []);

  const [recordId, setRecordId] = useState(settings.id);

  const [siteName, setSiteName] = useState(settings.site_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [seoTitle, setSeoTitle] = useState(settings.seo_title);
  const [seoDescription, setSeoDescription] = useState(
    settings.seo_description
  );
  const [ogImageUrl, setOgImageUrl] = useState(settings.og_image_url);
  const [contactEmail, setContactEmail] = useState(
    settings.contact_email
  );
  const [newsletterEnabled, setNewsletterEnabled] = useState(
    settings.newsletter_enabled
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");

  const [savedValues, setSavedValues] = useState<FormValues>(() =>
    getInitialValues(settings)
  );

  const currentValues: FormValues = {
    site_name: siteName,
    tagline,
    seo_title: seoTitle,
    seo_description: seoDescription,
    og_image_url: ogImageUrl,
    contact_email: contactEmail,
    newsletter_enabled: newsletterEnabled,
  };

  const hasChanges = useMemo(() => {
    return JSON.stringify(currentValues) !== JSON.stringify(savedValues);
  }, [
    siteName,
    tagline,
    seoTitle,
    seoDescription,
    ogImageUrl,
    contactEmail,
    newsletterEnabled,
    savedValues,
  ]);

  const validImageUrl =
    ogImageUrl.trim() && isValidHttpUrl(ogImageUrl.trim())
      ? ogImageUrl.trim()
      : "";

  const seoTitleLength = seoTitle.length;
  const seoDescriptionLength = seoDescription.length;

  const seoTitleStatus =
    seoTitleLength === 0
      ? "Empty"
      : seoTitleLength <= 60
        ? "Good length"
        : "Consider shortening";

  const seoDescriptionStatus =
    seoDescriptionLength === 0
      ? "Empty"
      : seoDescriptionLength <= 160
        ? "Good length"
        : "Consider shortening";

  function clearFeedback() {
    setMessage("");
    setError("");
    setValidationError("");
  }

  function validateForm() {
    const cleanSiteName = siteName.trim();
    const cleanEmail = contactEmail.trim();
    const cleanImage = ogImageUrl.trim();

    if (!cleanSiteName) {
      return "Site name is required.";
    }

    if (cleanSiteName.length > 80) {
      return "Site name must be 80 characters or fewer.";
    }

    if (tagline.trim().length > 160) {
      return "Tagline must be 160 characters or fewer.";
    }

    if (cleanEmail && !isValidEmail(cleanEmail)) {
      return "Please enter a valid contact email address.";
    }

    if (cleanImage && !isValidHttpUrl(cleanImage)) {
      return "Please enter a valid HTTP or HTTPS image URL.";
    }

    return "";
  }

  function restoreSavedValues() {
    setSiteName(savedValues.site_name);
    setTagline(savedValues.tagline);
    setSeoTitle(savedValues.seo_title);
    setSeoDescription(savedValues.seo_description);
    setOgImageUrl(savedValues.og_image_url);
    setContactEmail(savedValues.contact_email);
    setNewsletterEnabled(savedValues.newsletter_enabled);

    clearFeedback();
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    clearFeedback();

    const validationMessage = validateForm();

    if (validationMessage) {
      setValidationError(validationMessage);
      return;
    }

    if (!hasChanges) {
      setMessage("Your settings are already up to date.");
      return;
    }

    setSaving(true);

    const payload = {
      site_name: siteName.trim(),
      tagline: tagline.trim(),
      seo_title: seoTitle.trim() || null,
      seo_description: seoDescription.trim() || null,
      og_image_url: ogImageUrl.trim() || null,
      contact_email: contactEmail.trim() || null,
      newsletter_enabled: newsletterEnabled,
      updated_at: new Date().toISOString(),
    };

    try {
      if (recordId) {
        const { error: saveError } = await supabase
          .from("site_settings")
          .update(payload)
          .eq("id", recordId);

        if (saveError) throw saveError;
      } else {
        const { data, error: saveError } = await supabase
          .from("site_settings")
          .insert(payload)
          .select("id")
          .single();

        if (saveError) throw saveError;

        if (!data?.id) {
          throw new Error(
            "Settings were saved, but the new record ID could not be retrieved. Please refresh and verify the database."
          );
        }

        // Retain the newly created ID so future saves update
        // the same row instead of inserting another row.
        setRecordId(data.id);
      }

      const nextSavedValues: FormValues = {
        site_name: payload.site_name,
        tagline: payload.tagline,
        seo_title: payload.seo_title ?? "",
        seo_description: payload.seo_description ?? "",
        og_image_url: payload.og_image_url ?? "",
        contact_email: payload.contact_email ?? "",
        newsletter_enabled: payload.newsletter_enabled,
      };

      setSavedValues(nextSavedValues);
      setMessage("Publication settings saved successfully.");
    } catch (saveError) {
      console.error("Settings save error:", saveError);

      setError(
        saveError instanceof Error
          ? saveError.message
          : "Something went wrong while saving settings."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-7">

      {/* TOP STATUS */}

      <div className="flex flex-col justify-between gap-3 border-b border-[#0A0A0A]/10 pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span
            className={`h-2 w-2 ${
              hasChanges ? "bg-[#F22B2B]" : "bg-[#16803C]"
            }`}
          />

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.16em]">
              {hasChanges ? "Unsaved Changes" : "All Changes Saved"}
            </p>

            <p className="mt-1 text-[10px] text-[#999]">
              {hasChanges
                ? "You have modifications waiting to be saved."
                : "Your current form matches the last saved settings."}
            </p>
          </div>
        </div>

        {hasChanges && (
          <button
            type="button"
            onClick={restoreSavedValues}
            disabled={saving}
            className="inline-flex w-fit items-center gap-2 text-[9px] font-black uppercase tracking-[0.12em] text-[#777] transition-colors hover:text-[#F22B2B] disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Changes
          </button>
        )}
      </div>

      {/* FEEDBACK */}

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-3 border-l-[3px] border-[#F22B2B] bg-[#F22B2B]/5 px-5 py-4"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F22B2B]" />

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
              Validation Required
            </p>

            <p className="mt-1 text-xs font-semibold leading-5 text-[#8A0000]">
              {validationError}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 border-l-[3px] border-[#F22B2B] bg-[#F22B2B]/5 px-5 py-4"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F22B2B]" />

          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
              Save Failed
            </p>

            <p className="mt-1 break-words text-xs font-semibold leading-5 text-[#8A0000]">
              {error}
            </p>
          </div>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 border-l-[3px] border-[#16803C] bg-[#16803C]/5 px-5 py-4"
        >
          <div className="flex h-5 w-5 shrink-0 items-center justify-center bg-[#16803C] text-white">
            <Check className="h-3 w-3" />
          </div>

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#16803C]">
              Success
            </p>

            <p className="mt-1 text-xs font-semibold text-[#25613B]">
              {message}
            </p>
          </div>
        </div>
      )}

      {/* 01 — IDENTITY */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <SectionHeader
          number="01"
          eyebrow="Identity"
          title="Publication Identity"
          description="Define the name and positioning readers see across your publication."
          icon={<Globe2 className="h-4 w-4" />}
        />

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-2 lg:p-8">
          <Field
            label="Site Name"
            required
            htmlFor="site-name"
            hint="Your primary publication name."
          >
            <input
              id="site-name"
              value={siteName}
              maxLength={80}
              disabled={saving}
              onChange={(event) => {
                setSiteName(event.target.value);
                clearFeedback();
              }}
              placeholder="The Next Angle"
              className={inputClass}
            />

            <CharacterCount value={siteName.length} maximum={80} />
          </Field>

          <Field
            label="Publication Tagline"
            htmlFor="tagline"
            hint="A short statement describing your publication."
          >
            <input
              id="tagline"
              value={tagline}
              maxLength={160}
              disabled={saving}
              onChange={(event) => {
                setTagline(event.target.value);
                clearFeedback();
              }}
              placeholder="See the story differently."
              className={inputClass}
            />

            <CharacterCount value={tagline.length} maximum={160} />
          </Field>
        </div>

        <div className="border-t border-[#0A0A0A]/10 bg-[#FAF9F6] p-5 sm:p-6">
          <p className="text-[8px] font-black uppercase tracking-[0.17em] text-[#999]">
            Identity Preview
          </p>

          <h3 className="mt-3 break-words text-2xl font-black tracking-[-0.05em]">
            {siteName.trim() || "Your publication name"}
            <span className="text-[#F22B2B]">.</span>
          </h3>

          <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#777]">
            {tagline.trim() || "Your publication tagline"}
          </p>
        </div>
      </section>

      {/* 02 — SEO */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <SectionHeader
          number="02"
          eyebrow="Discovery"
          title="Search Engine Optimization"
          description="Set the default metadata used by your publication when a page does not provide its own SEO details."
          icon={<Search className="h-4 w-4" />}
        />

        <div className="space-y-7 p-5 sm:p-7 lg:p-8">

          <Field
            label="Default SEO Title"
            htmlFor="seo-title"
            hint="Recommended: approximately 50–60 characters."
          >
            <input
              id="seo-title"
              value={seoTitle}
              maxLength={100}
              disabled={saving}
              onChange={(event) => {
                setSeoTitle(event.target.value);
                clearFeedback();
              }}
              placeholder="The Next Angle | See the Story Differently"
              className={inputClass}
            />

            <div className="mt-2 flex flex-wrap justify-between gap-2">
              <span
                className={`text-[9px] font-bold ${
                  seoTitleLength > 60 ? "text-[#F22B2B]" : "text-[#999]"
                }`}
              >
                {seoTitleStatus}
              </span>

              <CharacterCount value={seoTitleLength} maximum={60} />
            </div>
          </Field>

          <Field
            label="Default SEO Description"
            htmlFor="seo-description"
            hint="Recommended: approximately 140–160 characters."
          >
            <textarea
              id="seo-description"
              rows={4}
              value={seoDescription}
              maxLength={200}
              disabled={saving}
              onChange={(event) => {
                setSeoDescription(event.target.value);
                clearFeedback();
              }}
              placeholder="Stories, ideas and perspectives that help you see the story differently."
              className={textareaClass}
            />

            <div className="mt-2 flex flex-wrap justify-between gap-2">
              <span
                className={`text-[9px] font-bold ${
                  seoDescriptionLength > 160
                    ? "text-[#F22B2B]"
                    : "text-[#999]"
                }`}
              >
                {seoDescriptionStatus}
              </span>

              <CharacterCount
                value={seoDescriptionLength}
                maximum={160}
              />
            </div>
          </Field>

          {/* GOOGLE PREVIEW */}

          <div className="border border-[#0A0A0A]/10 bg-[#FAF9F6] p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-[#F22B2B]" />

                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#777]">
                  Search Result Preview
                </p>
              </div>

              <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#AAA]">
                Approximate
              </span>
            </div>

            <p className="break-all text-[11px] text-[#16803C]">
              {siteName.trim() || "Your publication"} 
            </p>

            <p className="mt-1 break-words text-lg font-medium leading-6 text-[#1A0DAB]">
              {seoTitle.trim() || "Your SEO title will appear here"}
            </p>

            <p className="mt-2 text-xs leading-5 text-[#555]">
              {seoDescription.trim() ||
                "Your search description preview will appear here as you type."}
            </p>
          </div>
        </div>
      </section>

      {/* 03 — SOCIAL IMAGE */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <SectionHeader
          number="03"
          eyebrow="Social Discovery"
          title="Social Sharing Image"
          description="Configure the default Open Graph image used when supported pages are shared."
          icon={<ImageIcon className="h-4 w-4" />}
        />

        <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[1fr_0.85fr] lg:p-8">
          <div>
            <Field
              label="Open Graph Image URL"
              htmlFor="og-image"
              hint="Use an absolute HTTP or HTTPS image URL. A landscape 1200 × 630 image is a useful default."
            >
              <input
                id="og-image"
                type="url"
                value={ogImageUrl}
                disabled={saving}
                onChange={(event) => {
                  setOgImageUrl(event.target.value);
                  clearFeedback();
                }}
                placeholder="https://example.com/social-image.jpg"
                className={inputClass}
              />
            </Field>

            {ogImageUrl.trim() && !validImageUrl && (
              <p className="mt-3 flex items-center gap-2 text-[9px] font-bold text-[#F22B2B]">
                <AlertCircle className="h-3.5 w-3.5" />
                Enter a valid HTTP or HTTPS image URL.
              </p>
            )}

            {validImageUrl && (
              <p className="mt-3 flex items-center gap-2 text-[9px] font-bold text-[#16803C]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                URL format looks valid.
              </p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#999]">
                Image Preview
              </p>

              <span className="text-[8px] text-[#AAA]">
                1200 × 630 recommended
              </span>
            </div>

            <div className="relative flex aspect-[1200/630] w-full items-center justify-center overflow-hidden border border-[#0A0A0A]/10 bg-[#F7F5F0]">
              {validImageUrl ? (
                <img
                  key={validImageUrl}
                  src={validImageUrl}
                  alt="Open Graph image preview"
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="px-5 text-center">
                  <ImageIcon className="mx-auto h-7 w-7 text-[#CCC]" />

                  <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.13em] text-[#AAA]">
                    No Preview Available
                  </p>

                  <p className="mt-1 text-[9px] text-[#BBB]">
                    Add an image URL to preview your social image.
                  </p>
                </div>
              )}
            </div>

            {validImageUrl && (
              <a
                href={validImageUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#777] hover:text-[#F22B2B]"
              >
                Open image
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* 04 — CONTACT */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <SectionHeader
          number="04"
          eyebrow="Communication"
          title="Publication Contact"
          description="Configure the primary email address used for reader and business communication."
          icon={<Mail className="h-4 w-4" />}
        />

        <div className="p-5 sm:p-7 lg:p-8">
          <div className="max-w-2xl">
            <Field
              label="Contact Email"
              htmlFor="contact-email"
              hint="This is the primary publication contact address."
            >
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />

                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  value={contactEmail}
                  disabled={saving}
                  onChange={(event) => {
                    setContactEmail(event.target.value);
                    clearFeedback();
                  }}
                  placeholder="hello@example.com"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </Field>

            {contactEmail.trim() &&
              !isValidEmail(contactEmail.trim()) && (
                <p className="mt-2 text-[9px] font-bold text-[#F22B2B]">
                  Please enter a valid email address.
                </p>
              )}
          </div>
        </div>
      </section>

      {/* 05 — NEWSLETTER */}

      <section className="border border-[#0A0A0A]/10 bg-white">
        <SectionHeader
          number="05"
          eyebrow="Audience"
          title="Newsletter Controls"
          description="Manage the publication's newsletter subscription availability."
          icon={<Mail className="h-4 w-4" />}
        />

        <div className="p-5 sm:p-7 lg:p-8">
          <div className="flex flex-col justify-between gap-6 border border-[#0A0A0A]/10 bg-[#F7F5F0] p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <div className="flex items-center gap-3">
                <span
                  className={`h-2 w-2 ${
                    newsletterEnabled ? "bg-[#16803C]" : "bg-[#999]"
                  }`}
                />

                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#777]">
                  Subscription Status
                </p>
              </div>

              <p className="mt-2 text-lg font-black tracking-[-0.025em]">
                {newsletterEnabled
                  ? "Newsletter is enabled"
                  : "Newsletter is disabled"}
              </p>

              <p className="mt-1 max-w-lg text-xs leading-5 text-[#888]">
                {newsletterEnabled
                  ? "Visitors can subscribe through newsletter forms that respect this setting."
                  : "Visitors should not be shown subscription options where this setting is respected."}
              </p>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setNewsletterEnabled((current) => !current);
                clearFeedback();
              }}
              className={`flex h-11 shrink-0 items-center gap-3 border px-4 transition-colors disabled:opacity-40 ${
                newsletterEnabled
                  ? "border-[#F22B2B] bg-[#F22B2B] text-white"
                  : "border-[#0A0A0A]/20 bg-white text-[#555]"
              }`}
              aria-label="Toggle newsletter"
              aria-pressed={newsletterEnabled}
            >
              <span className="text-[9px] font-black uppercase tracking-[0.15em]">
                {newsletterEnabled ? "Enabled" : "Disabled"}
              </span>

              <span
                className={`relative flex h-5 w-9 shrink-0 items-center border ${
                  newsletterEnabled
                    ? "border-white/60"
                    : "border-[#999]"
                }`}
              >
                <span
                  className={`absolute left-[2px] h-3 w-3 transition-transform ${
                    newsletterEnabled
                      ? "translate-x-4 bg-white"
                      : "translate-x-0 bg-[#999]"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* FINAL SAVE BAR */}

      <div className="sticky bottom-3 z-10 border border-white/10 bg-[#0A0A0A] px-5 py-4 shadow-xl sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 ${
                  hasChanges ? "bg-[#F22B2B]" : "bg-[#16803C]"
                }`}
              />

              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white">
                {hasChanges ? "Changes Pending" : "Configuration Up To Date"}
              </p>
            </div>

            <p className="mt-1 text-[10px] text-white/45">
              {hasChanges
                ? "Save your changes to update publication settings."
                : "No new changes to save."}
            </p>
          </div>

          <div className="flex flex-col gap-2 min-[420px]:flex-row">
            {hasChanges && (
              <button
                type="button"
                onClick={restoreSavedValues}
                disabled={saving}
                className="inline-flex h-11 items-center justify-center gap-2 border border-white/20 px-5 text-[9px] font-black uppercase tracking-[0.13em] text-white/70 transition-colors hover:border-white hover:text-white disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}

            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="inline-flex h-11 items-center justify-center gap-2 bg-[#F22B2B] px-6 text-[9px] font-black uppercase tracking-[0.15em] text-white transition-colors hover:bg-white hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}

              {saving ? "Saving Settings..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

/* SECTION HEADER */

function SectionHeader({
  number,
  eyebrow,
  title,
  description,
  icon,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-5 sm:px-7 lg:px-8">
      <div className="flex items-start gap-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#0A0A0A] text-white">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[9px] font-black tracking-[0.16em] text-[#F22B2B]">
              {number}
            </span>

            <span className="h-1 w-1 bg-[#CCC]" />

            <span className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
              {eyebrow}
            </span>
          </div>

          <h2 className="mt-2 text-xl font-black tracking-[-0.035em]">
            {title}
          </h2>

          <p className="mt-1.5 max-w-2xl text-xs leading-5 text-[#777]">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

/* FIELD */

function Field({
  label,
  required = false,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="text-[9px] font-black uppercase tracking-[0.16em] text-[#333]"
      >
        {label}
        {required && <span className="ml-1 text-[#F22B2B]">*</span>}
      </label>

      {children}

      {hint && (
        <p className="mt-2 text-[9px] leading-4 text-[#999]">
          {hint}
        </p>
      )}
    </div>
  );
}

/* CHARACTER COUNT */

function CharacterCount({
  value,
  maximum,
}: {
  value: number;
  maximum: number;
}) {
  const exceeded = value > maximum;

  return (
    <p
      className={`mt-2 text-right text-[9px] font-bold tabular-nums ${
        exceeded ? "text-[#F22B2B]" : "text-[#999]"
      }`}
    >
      {value}/{maximum} characters
    </p>
  );
}
