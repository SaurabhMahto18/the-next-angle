export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorImage: string;
  publishedAt: string;
  featuredImage: string;
  imageCaption?: string;
  content: {
    type: "paragraph" | "heading" | "quote" | "image";
    text?: string;
    image?: string;
    caption?: string;
  }[];
};

export const articles: Article[] = [
  {
    slug: "chinas-rise-and-new-multipolar-global-order",

    title: "China Watch: China’s Rise and the New Multipolar Global Order",

    excerpt:
      "China’s rise is reshaping the global economic order, fostering new regional alliances like BRICS and the Shanghai Cooperation Organisation.",

    category: "Geopolitics",

    author: "David Mahon",

    authorImage: "/images/authors/david-mahon.jpg",

    publishedAt: "SEPTEMBER 10, 2026 06:09 EDT",

    featuredImage: "/images/articles/china-global-order.jpg",

    imageCaption: "Via Shutterstock.",

    content: [
      {
        type: "paragraph",
        text:
          "The momentum of China’s uneven recovery continued into the first six months of this year, but amid a decline in many sectors.",
      },

      {
        type: "paragraph",
        text:
          "Fixed asset investment fell 2.6% year-on-year by the end of 2025 and continued to fall into the first two quarters of 2026.",
      },

      {
        type: "heading",
        text: "A recovery marked by uneven growth",
      },

      {
        type: "paragraph",
        text:
          "China’s economic recovery remains uneven across sectors, with private investment and services facing continued pressure.",
      },

      {
        type: "quote",
        text:
          "The next phase of growth will depend on investment, productivity, and consumer confidence.",
      },
    ],
  },

  {
    slug: "china-turns-tariff-war-into-strategic-opportunity",

    title:
      "China Turns Tariff War Into Strategic Opportunity Against United States",

    excerpt:
      "US President Donald Trump raised tariffs on Chinese goods to cut the US trade deficit and push firms to leave.",

    category: "Economy",

    author: "Jiahao Yuan",

    authorImage: "/images/authors/jiahao-yuan.jpg",

    publishedAt: "JUNE 5, 2025",

    featuredImage: "/images/articles/china-us-tariff.jpg",

    imageCaption: "Via Shutterstock.",

    content: [
      {
        type: "paragraph",
        text:
          "The intensifying tariff dispute between China and the United States has created new challenges for global trade.",
      },

      {
        type: "paragraph",
        text:
          "However, the conflict has also encouraged China to explore new markets, strengthen domestic production, and deepen regional partnerships.",
      },

      {
        type: "heading",
        text: "A changing global trade landscape",
      },

      {
        type: "paragraph",
        text:
          "Businesses are adjusting their supply chains while governments reassess their economic strategies.",
      },
    ],
  },

  {
    slug: "china-debt-crisis-explained",

    title: "The Enigma of China’s Debt Crisis — Explained",

    excerpt:
      "China's economy is grappling with a mounting debt crisis, particularly at the local government level, driven by fiscal pressure.",

    category: "Finance",

    author: "The Next Angle",

    authorImage: "/images/authors/default-author.jpg",

    publishedAt: "MAY 18, 2025",

    featuredImage: "/images/articles/china-debt-crisis.jpg",

    imageCaption: "Via Shutterstock.",

    content: [
      {
        type: "paragraph",
        text:
          "China’s debt challenge has become one of the most important questions facing its economic future.",
      },

      {
        type: "paragraph",
        text:
          "Local governments, property markets, and weaker investment have added pressure to the broader financial system.",
      },

      {
        type: "heading",
        text: "Why the debt problem matters",
      },

      {
        type: "paragraph",
        text:
          "The scale and structure of debt will influence growth, public spending, and financial stability in the years ahead.",
      },
    ],
  },
];

export function getArticleBySlug(slug: string) {
  return articles.find((article) => article.slug === slug);
}