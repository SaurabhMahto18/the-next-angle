export type EpaperArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  published_at: string | null;
  reading_time: number | null;
  category: string | null;
  author: string | null;
};

export type EpaperStory = {
  id: string;
  articleId: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  category: string;
  author: string;
  layout: "lead" | "standard" | "compact";
  imagePosition: "top" | "left" | "right" | "none";
  imageHeight: number;
};

export type EpaperPage = {
  id: string;
  number: number;
  title: string;
  stories: EpaperStory[];
};

export type EpaperLayout = {
  version: 1;
  pageSize: "A4";
  orientation: "portrait";
  pages: EpaperPage[];
};

export type EpaperEdition = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  edition_date: string;
  page_count: number;
  status: "draft" | "published" | "archived";
  pdf_path: string | null;
  layout_json: EpaperLayout | null;
  source_article_ids: string[] | null;
};