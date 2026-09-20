"use client";

import { useState } from "react";
import {
  Check,
  Globe2,
  Image as ImageIcon,
  Mail,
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

export default function SettingsForm({
  settings,
}: {
  settings: Settings;
}) {
  const supabase = createClient();

  const [siteName, setSiteName] = useState(settings.site_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [seoTitle, setSeoTitle] = useState(settings.seo_title);
  const [seoDescription, setSeoDescription] = useState(
    settings.seo_description
  );
  const [ogImageUrl, setOgImageUrl] = useState(
    settings.og_image_url
  );
  const [contactEmail, setContactEmail] = useState(
    settings.contact_email
  );
  const [newsletterEnabled, setNewsletterEnabled] =
    useState(settings.newsletter_enabled);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setError("");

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

    if (!siteName.trim()) {
      setError("Site name is required.");
      setSaving(false);
      return;
    }

    const query = settings.id
      ? supabase
        .from("site_settings")
        .update(payload)
        .eq("id", settings.id)
      : supabase
        .from("site_settings")
        .insert(payload);

    const { error: saveError } = await query;

    if (saveError) {
      console.error("Settings save error:", saveError);
      setError(saveError.message);
      setSaving(false);
      return;
    }

    setMessage("Settings saved successfully.");
    setSaving(false);
  }

  return (
    <div className="space-y-6">

      {/* =====================================================
          STATUS MESSAGES
      ===================================================== */}

      {error && (
        <div className="flex items-start gap-3 border-l-[3px] border-[#F22B2B] bg-[#F22B2B]/5 px-5 py-4">
          <span className="mt-1 h-2 w-2 shrink-0 bg-[#F22B2B]" />

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#F22B2B]">
              Save Error
            </p>

            <p className="mt-1 text-sm font-semibold text-[#8A0000]">
              {error}
            </p>
          </div>
        </div>
      )}

      {message && (
        <div className="flex items-start gap-3 border-l-[3px] border-[#16803C] bg-[#16803C]/5 px-5 py-4">
          <div className="flex h-5 w-5 shrink-0 items-center justify-center bg-[#16803C] text-white">
            <Check className="h-3 w-3" />
          </div>

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#16803C]">
              Saved
            </p>

            <p className="mt-1 text-sm font-semibold text-[#25613B]">
              {message}
            </p>
          </div>
        </div>
      )}

      {/* =====================================================
          01 — IDENTITY
      ===================================================== */}

      <section className="border border-[#0A0A0A]/10 bg-white">

        <SectionHeader
          number="01"
          eyebrow="Identity"
          title="Publication"
          description="Define how the publication presents itself across the website."
          icon={<Globe2 className="h-4 w-4" />}
        />

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-2 lg:p-8">

          <Field
            label="Site Name"
            required
            htmlFor="site-name"
            hint="Primary publication name"
          >
            <input
              id="site-name"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field
            label="Tagline"
            htmlFor="tagline"
            hint="Short publication statement"
          >
            <input
              id="tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className={inputClass}
            />
          </Field>

        </div>

      </section>

      {/* =====================================================
          02 — SEO
      ===================================================== */}

      <section className="border border-[#0A0A0A]/10 bg-white">

        <SectionHeader
          number="02"
          eyebrow="Discovery"
          title="Search Engine Optimization"
          description="Default metadata used when individual pages don't provide their own SEO information."
          icon={<Search className="h-4 w-4" />}
        />

        <div className="space-y-7 p-5 sm:p-7 lg:p-8">

          <Field
            label="Default SEO Title"
            htmlFor="seo-title"
            hint="Recommended maximum: 60 characters"
            counter={`${seoTitle.length}/60`}
          >
            <input
              id="seo-title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field
            label="Default SEO Description"
            htmlFor="seo-description"
            hint="Recommended maximum: 160 characters"
            counter={`${seoDescription.length}/160`}
          >
            <textarea
              id="seo-description"
              rows={5}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={textareaClass}
            />
          </Field>

          <Field
            label="Social / OG Image URL"
            htmlFor="og-image"
            hint="Image displayed when pages are shared socially"
          >
            <div className="relative">

              <ImageIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />

              <input
                id="og-image"
                type="url"
                value={ogImageUrl}
                onChange={(e) => setOgImageUrl(e.target.value)}
                placeholder="https://..."
                className={`${inputClass} pl-11`}
              />

            </div>
          </Field>

        </div>

      </section>

      {/* =====================================================
          03 — CONTACT
      ===================================================== */}

      <section className="border border-[#0A0A0A]/10 bg-white">

        <SectionHeader
          number="03"
          eyebrow="Communication"
          title="Publication Contact"
          description="Set the primary email address used for publication communication."
          icon={<Mail className="h-4 w-4" />}
        />

        <div className="p-5 sm:p-7 lg:p-8">

          <Field
            label="Contact Email"
            htmlFor="contact-email"
            hint="Primary publication contact"
          >
            <div className="relative">

              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />

              <input
                id="contact-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="hello@example.com"
                className={`${inputClass} pl-11`}
              />

            </div>
          </Field>

        </div>

      </section>

      {/* =====================================================
          04 — NEWSLETTER
      ===================================================== */}

      <section className="border border-[#0A0A0A]/10 bg-white">

        <SectionHeader
          number="04"
          eyebrow="Audience"
          title="Newsletter"
          description="Control whether visitors can subscribe to The Next Angle newsletter."
          icon={<Mail className="h-4 w-4" />}
        />

        <div className="p-5 sm:p-7 lg:p-8">

          <div className="flex flex-col justify-between gap-6 border border-[#0A0A0A]/10 bg-[#F7F5F0] p-5 sm:flex-row sm:items-center sm:p-6">

            <div>

              <div className="flex items-center gap-3">

                <span
                  className={`h-2 w-2 ${newsletterEnabled
                      ? "bg-[#16803C]"
                      : "bg-[#999]"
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

              <p className="mt-1 text-xs leading-5 text-[#888]">
                {newsletterEnabled
                  ? "Visitors can subscribe to receive publication updates."
                  : "The newsletter subscription option is currently hidden."}
              </p>

            </div>
            <button
              type="button"
              onClick={() =>
                setNewsletterEnabled(!newsletterEnabled)
              }
              className={`flex h-11 shrink-0 items-center gap-3 border px-4 transition-colors ${newsletterEnabled
                  ? "border-[#F22B2B] bg-[#F22B2B] text-white"
                  : "border-[#0A0A0A]/20 bg-white text-[#555]"
                }`}
              aria-label="Toggle newsletter"
              aria-pressed={newsletterEnabled}
            >
              <span className="text-[9px] font-black uppercase tracking-[0.15em]">
                {newsletterEnabled ? "Enabled" : "Disabled"}
              </span>

              {/* FIXED TOGGLE */}
              <span
                className={`relative flex h-5 w-9 shrink-0 items-center border ${newsletterEnabled
                    ? "border-white/60"
                    : "border-[#999]"
                  }`}
              >
                <span
                  className={`absolute left-[2px] h-3 w-3 transition-transform ${newsletterEnabled
                      ? "translate-x-4 bg-white"
                      : "translate-x-0 bg-[#999]"
                    }`}
                />
              </span>
            </button>
          </div>

        </div>

      </section>

      {/* =====================================================
          SAVE BAR
      ===================================================== */}

      <div className="sticky bottom-4 z-10 border border-[#0A0A0A]/10 bg-[#0A0A0A] px-5 py-4 shadow-xl sm:px-6">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white/40">
              Publication Configuration
            </p>

            <p className="mt-1 text-xs font-medium text-white/70">
              Save changes to update your publication defaults.
            </p>

          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex h-11 items-center justify-center gap-2 bg-[#F22B2B] px-6 text-[9px] font-black uppercase tracking-[0.15em] text-white transition-colors hover:bg-white hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
          >

            <Save className="h-3.5 w-3.5" />

            {saving ? "Saving..." : "Save Settings"}

          </button>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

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

          <h2 className="mt-2 text-xl font-black tracking-[-0.035em] text-[#0A0A0A]">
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

/* =========================================================
   FIELD
========================================================= */

function Field({
  label,
  required = false,
  htmlFor,
  hint,
  counter,
  children,
}: {
  label: string;
  required?: boolean;
  htmlFor: string;
  hint?: string;
  counter?: string;
  children: React.ReactNode;
}) {
  return (
    <div>

      <div className="flex flex-wrap items-end justify-between gap-2">

        <label
          htmlFor={htmlFor}
          className="text-[9px] font-black uppercase tracking-[0.16em] text-[#333]"
        >
          {label}
          {required && (
            <span className="ml-1 text-[#F22B2B]">*</span>
          )}
        </label>

        {counter && (
          <span className="text-[9px] font-bold tracking-[0.08em] text-[#999]">
            {counter}
          </span>
        )}

      </div>

      {children}

      {hint && (
        <p className="mt-2 text-[9px] leading-4 text-[#999]">
          {hint}
        </p>
      )}

    </div>
  );
}

/* =========================================================
   INPUT STYLES
========================================================= */

const inputClass =
  "mt-2 h-12 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-sm font-medium text-[#0A0A0A] outline-none transition-colors placeholder:text-[#AAA] focus:border-[#F22B2B] focus:bg-white";

const textareaClass =
  "mt-2 w-full resize-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-4 text-sm font-medium leading-6 text-[#0A0A0A] outline-none transition-colors placeholder:text-[#AAA] focus:border-[#F22B2B] focus:bg-white";