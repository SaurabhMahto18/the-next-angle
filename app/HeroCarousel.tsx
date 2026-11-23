import HeroCarouselClient from "@/app/HeroCarouselClient";

type Relation = {
  name: string;
  slug: string;
};

type HeroArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  reading_time?: number | null;
  cover_image_url?: string | null;
  categories?: Relation | Relation[] | null;
  authors?: Relation | Relation[] | null;
};

export default function HeroCarousel({
  articles,
}: {
  articles: HeroArticle[];
}) {
  return <HeroCarouselClient articles={articles} />;
}