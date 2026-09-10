import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/app/admin/settings/SettingsForm";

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
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-5xl">

        {/* Header */}
        <div className="border-b-2 border-[#0A0A0A] pb-7">

          <div className="mb-3 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F22B2B]" />

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F22B2B]">
              Configuration
            </p>
          </div>

          <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-5xl">
            Settings
          </h1>

          <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-[#555555]">
            Manage the publication identity, SEO defaults and newsletter
            settings for The Next Angle.
          </p>

        </div>

        <section className="mt-8">
          <SettingsForm settings={defaultSettings} />
        </section>

      </div>
    </main>
  );
}