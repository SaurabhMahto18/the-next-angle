"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Image as ImageIcon,
  Loader2,
  Mail,
  RotateCcw,
  Save,
  Search,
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
  "mt-2 min-h-12 w-full border border-[#24262B]/15 bg-[#F7F6F2] px-3 text-sm font-medium text-[#24262B] outline-none transition-colors placeholder:text-[#A0A2A5] focus:border-[#D52B2B] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 sm:px-4";

const textareaClass =
  "mt-2 min-h-28 w-full resize-y border border-[#24262B]/15 bg-[#F7F6F2] px-3 py-3 text-sm font-medium leading-6 text-[#24262B] outline-none transition-colors placeholder:text-[#A0A2A5] focus:border-[#D52B2B] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 sm:px-4";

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

export default function SettingsForm({ settings }: { settings: Settings }) {
  const supabase = useMemo(() => createClient(), []);
  const [recordId, setRecordId] = useState(settings.id);
  const [siteName, setSiteName] = useState(settings.site_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [seoTitle, setSeoTitle] = useState(settings.seo_title);
  const [seoDescription, setSeoDescription] = useState(settings.seo_description);
  const [ogImageUrl, setOgImageUrl] = useState(settings.og_image_url);
  const [contactEmail, setContactEmail] = useState(settings.contact_email);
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

  const hasChanges = useMemo(
    () => JSON.stringify(currentValues) !== JSON.stringify(savedValues),
    [
      siteName,
      tagline,
      seoTitle,
      seoDescription,
      ogImageUrl,
      contactEmail,
      newsletterEnabled,
      savedValues,
    ]
  );

  const validImageUrl =
    ogImageUrl.trim() && isValidHttpUrl(ogImageUrl.trim())
      ? ogImageUrl.trim()
      : "";
  const seoTitleLength = seoTitle.length;
  const seoDescriptionLength = seoDescription.length;

  function clearFeedback() {
    setMessage("");
    setError("");
    setValidationError("");
  }

  function validateForm() {
    const cleanSiteName = siteName.trim();
    const cleanEmail = contactEmail.trim();
    const cleanImage = ogImageUrl.trim();

    if (!cleanSiteName) return "Site name is required.";
    if (cleanSiteName.length > 80)
      return "Site name must be 80 characters or fewer.";
    if (tagline.trim().length > 160)
      return "Tagline must be 160 characters or fewer.";
    if (cleanEmail && !isValidEmail(cleanEmail))
      return "Please enter a valid contact email address.";
    if (cleanImage && !isValidHttpUrl(cleanImage))
      return "Please enter a valid HTTP or HTTPS image URL.";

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
            "Settings were saved, but the new record ID could not be retrieved. Refresh and verify the database."
          );
        }
        setRecordId(data.id);
      }

      setSavedValues({
        site_name: payload.site_name,
        tagline: payload.tagline,
        seo_title: payload.seo_title ?? "",
        seo_description: payload.seo_description ?? "",
        og_image_url: payload.og_image_url ?? "",
        contact_email: payload.contact_email ?? "",
        newsletter_enabled: payload.newsletter_enabled,
      });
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

  const update =
    (setter: (value: string) => void) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setter(event.target.value);
      clearFeedback();
    };

  return (
    <form onSubmit={handleSave} className="space-y-5 sm:space-y-7">
      <div className="flex flex-col justify-between gap-3 border-b border-[#24262B]/10 pb-4 sm:flex-row sm:items-center sm:pb-5">
        <div className="flex items-center gap-3">
          <span className={`h-2 w-2 ${hasChanges ? "bg-[#D52B2B]" : "bg-[#6F987B]"}`} />
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.15em]">
              {hasChanges ? "Unsaved changes" : "All changes saved"}
            </p>
            <p className="mt-1 text-[10px] text-[#92959A]">
              {hasChanges
                ? "You have modifications waiting to be saved."
                : "Your form matches the last saved settings."}
            </p>
          </div>
        </div>
        {hasChanges && (
          <button
            type="button"
            onClick={restoreSavedValues}
            disabled={saving}
            className="inline-flex min-h-10 w-fit items-center gap-2 text-[9px] font-black uppercase tracking-[0.12em] text-[#777B80] hover:text-[#D52B2B] disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset changes
          </button>
        )}
      </div>

      {validationError && (
        <Feedback kind="error" title="Validation required" message={validationError} />
      )}
      {error && <Feedback kind="error" title="Save failed" message={error} />}
      {message && (
        <Feedback kind="success" title="Success" message={message} />
      )}

      <section className="border border-[#24262B]/10">
        <SectionHeader
          number="01"
          eyebrow="Identity"
          title="Publication Identity"
          description="Define the name and positioning readers see across your publication."
          icon={<Globe2 className="h-4 w-4" />}
        />
        <div className="grid gap-5 p-4 sm:grid-cols-2 sm:gap-6 sm:p-6 lg:p-8">
          <Field label="Site name" required htmlFor="site-name" hint="Your primary publication name.">
            <input
              id="site-name"
              value={siteName}
              maxLength={80}
              disabled={saving}
              onChange={update(setSiteName)}
              placeholder="The Next Angle"
              className={inputClass}
            />
            <CharacterCount value={siteName.length} maximum={80} />
          </Field>
          <Field label="Publication tagline" htmlFor="tagline" hint="A short statement describing your publication.">
            <input
              id="tagline"
              value={tagline}
              maxLength={160}
              disabled={saving}
              onChange={update(setTagline)}
              placeholder="See the story differently."
              className={inputClass}
            />
            <CharacterCount value={tagline.length} maximum={160} />
          </Field>
        </div>
        <div className="border-t border-[#24262B]/10 bg-[#F7F6F2] p-4 sm:p-6">
          <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#92959A]">
            Identity preview
          </p>
          <h3 className="mt-3 break-words text-2xl font-black tracking-[-0.05em]">
            {siteName.trim() || "Your publication name"}
            <span className="text-[#D52B2B]">.</span>
          </h3>
          <p className="mt-2 break-words text-[9px] font-bold uppercase tracking-[0.16em] text-[#777B80]">
            {tagline.trim() || "Your publication tagline"}
          </p>
        </div>
      </section>

      <section className="border border-[#24262B]/10">
        <SectionHeader
          number="02"
          eyebrow="Discovery"
          title="Search Engine Optimization"
          description="Set default metadata for pages that do not provide their own SEO details."
          icon={<Search className="h-4 w-4" />}
        />
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
          <Field label="Default SEO title" htmlFor="seo-title" hint="Recommended: approximately 50–60 characters.">
            <input
              id="seo-title"
              value={seoTitle}
              maxLength={100}
              disabled={saving}
              onChange={update(setSeoTitle)}
              placeholder="The Next Angle | See the Story Differently"
              className={inputClass}
            />
            <div className="mt-2 flex flex-wrap justify-between gap-2">
              <span className={`text-[9px] font-bold ${seoTitleLength > 60 ? "text-[#D52B2B]" : "text-[#92959A]"}`}>
                {seoTitleLength === 0 ? "Empty" : seoTitleLength <= 60 ? "Good length" : "Consider shortening"}
              </span>
              <CharacterCount value={seoTitleLength} maximum={60} />
            </div>
          </Field>
          <Field label="Default SEO description" htmlFor="seo-description" hint="Recommended: approximately 140–160 characters.">
            <textarea
              id="seo-description"
              rows={4}
              value={seoDescription}
              maxLength={200}
              disabled={saving}
              onChange={update(setSeoDescription)}
              placeholder="Stories, ideas and perspectives that help you see the story differently."
              className={textareaClass}
            />
            <div className="mt-2 flex flex-wrap justify-between gap-2">
              <span className={`text-[9px] font-bold ${seoDescriptionLength > 160 ? "text-[#D52B2B]" : "text-[#92959A]"}`}>
                {seoDescriptionLength === 0 ? "Empty" : seoDescriptionLength <= 160 ? "Good length" : "Consider shortening"}
              </span>
              <CharacterCount value={seoDescriptionLength} maximum={160} />
            </div>
          </Field>

          <div className="border border-[#24262B]/10 bg-[#F7F6F2] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-[#D52B2B]" />
                <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#777B80]">
                  Search result preview
                </p>
              </div>
              <span className="text-[8px] font-bold uppercase text-[#A0A2A5]">Approximate</span>
            </div>
            <p className="break-all text-[11px] text-[#6F987B]">
              {siteName.trim() || "Your publication"}
            </p>
            <p className="mt-1 break-words text-lg font-medium leading-6 text-[#1A0DAB]">
              {seoTitle.trim() || "Your SEO title will appear here"}
            </p>
            <p className="mt-2 text-xs leading-5 text-[#555B61]">
              {seoDescription.trim() || "Your search description preview will appear here as you type."}
            </p>
          </div>
        </div>
      </section>

      <section className="border border-[#24262B]/10">
        <SectionHeader
          number="03"
          eyebrow="Social discovery"
          title="Social Sharing Image"
          description="Configure the default Open Graph image used when supported pages are shared."
          icon={<ImageIcon className="h-4 w-4" />}
        />
        <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[1fr_0.85fr] lg:gap-7 lg:p-8">
          <div>
            <Field
              label="Open Graph image URL"
              htmlFor="og-image"
              hint="Use an absolute HTTP or HTTPS image URL. A landscape 1200 × 630 image is a useful default."
            >
              <input
                id="og-image"
                type="url"
                value={ogImageUrl}
                disabled={saving}
                onChange={update(setOgImageUrl)}
                placeholder="https://example.com/social-image.jpg"
                className={inputClass}
              />
            </Field>
            {ogImageUrl.trim() && !validImageUrl && (
              <p className="mt-3 flex items-center gap-2 text-[9px] font-bold text-[#D52B2B]">
                <AlertCircle className="h-3.5 w-3.5" />
                Enter a valid HTTP or HTTPS image URL.
              </p>
            )}
            {validImageUrl && (
              <p className="mt-3 flex items-center gap-2 text-[9px] font-bold text-[#6F987B]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                URL format looks valid.
              </p>
            )}
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#92959A]">
                Image preview
              </p>
              <span className="text-[8px] text-[#A0A2A5]">1200 × 630 recommended</span>
            </div>
            <div className="relative flex aspect-[1200/630] w-full items-center justify-center overflow-hidden border border-[#24262B]/10 bg-[#F7F6F2]">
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
                  <ImageIcon className="mx-auto h-7 w-7 text-[#C4C6C8]" />
                  <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.12em] text-[#A0A2A5]">
                    No preview available
                  </p>
                  <p className="mt-1 text-[9px] text-[#B0B2B5]">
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
                className="mt-3 inline-flex min-h-9 items-center gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#777B80] hover:text-[#D52B2B]"
              >
                Open image
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="border border-[#24262B]/10">
        <SectionHeader
          number="04"
          eyebrow="Communication"
          title="Publication Contact"
          description="Configure the primary email address used for reader and business communication."
          icon={<Mail className="h-4 w-4" />}
        />
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="max-w-2xl">
            <Field label="Contact email" htmlFor="contact-email" hint="This is the primary publication contact address.">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#92959A]" />
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  value={contactEmail}
                  disabled={saving}
                  onChange={update(setContactEmail)}
                  placeholder="hello@example.com"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </Field>
            {contactEmail.trim() && !isValidEmail(contactEmail.trim()) && (
              <p className="mt-2 text-[9px] font-bold text-[#D52B2B]">
                Please enter a valid email address.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="border border-[#24262B]/10">
        <SectionHeader
          number="05"
          eyebrow="Audience"
          title="Newsletter Controls"
          description="Manage the publication's newsletter subscription availability."
          icon={<Mail className="h-4 w-4" />}
        />
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col justify-between gap-4 border border-[#24262B]/10 bg-[#F7F6F2] p-4 sm:flex-row sm:items-center sm:p-5">
            <div>
              <div className="flex items-center gap-3">
                <span className={`h-2 w-2 ${newsletterEnabled ? "bg-[#6F987B]" : "bg-[#A0A2A5]"}`} />
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#777B80]">
                  Subscription status
                </p>
              </div>
              <p className="mt-2 text-base font-black tracking-[-0.02em] sm:text-lg">
                Newsletter is {newsletterEnabled ? "enabled" : "disabled"}
              </p>
              <p className="mt-1 max-w-lg text-xs leading-5 text-[#85898E]">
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
              className={`flex min-h-11 shrink-0 items-center justify-center gap-3 border px-4 transition-colors disabled:opacity-40 ${
                newsletterEnabled
                  ? "border-[#D52B2B] bg-[#D52B2B] text-white"
                  : "border-[#24262B]/20 bg-white text-[#555B61]"
              }`}
              aria-label="Toggle newsletter"
              aria-pressed={newsletterEnabled}
            >
              <span className="text-[9px] font-black uppercase tracking-[0.13em]">
                {newsletterEnabled ? "Enabled" : "Disabled"}
              </span>
              <span className={`relative flex h-5 w-9 shrink-0 items-center border ${newsletterEnabled ? "border-white/60" : "border-[#92959A]"}`}>
                <span className={`absolute left-[2px] h-3 w-3 transition-transform ${newsletterEnabled ? "translate-x-4 bg-white" : "translate-x-0 bg-[#92959A]"}`} />
              </span>
            </button>
          </div>
        </div>
      </section>

      <div className="sticky bottom-2 z-10 border border-white/10 bg-[#24262B] p-3 shadow-xl sm:bottom-3 sm:px-5 sm:py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 ${hasChanges ? "bg-[#D52B2B]" : "bg-[#6F987B]"}`} />
              <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white">
                {hasChanges ? "Changes pending" : "Configuration up to date"}
              </p>
            </div>
            <p className="mt-1 text-[10px] text-white/50">
              {hasChanges ? "Save your changes to update publication settings." : "No new changes to save."}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            {hasChanges && (
              <button
                type="button"
                onClick={restoreSavedValues}
                disabled={saving}
                className="inline-flex min-h-11 items-center justify-center gap-2 border border-white/20 px-3 text-[9px] font-black uppercase tracking-[0.1em] text-white/75 transition-colors hover:border-white hover:text-white disabled:opacity-40 sm:px-5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
            <button
              type="submit"
              disabled={saving || !hasChanges}
              className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 bg-[#D52B2B] px-5 text-[9px] font-black uppercase tracking-[0.13em] text-white transition-colors hover:bg-white hover:text-[#24262B] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35 sm:col-span-1 sm:px-6"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {saving ? "Saving settings..." : "Save settings"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function Feedback({
  kind,
  title,
  message,
}: {
  kind: "error" | "success";
  title: string;
  message: string;
}) {
  const success = kind === "success";
  return (
    <div
      role={success ? "status" : "alert"}
      className={`flex items-start gap-3 border-l-[3px] px-4 py-3 ${
        success
          ? "border-[#6F987B] bg-[#6F987B]/[0.07]"
          : "border-[#D52B2B] bg-[#D52B2B]/[0.05]"
      }`}
    >
      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${success ? "bg-[#6F987B] text-white" : "text-[#D52B2B]"}`}>
        {success ? <Check className="h-3 w-3" /> : <AlertCircle className="h-4 w-4" />}
      </span>
      <div className="min-w-0">
        <p className={`text-[9px] font-black uppercase tracking-[0.14em] ${success ? "text-[#52785E]" : "text-[#D52B2B]"}`}>
          {title}
        </p>
        <p className="mt-1 break-words text-xs leading-5 text-[#555B61]">{message}</p>
      </div>
    </div>
  );
}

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
    <div className="border-b border-[#24262B]/10 bg-[#F7F6F2] px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#24262B] text-white">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[9px] font-black tracking-[0.15em] text-[#D52B2B]">{number}</span>
            <span className="h-1 w-1 bg-[#C8C9CA]" />
            <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[#92959A]">{eyebrow}</span>
          </div>
          <h2 className="mt-2 text-lg font-black tracking-[-0.035em] sm:text-xl">{title}</h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-5 text-[#777B80]">{description}</p>
        </div>
      </div>
    </div>
  );
}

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
    <div className="min-w-0">
      <label
        htmlFor={htmlFor}
        className="text-[9px] font-black uppercase tracking-[0.14em] text-[#42464B]"
      >
        {label}
        {required && <span className="ml-1 text-[#D52B2B]">*</span>}
      </label>
      {children}
      {hint && <p className="mt-2 text-[9px] leading-4 text-[#92959A]">{hint}</p>}
    </div>
  );
}

function CharacterCount({ value, maximum }: { value: number; maximum: number }) {
  const exceeded = value > maximum;
  return (
    <p className={`mt-2 text-right text-[9px] font-bold tabular-nums ${exceeded ? "text-[#D52B2B]" : "text-[#92959A]"}`}>
      {value}/{maximum} characters
    </p>
  );
}
