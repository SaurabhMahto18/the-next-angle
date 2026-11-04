"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function getArticleId(formData: FormData): string {
  const articleId = formData.get("articleId");

  if (typeof articleId !== "string" || !articleId.trim()) {
    throw new Error("A valid visual story ID is required.");
  }

  return articleId.trim();
}

function refreshVisualStories() {
  revalidatePath("/admin/visual-stories");
  revalidatePath("/");
}

/** Move a visual story into the admin archive. */
export async function archiveVisualStory(formData: FormData) {
  const articleId = getArticleId(formData);
  const supabase = await createClient();

  const { error } = await supabase
    .from("articles")
    .update({
      status: "archived",
      published_at: null,
      scheduled_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", articleId)
    .eq("is_visual_story", true);

  if (error) {
    console.error("Archive visual story failed:", error);
    throw new Error("Unable to archive this visual story.");
  }

  refreshVisualStories();
}

/** Restore an archived visual story as a draft for editorial review. */
export async function restoreVisualStory(formData: FormData) {
  const articleId = getArticleId(formData);
  const supabase = await createClient();

  const { error } = await supabase
    .from("articles")
    .update({
      status: "draft",
      published_at: null,
      scheduled_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", articleId)
    .eq("is_visual_story", true)
    .eq("status", "archived");

  if (error) {
    console.error("Restore visual story failed:", error);
    throw new Error("Unable to restore this visual story.");
  }

  refreshVisualStories();
}

/** Permanently delete a visual story article. Related-row cleanup depends on the database foreign-key rules. */
export async function deleteVisualStory(formData: FormData) {
  const articleId = getArticleId(formData);
  const supabase = await createClient();

  const { error } = await supabase
    .from("articles")
    .delete()
    .eq("id", articleId)
    .eq("is_visual_story", true)
    .eq("status", "archived");

  if (error) {
    console.error("Delete visual story failed:", error);
    throw new Error(
      "Unable to permanently delete this visual story. Check related records and database delete rules."
    );
  }

  refreshVisualStories();
}
