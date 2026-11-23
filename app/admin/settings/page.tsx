import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/app/admin/settings/SettingsForm";
import {
  AlertCircle,
  ArrowUpRight,
  Globe2,
  Image as ImageIcon,
  Mail,
  Search,
  Settings2,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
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

  const overview = [
    {
      number: "01",
      title: "Publication identity",
      description: "Name and editorial positioning",
      status: "Core settings",
      icon: Globe2,
    },
    {
      number: "02",
      title: "Search visibility",
      description: "SEO metadata and search presentation",
      status: "SEO controls",
      icon: Search,
    },
    {
      number: "03",
      title: "Social appearance",
      description: "Open Graph image and sharing identity",
      status: "Social metadata",
      icon: ImageIcon,
    },
    {
      number: "04",
      title: "Communication",
      description: "Contact email and newsletter settings",
      status: "Reader engagement",
      icon: Mail,
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F7F6F2] text-[#24262B]">
      <div className="mx-auto w-full max-w-[1340px] px-3 py-4 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        <header className="border-b border-[#24262B]/15 pb-6 sm:pb-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2 w-2 bg-[#D52B2B]" />
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
                  System / Configuration
                </p>
              </div>
              <h1 className="text-[2.65rem] font-black leading-none tracking-[-0.06em] sm:text-5xl lg:text-6xl">
                Settings<span className="text-[#D52B2B]">.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#666A70]">
                Control how The Next Angle appears across the web. Manage
                publication identity, search visibility, social sharing and
                reader communication from one place.
              </p>
            </div>

            <div className="flex items-center gap-3 border border-[#24262B]/10 bg-white p-3 sm:min-w-[220px] sm:p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#24262B] text-white">
                <Settings2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#92959A]">
                  Configuration status
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`h-2 w-2 ${error ? "bg-[#D52B2B]" : "bg-[#6F987B]"}`}
                  />
                  <p className="text-xs font-bold">
                    {error
                      ? "Connection issue"
                      : settings
                        ? "Settings loaded"
                        : "Default configuration"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 border-l-[3px] border-[#D52B2B] bg-white p-4"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D52B2B]" />
            <div>
              <p className="text-xs font-bold">Unable to retrieve saved settings</p>
              <p className="mt-1 text-xs leading-5 text-[#777B80]">
                Default values are displayed. Check the database connection and
                permissions before saving changes.
              </p>
            </div>
          </div>
        )}

        <section className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:gap-3 xl:grid-cols-4">
          {overview.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.number}
                className="group relative min-w-0 border border-[#24262B]/10 bg-white p-3 transition-colors hover:border-[#D52B2B]/40 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-black tracking-[0.15em] text-[#D52B2B]">
                    {item.number}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center bg-[#F7F6F2] text-[#D52B2B] sm:h-9 sm:w-9">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h2 className="mt-3 text-xs font-black leading-4 sm:mt-5 sm:text-sm">
                  {item.title}
                </h2>
                <p className="mt-1 min-h-8 text-[10px] leading-4 text-[#85898E] sm:text-xs">
                  {item.description}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#24262B]/10 pt-3">
                  <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#999DA2]">
                    {item.status}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#D52B2B]" />
                </div>
                <span className="absolute bottom-0 left-0 h-[3px] w-full scale-x-0 bg-[#D52B2B] transition-transform group-hover:scale-x-100" />
              </article>
            );
          })}
        </section>

        <section className="mt-6 grid overflow-hidden border border-[#24262B] bg-[#24262B] lg:grid-cols-[1.3fr_0.7fr]">
          <div className="p-5 text-white sm:p-8 lg:p-10">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#D52B2B]" />
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/55">
                Publication identity
              </p>
            </div>
            <h2 className="mt-6 break-words text-3xl font-black tracking-[-0.055em] sm:mt-8 sm:text-5xl">
              {defaultSettings.site_name}
              <span className="text-[#D52B2B]">.</span>
            </h2>
            <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.18em] text-white/55">
              {defaultSettings.tagline}
            </p>
            <div className="mt-6 h-px bg-white/15 sm:mt-8" />
            <p className="mt-4 max-w-lg text-xs leading-6 text-white/60">
              Your publication identity defines how readers recognize The Next
              Angle across articles, search results and social platforms.
            </p>
          </div>
          <div className="flex flex-col justify-between bg-[#D52B2B] p-5 text-white sm:p-8">
            <div>
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/70">
                Editorial philosophy
              </p>
              <h3 className="mt-4 text-2xl font-black leading-tight tracking-[-0.04em] sm:mt-5 sm:text-3xl">
                See the story.
                <br />
                Differently.
              </h3>
            </div>
            <div className="mt-8 flex items-center justify-between border-t border-white/30 pt-4">
              <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/75">
                The Next Angle
              </p>
              <Globe2 className="h-5 w-5" />
            </div>
          </div>
        </section>

        <section className="mt-8 sm:mt-11">
          <div className="flex flex-col gap-2 border-b border-[#24262B]/15 pb-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:pb-5">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D52B2B]">
                Publication control
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-[-0.045em] sm:text-3xl">
                Site Configuration
              </h2>
              <p className="mt-2 text-xs leading-5 text-[#85898E]">
                Update the settings that define your publication&apos;s digital
                identity.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.14em] text-[#85898E]">
              <ShieldCheck className="h-4 w-4 text-[#D52B2B]" />
              Administrative controls
            </div>
          </div>

          <div className="mt-4 border border-[#24262B]/10 bg-white sm:mt-5">
            <div className="flex flex-col gap-3 border-b border-[#24262B]/10 bg-[#F2F1EB] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center bg-[#24262B] text-white">
                  <Settings2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#92959A]">
                    Configuration panel
                  </p>
                  <h3 className="mt-1 text-sm font-black">Publication Defaults</h3>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.12em] text-[#777B80]">
                <span
                  className={`h-2 w-2 ${defaultSettings.newsletter_enabled ? "bg-[#6F987B]" : "bg-[#A0A0A0]"}`}
                />
                Newsletter {defaultSettings.newsletter_enabled ? "enabled" : "disabled"}
              </div>
            </div>
            <div className="p-3 sm:p-6 lg:p-8">
              <SettingsForm settings={defaultSettings} />
            </div>
          </div>
        </section>

        <section className="mt-5 grid gap-2 sm:grid-cols-2 sm:gap-3">
          <div className="flex items-start gap-3 border border-[#24262B]/10 bg-white p-4 sm:p-5">
            <Search className="mt-0.5 h-4 w-4 shrink-0 text-[#D52B2B]" />
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.14em]">
                Search visibility
              </p>
              <p className="mt-2 text-[10px] leading-5 text-[#85898E]">
                SEO titles and descriptions help search engines understand your
                publication. Keep them relevant and descriptive.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 border border-[#24262B]/10 bg-white p-4 sm:p-5">
            <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#D52B2B]" />
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.14em]">
                Social sharing
              </p>
              <p className="mt-2 text-[10px] leading-5 text-[#85898E]">
                Your Open Graph image can influence how publication links appear
                when shared on supported social platforms.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[#24262B]/15 pt-4 sm:flex-row sm:items-center">
          <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#999DA2]">
            The Next Angle / Publication Settings
          </p>
          <p className="text-[8px] font-medium uppercase tracking-[0.12em] text-[#B0B2B5]">
            See the story differently.
          </p>
        </footer>
      </div>
    </main>
  );
}
