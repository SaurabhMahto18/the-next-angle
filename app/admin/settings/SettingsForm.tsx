"use client";

import { useState } from "react";
import { Save } from "lucide-react";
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
    <div className="space-y-8">

      {/* Message */}
      {error && (
        <div className="border-l-4 border-[#F22B2B] bg-[#F22B2B]/10 px-5 py-4">
          <p className="text-sm font-semibold text-[#B00000]">
            {error}
          </p>
        </div>
      )}

      {message && (
        <div className="border-l-4 border-green-600 bg-green-50 px-5 py-4">
          <p className="text-sm font-semibold text-green-700">
            {message}
          </p>
        </div>
      )}

      {/* Publication */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            01 — Identity
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#0A0A0A]">
            Publication
          </h2>

          <p className="mt-2 text-sm text-[#777777]">
            Define how the publication presents itself across the website.
          </p>
        </div>

        <div className="space-y-6">

          <div>
            <label
              htmlFor="site-name"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Site Name *
            </label>

            <input
              id="site-name"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="mt-3 h-14 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 text-lg font-semibold outline-none focus:border-[#F22B2B]"
            />
          </div>

          <div>
            <label
              htmlFor="tagline"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Tagline
            </label>

            <input
              id="tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-3 h-14 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 outline-none focus:border-[#F22B2B]"
            />
          </div>

        </div>
      </section>

      {/* SEO */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            02 — Discovery
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#0A0A0A]">
            Search Engine Optimization
          </h2>

          <p className="mt-2 text-sm text-[#777777]">
            Default metadata used when individual pages don't provide their
            own SEO information.
          </p>
        </div>

        <div className="space-y-6">

          <div>
            <label
              htmlFor="seo-title"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Default SEO Title
            </label>

            <input
              id="seo-title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="mt-3 h-14 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 outline-none focus:border-[#F22B2B]"
            />

            <p className="mt-2 text-xs text-[#888888]">
              {seoTitle.length}/60 characters
            </p>
          </div>

          <div>
            <label
              htmlFor="seo-description"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Default SEO Description
            </label>

            <textarea
              id="seo-description"
              rows={4}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="mt-3 w-full resize-none border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 py-4 outline-none focus:border-[#F22B2B]"
            />

            <p className="mt-2 text-xs text-[#888888]">
              {seoDescription.length}/160 characters
            </p>
          </div>

          <div>
            <label
              htmlFor="og-image"
              className="text-xs font-bold uppercase tracking-[0.15em]"
            >
              Social / OG Image URL
            </label>

            <input
              id="og-image"
              type="url"
              value={ogImageUrl}
              onChange={(e) => setOgImageUrl(e.target.value)}
              placeholder="https://..."
              className="mt-3 h-14 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 outline-none focus:border-[#F22B2B]"
            />
          </div>

        </div>
      </section>

      {/* Contact */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
            03 — Contact
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#0A0A0A]">
            Publication Contact
          </h2>
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="text-xs font-bold uppercase tracking-[0.15em]"
          >
            Contact Email
          </label>

          <input
            id="contact-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="hello@example.com"
            className="mt-3 h-14 w-full border border-[#0A0A0A]/15 bg-[#F7F5F0] px-4 outline-none focus:border-[#F22B2B]"
          />
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-2 border-[#0A0A0A]/10 bg-white p-6 sm:p-8">

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F22B2B]">
              04 — Newsletter
            </p>

            <h2 className="mt-2 text-xl font-bold text-[#0A0A0A]">
              Newsletter
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#777777]">
              Allow visitors to subscribe to The Next Angle newsletter.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setNewsletterEnabled(!newsletterEnabled)
            }
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              newsletterEnabled
                ? "bg-[#F22B2B]"
                : "bg-[#BBBBBB]"
            }`}
            aria-label="Toggle newsletter"
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                newsletterEnabled
                  ? "translate-x-6"
                  : "translate-x-1"
              }`}
            />
          </button>

        </div>

        <div className="mt-5 border-t border-[#0A0A0A]/10 pt-4">
          <p className="text-xs font-semibold text-[#666666]">
            Status:{" "}
            <span className="font-bold text-[#0A0A0A]">
              {newsletterEnabled ? "Enabled" : "Disabled"}
            </span>
          </p>
        </div>

      </section>

      {/* Save */}
      <div className="flex justify-end">

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex h-12 items-center gap-2 bg-[#F22B2B] px-7 text-sm font-bold text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" />

          {saving ? "Saving..." : "Save Settings"}
        </button>

      </div>

    </div>
  );
}