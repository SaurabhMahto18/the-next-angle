
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/app/admin/settings/SettingsForm";

import {
  Globe2,
  Mail,
  Search,
  Settings2,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  ArrowUpRight,
  Image as ImageIcon,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const supabase = await createClient();

  const { data: settings, error } = await supabase
    .from("site_settings")
    .select(`
      id,
      site_name,
      tagline,
      seo_title,
      seo_description,
      og_image_url,
      contact_email,
      newsletter_enabled
    `)
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Settings error:", error);
  }

  const defaultSettings = {
    id: settings?.id ?? "",
    site_name: settings?.site_name ?? "the next angle.",
    tagline:
      settings?.tagline ?? "SEE THE STORY DIFFERENTLY",
    seo_title:
      settings?.seo_title ??
      "the next angle. | See the Story Differently",
    seo_description:
      settings?.seo_description ??
      "Stories, ideas and perspectives that help you see the story differently.",
    og_image_url: settings?.og_image_url ?? "",
    contact_email: settings?.contact_email ?? "",
    newsletter_enabled:
      settings?.newsletter_enabled ?? true,
  };

  const configurationItems = [
    {
      number: "01",
      label: "Publication Identity",
      description: "Name and editorial positioning",
      icon: Globe2,
      status: "Core settings",
    },
    {
      number: "02",
      label: "Search Visibility",
      description: "SEO metadata and search presentation",
      icon: Search,
      status: "SEO controls",
    },
    {
      number: "03",
      label: "Social Appearance",
      description: "Open Graph image and sharing identity",
      icon: ImageIcon,
      status: "Social metadata",
    },
    {
      number: "04",
      label: "Communication",
      description: "Contact email and newsletter settings",
      icon: Mail,
      status: "Reader engagement",
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">

        {/* HEADER */}

        <header className="border-b-2 border-[#0A0A0A] pb-7 lg:pb-9">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#F22B2B]">
                  System / Configuration
                </p>
              </div>

              <h1 className="text-4xl font-black tracking-[-0.06em] sm:text-5xl lg:text-6xl">
                Settings<span className="text-[#F22B2B]">.</span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#666]">
                Control how The Next Angle appears across the web.
                Manage publication identity, search visibility,
                social sharing and reader communication from one place.
              </p>
            </div>

            {/* CONFIGURATION STATUS */}

            <div className="flex items-center gap-4 border border-[#0A0A0A]/10 bg-white px-5 py-4">
              <div className="flex h-10 w-10 items-center justify-center bg-[#0A0A0A] text-white">
                <Settings2 className="h-4 w-4" />
              </div>

              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.17em] text-[#999]">
                  Configuration Status
                </p>

                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`h-2 w-2 ${
                      error ? "bg-[#F22B2B]" : "bg-[#16A36A]"
                    }`}
                  />

                  <p className="text-xs font-bold">
                    {error
                      ? "Connection Issue"
                      : settings
                        ? "Settings Loaded"
                        : "Default Configuration"}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </header>

        {/* ERROR NOTICE */}

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 border-l-[3px] border-[#F22B2B] bg-white px-5 py-4"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F22B2B]" />

            <div>
              <p className="text-xs font-bold">
                Unable to retrieve saved settings
              </p>

              <p className="mt-1 text-xs leading-5 text-[#888]">
                Default values are being displayed. Changes may require
                checking your database connection and permissions.
              </p>
            </div>
          </div>
        )}

        {/* QUICK OVERVIEW */}

        <section className="mt-7 grid gap-px border border-[#0A0A0A]/10 bg-[#0A0A0A]/10 sm:grid-cols-2 xl:grid-cols-4">

          {configurationItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.number}
                className="group relative bg-white px-5 py-6 transition-colors hover:bg-[#0A0A0A] hover:text-white sm:px-6"
              >
                {index === 0 && (
                  <span className="absolute left-0 top-0 h-[3px] w-12 bg-[#F22B2B]" />
                )}

                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black tracking-[0.16em] text-[#F22B2B]">
                    {item.number}
                  </span>

                  <Icon className="h-4 w-4 text-[#999] transition-colors group-hover:text-[#F22B2B]" />
                </div>

                <h2 className="mt-6 text-sm font-black tracking-[-0.02em]">
                  {item.label}
                </h2>

                <p className="mt-1 text-[10px] leading-5 text-[#999] group-hover:text-white/50">
                  {item.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-[#0A0A0A]/10 pt-3 group-hover:border-white/15">
                  <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#AAA]">
                    {item.status}
                  </span>

                  <ArrowUpRight className="h-3.5 w-3.5 text-[#F22B2B]" />
                </div>
              </div>
            );
          })}

        </section>

        {/* PUBLICATION IDENTITY BANNER */}

        <section className="mt-8 grid gap-px border border-[#0A0A0A] bg-[#0A0A0A] lg:grid-cols-[1.3fr_0.7fr]">

          <div className="p-6 text-white sm:p-8 lg:p-10">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#F22B2B]" />

              <p className="text-[8px] font-black uppercase tracking-[0.22em] text-white/50">
                Publication Identity
              </p>
            </div>

            <h2 className="mt-8 max-w-xl text-3xl font-black tracking-[-0.055em] sm:text-4xl lg:text-5xl">
              {defaultSettings.site_name}
              <span className="text-[#F22B2B]">.</span>
            </h2>

            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              {defaultSettings.tagline}
            </p>

            <div className="mt-8 h-px w-full bg-white/15" />

            <p className="mt-5 max-w-lg text-xs leading-6 text-white/55">
              Your publication identity defines how readers recognize
              The Next Angle across articles, search results and social platforms.
            </p>
          </div>

          <div className="flex flex-col justify-between bg-[#F22B2B] p-6 text-white sm:p-8">
            <div>
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/65">
                Editorial Philosophy
              </p>

              <h3 className="mt-5 text-2xl font-black leading-tight tracking-[-0.04em] sm:text-3xl">
                See the story.
                <br />
                Differently.
              </h3>
            </div>

            <div className="mt-10 flex items-center justify-between border-t border-white/30 pt-5">
              <p className="text-[8px] font-bold uppercase tracking-[0.17em] text-white/75">
                The Next Angle
              </p>

              <Globe2 className="h-5 w-5" />
            </div>
          </div>

        </section>

        {/* SETTINGS FORM HEADING */}

        <section className="mt-11">

          <div className="flex flex-col justify-between gap-4 border-b border-[#0A0A0A]/15 pb-5 sm:flex-row sm:items-end">

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Publication Control
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.045em] sm:text-3xl">
                Site Configuration
              </h2>

              <p className="mt-2 text-xs leading-5 text-[#888]">
                Update the settings that define your publication&apos;s
                digital identity.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.15em] text-[#999]">
              <ShieldCheck className="h-4 w-4 text-[#F22B2B]" />
              Administrative Controls
            </div>

          </div>

          {/* SETTINGS FORM */}

          <div className="mt-5 border border-[#0A0A0A]/10 bg-white">

            <div className="flex flex-col justify-between gap-4 border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-5 sm:flex-row sm:items-center sm:px-7">

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-[#0A0A0A] text-white">
                  <Settings2 className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#999]">
                    Configuration Panel
                  </p>

                  <h3 className="mt-1 text-sm font-black">
                    Publication Defaults
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 ${
                    defaultSettings.newsletter_enabled
                      ? "bg-[#16A36A]"
                      : "bg-[#999]"
                  }`}
                />

                <p className="text-[8px] font-bold uppercase tracking-[0.13em] text-[#888]">
                  Newsletter{" "}
                  {defaultSettings.newsletter_enabled
                    ? "Enabled"
                    : "Disabled"}
                </p>
              </div>

            </div>

            <div className="p-5 sm:p-7 lg:p-9">
              <SettingsForm settings={defaultSettings} />
            </div>

          </div>

        </section>

        {/* INFORMATION STRIP */}

        <section className="mt-6 grid gap-px border border-[#0A0A0A]/10 bg-[#0A0A0A]/10 sm:grid-cols-2">

          <div className="flex items-start gap-3 bg-white p-5 sm:p-6">
            <Search className="mt-0.5 h-4 w-4 shrink-0 text-[#F22B2B]" />

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.15em]">
                Search Visibility
              </p>

              <p className="mt-2 text-[10px] leading-5 text-[#888]">
                SEO titles and descriptions help search engines understand
                your publication. Keep them relevant and descriptive.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white p-5 sm:p-6">
            <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#F22B2B]" />

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.15em]">
                Social Sharing
              </p>

              <p className="mt-2 text-[10px] leading-5 text-[#888]">
                Your Open Graph image can influence how publication links
                appear when shared on supported social platforms.
              </p>
            </div>
          </div>

        </section>

        {/* FOOTER */}

        <footer className="mt-6 flex flex-col justify-between gap-3 border-t border-[#0A0A0A]/15 pt-5 sm:flex-row sm:items-center">

          <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#999]">
            The Next Angle / Publication Settings
          </p>

          <p className="text-[8px] font-medium uppercase tracking-[0.13em] text-[#AAA]">
            See the story differently.
          </p>

        </footer>

        <div className="h-8" />

      </div>
    </main>
  );
}
