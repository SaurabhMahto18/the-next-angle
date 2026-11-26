import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ArticleContentReveal from "./ArticleContentReveal";

type ArticleContentProps = {
  content: string;
};

export default function ArticleContent({
  content,
}: ArticleContentProps) {
  return (
    <ArticleContentReveal>
      <div
        className="
          prose
          prose-neutral
          max-w-none
          font-serif

          prose-headings:font-serif
          prose-headings:font-bold
          prose-headings:tracking-[-0.02em]
          prose-headings:text-black

          prose-p:font-serif
          prose-p:text-[16px]
          prose-p:leading-[1.8]
          prose-p:text-black/85

          prose-a:text-[#D52B2B]
          prose-a:no-underline
          hover:prose-a:underline

          prose-strong:text-black

          prose-img:w-full
          prose-img:object-cover

          prose-blockquote:border-l-2
          prose-blockquote:border-[#D52B2B]
          prose-blockquote:font-serif
          prose-blockquote:text-black/70

          prose-li:font-serif
          prose-li:text-black/85

          sm:prose-p:text-[17px]
          sm:prose-p:leading-[1.85]
        "
      >
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content}
        </ReactMarkdown>
      </div>
    </ArticleContentReveal>
  );
}
