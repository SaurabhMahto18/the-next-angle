import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/app/admin/settings/SettingsForm";
import {
  AlertCircle,
  Globe2,
  Image as ImageIcon,
  Mail,
  Search,
  Settings2,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Settings | TNA Admin",
  description:
    "Manage publication identity, SEO metadata, social sharing and reader communication settings.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

function SettingsLoading() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-slate-900">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-4 sm:px-5 lg:px-7">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="h-9 w-32 animate-pulse bg-slate-200" />
          <div className="h-5 w-36 animate-pulse bg-slate-200" />
        </header>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="h-5 w-40 animate-pulse bg-slate-200" />
          <div className="h-4 w-28 animate-pulse bg-slate-100" />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)] sm:p-4"
            >
              <div className="h-3 w-20 animate-pulse bg-slate-100" />
              <div className="mt-3 h-5 w-28 max-w-full animate-pulse bg-slate-200" />
              <div className="mt-2 h-3 w-full max-w-36 animate-pulse bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="mt-5 border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="h-8 w-8 animate-pulse bg-slate-200" />
            <div className="space-y-2">
              <div className="h-3 w-28 animate-pulse bg-slate-100" />
              <div className="h-4 w-40 animate-pulse bg-slate-200" />
            </div>
          </div>
          <div className="space-y-5 p-4 sm:p-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-3 w-28 animate-pulse bg-slate-200" />
                <div className="h-10 w-full animate-pulse border border-slate-200 bg-slate-50" />
              </div>
            ))}
            <div className="h-10 w-32 animate-pulse bg-slate-300" />
          </div>
        </div>
      </div>
    </main>
  );
}

async function AdminSettingsContent() {
  const supabase = await createClient();

  const { data: settings, error } = await supabase
    .from("site_settings")
    .select(
      "id, site_name, tagline, seo_title, seo_description, og_image_url, contact_email, newsletter_enabled"
    )
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Settings error:", error);
  }

  const defaultSettings = {
    id: settings?.id ?? "",
    site_name: settings?.site_name ?? "the next angle.",
    tagline: settings?.tagline ?? "SEE THE STORY DIFFERENTLY",
    seo_title:
      settings?.seo_title ?? "the next angle. | See the Story Differently",
    seo_description:
      settings?.seo_description ??
      "Stories, ideas and perspectives that help you see the story differently.",
    og_image_url: settings?.og_image_url ?? "",
    contact_email: settings?.contact_email ?? "",
    newsletter_enabled: settings?.newsletter_enabled ?? true,
  };

  const sections = [
    {
      title: "Publication identity",
      description: "Site name and editorial tagline",
      icon: Globe2,
      iconColor: "text-red-600",
      iconBg: "border-red-100 bg-red-50",
      accent: "border-t-2 border-t-red-500",
    },
    {
      title: "Search visibility",
      description: "SEO title and meta description",
      icon: Search,
      iconColor: "text-emerald-600",
      iconBg: "border-emerald-100 bg-emerald-50",
      accent: "border-t-2 border-t-emerald-500",
    },
    {
      title: "Social appearance",
      description: "Open Graph image for shared links",
      icon: ImageIcon,
      iconColor: "text-violet-600",
      iconBg: "border-violet-100 bg-violet-50",
      accent: "border-t-2 border-t-violet-500",
    },
    {
      title: "Reader communication",
      description: "Contact email and newsletter",
      icon: Mail,
      iconColor: "text-amber-600",
      iconBg: "border-amber-100 bg-amber-50",
      accent: "border-t-2 border-t-amber-500",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-slate-900">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-4 sm:px-5 lg:px-7">
        {/* Compact header, aligned with Categories and Authors pages */}
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Settings
          </h1>

          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span
              className={`h-2 w-2 ${
                error ? "bg-red-600" : "bg-emerald-600"
              }`}
            />
            <span className="font-medium text-slate-800">
              {error
                ? "Connection issue"
                : settings
                  ? "Settings loaded"
                  : "Default configuration"}
            </span>
          </div>
        </header>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <h2 className="text-sm font-semibold text-slate-800">
            Publication configuration
          </h2>
          <span className="text-xs text-slate-500">
            Manage site-wide settings
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Unable to retrieve saved settings. Default values are displayed.
              Check database permissions before saving changes.
            </p>
          </div>
        )}

        {/* Compact overview cards */}
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <article
                key={section.title}
                className={`flex min-w-0 items-center gap-3 border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition-colors hover:bg-slate-50/70 sm:p-4 ${section.accent}`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center border ${section.iconBg}`}>
                  <Icon className={`h-[18px] w-[18px] ${section.iconColor}`} strokeWidth={2.1} />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-xs font-semibold text-slate-900 sm:text-sm">
                    {section.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500 sm:text-xs">
                    {section.description}
                  </p>
                </div>
              </article>
            );
          })}
        </section>

        {/* Publication identity preview */}
        <section className="mt-4 flex flex-col gap-3 border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)] sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Publication identity preview
            </p>
            <h2 className="mt-1 truncate text-lg font-bold tracking-tight text-slate-950">
              {defaultSettings.site_name}
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {defaultSettings.tagline}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <ShieldCheck className="h-4 w-4 text-emerald-600" strokeWidth={2.2} />
            <span>Administrative controls</span>
          </div>
        </section>

        {/* Existing form retained; all field and save behavior stays in SettingsForm */}
        <section className="mt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-950">
                Site configuration
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Update publication identity, SEO, social sharing and contact settings.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Settings2 className="h-4 w-4 text-red-600" strokeWidth={2.2} />
              <span>
                Newsletter {defaultSettings.newsletter_enabled ? "enabled" : "disabled"}
              </span>
            </div>
          </div>

          <div className="border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.08)] sm:p-5 lg:p-6">
            <SettingsForm settings={defaultSettings} />
          </div>
        </section>

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[10px] text-slate-500">
          <span className="font-semibold uppercase tracking-[0.12em]">
            The Next Angle / Settings
          </span>
          <span>See the story differently.</span>
        </footer>
      </div>
    </main>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<SettingsLoading />}>
      <AdminSettingsContent />
    </Suspense>
  );
}
