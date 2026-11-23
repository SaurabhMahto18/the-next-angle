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

export default async function ArticlePage({ params }: ArticlePageProps) {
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
      <div className="article-body mx-auto w-full max-w-[760px]">
        {article.content.map((block, index) => {
          if (block.type === "paragraph") {
            return (
              <p
                key={index}
                className="my-0 mb-7 text-[16px] leading-[1.9] text-[#454545] sm:mb-8 sm:text-[17px] sm:leading-[1.95] [&:first-child]:text-[18px] [&:first-child]:leading-[1.8] [&:first-child]:text-[#292929] sm:[&:first-child]:text-[19px]"
              >
                {block.text}
              </p>
            );
          }

          if (block.type === "heading") {
            return (
              <h2
                key={index}
                className="mb-5 mt-12 border-l-[3px] border-[#D52B2B] pl-4 font-serif text-[25px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#24262B] sm:mb-6 sm:mt-14 sm:text-[30px]"
              >
                {block.text}
              </h2>
            );
          }

          if (block.type === "quote") {
            return (
              <blockquote
                key={index}
                className="my-10 border-y border-[#24262B]/12 bg-white px-6 py-7 sm:my-12 sm:px-9 sm:py-9"
              >
                <span
                  aria-hidden="true"
                  className="mb-2 block font-serif text-4xl leading-none text-[#D52B2B]"
                >
                  “
                </span>
                <p className="font-serif text-[21px] font-medium leading-[1.5] tracking-[-0.02em] text-[#292929] sm:text-[25px]">
                  {block.text}
                </p>
              </blockquote>
            );
          }

          if (block.type === "image" && block.image) {
            return (
              <figure
                key={index}
                className="my-10 w-full sm:my-12"
              >
                <div className="overflow-hidden bg-[#EDEAE0]">
                  <img
                    src={block.image}
                    alt={block.caption || `Illustration for ${article.title}`}
                    loading="lazy"
                    decoding="async"
                    className="h-auto max-h-[680px] w-full object-cover"
                  />
                </div>

                {block.caption && (
                  <figcaption className="mt-3 border-l-2 border-[#D52B2B] pl-3 text-[11px] leading-5 text-[#777] sm:text-xs">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          return null;
        })}
      </div>
    </ArticleLayout>
  );
}
