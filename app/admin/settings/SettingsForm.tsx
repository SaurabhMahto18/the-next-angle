"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Save,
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

type FormValues = Omit<Settings, "id">;

const inputClass =
  "mt-1.5 min-h-10 w-full border border-slate-200 bg-[#FAF9F7] px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 transition-colors focus:border-[#D52B2B] focus:bg-white disabled:bg-slate-50 disabled:opacity-60";
const textareaClass =
  "mt-1.5 min-h-24 w-full resize-y border border-slate-200 bg-[#FAF9F7] px-3 py-2.5 text-sm leading-5 text-slate-800 outline-none placeholder:text-slate-400 transition-colors focus:border-[#D52B2B] focus:bg-white disabled:bg-slate-50 disabled:opacity-60";

function initialValues(settings: Settings): FormValues {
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

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validUrl(value: string) {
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
  const [values, setValues] = useState<FormValues>(() => initialValues(settings));
  const [savedValues, setSavedValues] = useState<FormValues>(() => initialValues(settings));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const hasChanges = JSON.stringify(values) !== JSON.stringify(savedValues);
  const imageUrl = values.og_image_url.trim();
  const imageIsValid = imageUrl ? validUrl(imageUrl) : false;

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setMessage("");
    setError("");
  }

  function reset() {
    setValues(savedValues);
    setMessage("");
    setError("");
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setMessage("");
    setError("");

    const siteName = values.site_name.trim();
    const email = values.contact_email.trim();
    const image = values.og_image_url.trim();

    if (!siteName) return setError("Site name is required.");
    if (siteName.length > 80) return setError("Site name must be 80 characters or fewer.");
    if (values.tagline.trim().length > 160) return setError("Tagline must be 160 characters or fewer.");
    if (email && !validEmail(email)) return setError("Please enter a valid contact email address.");
    if (image && !validUrl(image)) return setError("Please enter a valid HTTP or HTTPS image URL.");
    if (!hasChanges) return setMessage("Your settings are already up to date.");

    setSaving(true);
    const payload = {
      site_name: siteName,
      tagline: values.tagline.trim(),
      seo_title: values.seo_title.trim() || null,
      seo_description: values.seo_description.trim() || null,
      og_image_url: image || null,
      contact_email: email || null,
      newsletter_enabled: values.newsletter_enabled,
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
        if (!data?.id) throw new Error("Settings were saved, but the record ID could not be retrieved. Refresh and verify the database.");
        setRecordId(data.id);
      }

      const nextValues: FormValues = {
        site_name: payload.site_name,
        tagline: payload.tagline,
        seo_title: payload.seo_title ?? "",
        seo_description: payload.seo_description ?? "",
        og_image_url: payload.og_image_url ?? "",
        contact_email: payload.contact_email ?? "",
        newsletter_enabled: payload.newsletter_enabled,
      };
      setValues(nextValues);
      setSavedValues(nextValues);
      setMessage("Settings saved successfully.");
    } catch (saveError) {
      console.error("Settings save error:", saveError);
      setError(saveError instanceof Error ? saveError.message : "Something went wrong while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Publication settings</h2>
          <p className="mt-0.5 text-xs text-slate-500">Manage your site details, SEO and reader options.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className={`h-2 w-2 ${hasChanges ? "bg-[#D52B2B]" : "bg-emerald-500"}`} />
          {hasChanges ? "Unsaved changes" : "All changes saved"}
        </div>
      </div>

      {(error || message) && (
        <div
          role={error ? "alert" : "status"}
          className={`flex items-start gap-2 border px-3 py-2.5 text-xs ${
            error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {error ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{error || message}</span>
        </div>
      )}

      <Section title="General" description="Basic information displayed across your publication.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Site name" hint="Required · Up to 80 characters">
            <input
              value={values.site_name}
              maxLength={80}
              disabled={saving}
              onChange={(e) => update("site_name", e.target.value)}
              placeholder="The Next Angle"
              className={inputClass}
            />
          </Field>
          <Field label="Tagline" hint="Optional · Up to 160 characters">
            <input
              value={values.tagline}
              maxLength={160}
              disabled={saving}
              onChange={(e) => update("tagline", e.target.value)}
              placeholder="See the story differently."
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section title="SEO defaults" description="Fallback metadata for pages that do not have their own SEO settings.">
        <div className="space-y-4">
          <Field label="SEO title" hint={`${values.seo_title.length}/60 recommended characters`}>
            <input
              value={values.seo_title}
              maxLength={100}
              disabled={saving}
              onChange={(e) => update("seo_title", e.target.value)}
              placeholder="The Next Angle | See the Story Differently"
              className={inputClass}
            />
          </Field>
          <Field label="Meta description" hint={`${values.seo_description.length}/160 recommended characters`}>
            <textarea
              rows={3}
              value={values.seo_description}
              maxLength={200}
              disabled={saving}
              onChange={(e) => update("seo_description", e.target.value)}
              placeholder="Stories, ideas and perspectives that help you see the story differently."
              className={textareaClass}
            />
          </Field>
        </div>
      </Section>

      <Section title="Social sharing" description="Default Open Graph image used when a page is shared.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Open Graph image URL" hint="Absolute HTTP or HTTPS URL · 1200 × 630 recommended">
            <input
              type="url"
              value={values.og_image_url}
              disabled={saving}
              onChange={(e) => update("og_image_url", e.target.value)}
              placeholder="https://example.com/social-image.jpg"
              className={inputClass}
            />
            {imageUrl && !imageIsValid && <p className="mt-1.5 text-xs text-red-600">Enter a valid image URL.</p>}
          </Field>
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-700">Image preview</p>
            <div className="flex aspect-[1200/630] items-center justify-center overflow-hidden border border-slate-200 bg-slate-50">
              {imageIsValid ? (
                <img src={imageUrl} alt="Open Graph preview" className="h-full w-full object-cover" />
              ) : (
                <div className="text-center text-slate-400">
                  <ImageIcon className="mx-auto h-6 w-6" />
                  <p className="mt-1 text-xs">No image added</p>
                </div>
              )}
            </div>
            {imageIsValid && (
              <a href={imageUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900">
                Open image <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </Section>

      <Section title="Contact" description="Primary email address for readers and business enquiries.">
        <div className="max-w-lg">
          <Field label="Contact email">
            <input
              type="email"
              autoComplete="email"
              value={values.contact_email}
              disabled={saving}
              onChange={(e) => update("contact_email", e.target.value)}
              placeholder="hello@example.com"
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section title="Newsletter" description="Control whether subscription options are available to visitors.">
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-medium text-slate-800">Enable newsletter subscriptions</span>
            <span className="mt-0.5 block text-xs text-slate-500">Turn this off to hide newsletter subscription options.</span>
          </span>
          <input
            type="checkbox"
            checked={values.newsletter_enabled}
            disabled={saving}
            onChange={(e) => update("newsletter_enabled", e.target.checked)}
            className="h-4 w-4 shrink-0 accent-[#D52B2B]"
          />
        </label>
      </Section>

      <div className="sticky bottom-2 z-10 flex flex-col gap-2 border border-slate-200 border-l-[3px] border-l-[#D52B2B] bg-white p-3 shadow-[0_2px_8px_rgba(15,23,42,0.07)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {hasChanges ? "You have changes that have not been saved." : "Your settings are up to date."}
        </p>
        <div className="flex gap-2">
          {hasChanges && (
            <button
              type="button"
              onClick={reset}
              disabled={saving}
              className="inline-flex min-h-9 items-center justify-center gap-1.5 border border-slate-200 px-3 text-xs font-medium text-slate-600 transition-colors hover:border-[#D52B2B]/40 hover:bg-[#FFF7F6] hover:text-[#B91F1F] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 bg-[#D52B2B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B91F1F] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-slate-200 border-t-2 border-t-[#D52B2B] bg-white shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
      <div className="border-b border-slate-100 bg-[#FCF8F7] px-4 py-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><span className="h-4 w-[3px] bg-[#D52B2B]" />{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0 text-xs font-medium text-slate-700">
      {label}
      {children}
      {hint && <span className="mt-1 block text-[11px] font-normal text-slate-400">{hint}</span>}
    </label>
  );
}
