import type {
  EpaperArticle,
  EpaperLayout,
  EpaperPage,
  EpaperStory,
} from "./types";

function createId() {
  return crypto.randomUUID();
}

function cleanText(value: string | null | undefined) {
  return (value ?? "").trim();
}

function createStory(article: EpaperArticle, index: number): EpaperStory {
  const content = cleanText(article.content);

  const excerpt =
    cleanText(article.excerpt) ||
    cleanText(article.subtitle) ||
    content
      .replace(/[#>*_`[\]()!-]/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, 360);

  return {
    id: createId(),
    articleId: article.id,
    title: cleanText(article.title),
    subtitle: cleanText(article.subtitle),
    excerpt,
    content,
    imageUrl: cleanText(article.cover_image_url),
    category: cleanText(article.category),
    author: cleanText(article.author),
    layout: index === 0 ? "lead" : index < 3 ? "standard" : "compact",
    imagePosition: article.cover_image_url ? "top" : "none",
    imageHeight: index === 0 ? 220 : 140,
  };
}

export function composeEpaper(
  articles: EpaperArticle[],
  storiesPerPage = 4
): EpaperLayout {
  const safeArticles = articles.filter(
    (article) => article.id && cleanText(article.title)
  );

  const pages: EpaperPage[] = [];

  for (let index = 0; index < safeArticles.length; index += storiesPerPage) {
    const group = safeArticles.slice(index, index + storiesPerPage);

    const stories = group.map((article, storyIndex) =>
      createStory(article, storyIndex)
    );

    pages.push({
      id: createId(),
      number: pages.length + 1,
      title: pages.length === 0 ? "Front Page" : `Page ${pages.length + 1}`,
      stories,
    });
  }

  if (pages.length === 0) {
    pages.push({
      id: createId(),
      number: 1,
      title: "Front Page",
      stories: [],
    });
  }

  return {
    version: 1,
    pageSize: "A4",
    orientation: "portrait",
    pages,
  };
}