import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/app/admin/settings/SettingsForm";
import {
  Globe2,
  Mail,
  Search,
  Settings2,
  Sparkles,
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

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">

      <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header className="border-b-2 border-[#0A0A0A] pb-8">

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

            <div>

              <div className="mb-4 flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[#F22B2B]" />

                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#F22B2B]">
                  System Configuration
                </p>
              </div>

              <h1 className="text-5xl font-black tracking-[-0.065em] sm:text-6xl">
                Settings
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#666]">
                Manage the publication identity, search visibility,
                communication details and newsletter behaviour of
                The Next Angle.
              </p>

            </div>

            {/* STATUS BLOCK */}

            <div className="flex items-center border border-[#0A0A0A]/10 bg-white px-5 py-4">

              <div className="flex h-9 w-9 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
                <Settings2 className="h-4 w-4 text-[#F22B2B]" />
              </div>

              <div className="ml-3">

                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                  Configuration
                </p>

                <p className="mt-1 text-xs font-bold">
                  Publication Controls
                </p>

              </div>

            </div>

          </div>

        </header>

        {/* =====================================================
            CONFIGURATION OVERVIEW
        ===================================================== */}

        <section className="mt-7 grid border border-[#0A0A0A]/10 bg-white md:grid-cols-3">

          <OverviewItem
            icon={<Globe2 className="h-4 w-4" />}
            label="Identity"
            description="Site name & publication tagline"
            accent
          />

          <OverviewItem
            icon={<Search className="h-4 w-4" />}
            label="SEO"
            description="Search titles & descriptions"
          />

          <OverviewItem
            icon={<Mail className="h-4 w-4" />}
            label="Communication"
            description="Contact & newsletter controls"
          />

        </section>

        {/* =====================================================
            SETTINGS AREA
        ===================================================== */}

        <section className="mt-10">

          <div className="flex flex-col justify-between gap-3 border-b border-[#0A0A0A]/15 pb-4 sm:flex-row sm:items-end">

            <div>

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F22B2B]">
                Publication Control
              </p>

              <h2 className="mt-1 text-2xl font-black tracking-[-0.04em]">
                Site Configuration
              </h2>

            </div>

            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.13em] text-[#999]">
              <Sparkles className="h-3.5 w-3.5 text-[#F22B2B]" />
              Editorial System
            </div>

          </div>

          {/* FORM CONTAINER */}

          <div className="mt-5 border border-[#0A0A0A]/10 bg-white">

            <div className="border-b border-[#0A0A0A]/10 bg-[#FAF9F6] px-5 py-4 sm:px-7">

              <div className="flex items-center gap-3">

                <div className="flex h-8 w-8 items-center justify-center bg-[#0A0A0A] text-white">
                  <Settings2 className="h-3.5 w-3.5" />
                </div>

                <div>

                  <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#999]">
                    Configuration Panel
                  </p>

                  <p className="mt-0.5 text-sm font-bold">
                    Publication Defaults
                  </p>

                </div>

              </div>

            </div>

            <div className="p-5 sm:p-7 lg:p-8">
              <SettingsForm settings={defaultSettings} />
            </div>

          </div>

        </section>

        {/* =====================================================
            FOOTER NOTE
        ===================================================== */}

        <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[#0A0A0A]/10 pt-4 sm:flex-row sm:items-center">

          <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#999]">
            The Next Angle · Publication Settings
          </p>

          <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-[#AAA]">
            Changes affect publication defaults
          </p>

        </div>

        <div className="h-12" />

      </div>
    </main>
  );
}

/* =========================================================
   OVERVIEW ITEM
========================================================= */

function OverviewItem({
  icon,
  label,
  description,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  accent?: boolean;
}) {
  return (
    <div className="relative border-b border-[#0A0A0A]/10 px-5 py-6 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 sm:px-6">

      {accent && (
        <span className="absolute left-0 top-0 h-[3px] w-12 bg-[#F22B2B]" />
      )}

      <div className="flex items-start gap-3">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#0A0A0A]/10 bg-[#F7F5F0]">
          <span className="text-[#F22B2B]">
            {icon}
          </span>
        </div>

        <div>

          <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#999]">
            {label}
          </p>

          <p className="mt-1 text-sm font-bold">
            {description}
          </p>

        </div>

      </div>

    </div>
  );
}