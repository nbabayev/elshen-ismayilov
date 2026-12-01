"use client";
import { ArticleCard } from "@/app/components/molecules/ArticleCard/ArticleCard";
import Link from "next/link";
import type { ArticleDataProps } from "@/app/components/molecules/ArticleCard/ArticleCard";
import type { SelectedArticleWithArticle } from "@/app/types";

function toArticleCardData(
  article: SelectedArticleWithArticle["article"]
): ArticleDataProps {
  return {
    Image: article.Image ?? "",
    Title: article.Title,
    CreatedDate:
      article.CreatedDate instanceof Date
        ? article.CreatedDate.toISOString()
        : String(article.CreatedDate),
    ViewCount: article.ViewCount ?? 0,
    ShortDescription: article.ShortDescription ?? "",
  };
}

type HomeArticleItem = SelectedArticleWithArticle | SelectedArticleWithArticle["article"];

const Articles = ({ data }: { data?: HomeArticleItem[] }) => {
  if (!data?.length) return null;

  // `data` elementləri seçilmiş məqalələr üçün `{ selectionId, selectedDate, article }`
  // formasındadır. Kartlara ötürülməzdən əvvəl faktiki məqalə obyektini açırıq.
  const [firstItem, ...restItems] = data;
  const firstArticle =
    "article" in firstItem && firstItem.article
      ? firstItem.article
      : (firstItem as SelectedArticleWithArticle["article"]);

  return (
    <div className="pl-5 pr-5 md:pl-0 md:pr-0 grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-8 items-start">
      {/* SOL - BÖYÜK CARD */}
      <div>
        <Link href={`/articles/${firstArticle.Slug}`} key={firstArticle.Id}>
          <ArticleCard data={toArticleCardData(firstArticle)} highlighted={true} />
        </Link>
      </div>

      {/* SAĞ - KIÇIK CARD-LAR */}
      <div className="flex flex-col gap-6">
        {restItems.map((item) => {
          const article =
            "article" in item && item.article
              ? item.article
              : (item as SelectedArticleWithArticle["article"]);
          return (
            <Link href={`/articles/${article.Slug}`} key={article.Id}>
              <ArticleCard
                key={article.Id}
                data={toArticleCardData(article)}
                highlighted={false}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Articles;
