import { notFound } from "next/navigation";
import ArticleLayout from "@/components/article/ArticleLayout";
import { articles, getArticleBySlug } from "@/data/article";

type ArticlePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export default async function ArticlePage({
  params,
}: ArticlePageProps) {
  const { slug } = await params;

  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <ArticleLayout
      title={article.title}
      author={article.author}
      authorImage={article.authorImage}
      publishedAt={article.publishedAt}
      category={article.category}
      featuredImage={article.featuredImage}
      imageCaption={article.imageCaption}
    >
      {article.content.map((block, index) => {
        if (block.type === "paragraph") {
          return <p key={index}>{block.text}</p>;
        }

        if (block.type === "heading") {
          return <h2 key={index}>{block.text}</h2>;
        }

        if (block.type === "quote") {
          return <blockquote key={index}>{block.text}</blockquote>;
        }

        if (block.type === "image" && block.image) {
          return (
            <figure key={index}>
              <img
                src={block.image}
                alt={block.caption || ""}
                loading="lazy"
              />

              {block.caption && (
                <figcaption>{block.caption}</figcaption>
              )}
            </figure>
          );
        }

        return null;
      })}
    </ArticleLayout>
  );
}