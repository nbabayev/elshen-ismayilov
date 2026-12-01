import {
  ArticleCard,
  type ArticleDataProps,
} from "@/app/components/molecules/ArticleCard/ArticleCard";
import Pagination from "@/app/components/layouts/pagination";
import Link from "next/link";

type ArticleListItem = {
  Slug: string;
  Id?: number;
  Image?: string;
  Title?: string;
  CreatedDate?: string;
  ViewCount?: number;
  ShortDescription?: string;
};

type ArticleListData = {
  data?: ArticleListItem[];
  total?: number;
  length?: number;
};

type ArticleDataUIProps = {
  data?: ArticleListData;
  paginationOption?: { page?: number };
  setCurrentPage: (page: number) => void;
  columns?: 3 | 4;
  isLoading?: boolean;
};

const ArticleDataUI = ({
  data,
  paginationOption,
  setCurrentPage,
  columns = 3,
  isLoading = false,
}: ArticleDataUIProps) => {
  const gridClass =
    columns === 4
      ? "grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4 lg:grid-cols-4"
      : "grid grid-cols-1 gap-4 xs:grid-cols-2 sm:grid-cols-3";

  const skeletonCount = columns === 4 ? 4 : 6;

  if (isLoading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: skeletonCount }).map((_, itemIndex) => (
          <div key={itemIndex} className="w-full">
            <div className="h-[130px] w-full animate-pulse rounded-sm bg-gray-200 md:h-[180px]" />
            <div className="pt-2 sm:pt-4">
              <div className="mb-3 h-3 w-24 animate-pulse rounded bg-gray-200" />
              <div className="mb-2 h-5 w-full animate-pulse rounded bg-gray-200" />
              <div className="mb-2 h-5 w-4/5 animate-pulse rounded bg-gray-200" />
              <div className="mb-2 h-3 w-full animate-pulse rounded bg-gray-200" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-gray-200" />
              <div className="mt-3 h-4 w-12 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className={gridClass}>
        {data?.data?.map((article) => (
          <Link href={`/articles/${article.Slug}`} key={article.Slug}>
            <ArticleCard
              key={article.Slug}
              data={
                {
                  Image: article.Image ?? "",
                  Title: article.Title ?? "",
                  CreatedDate: article.CreatedDate ?? "",
                  ViewCount: article.ViewCount ?? 0,
                  ShortDescription: article.ShortDescription ?? "",
                } satisfies ArticleDataProps
              }
              highlighted={false}
              stack={true}
            />
          </Link>
        ))}
      </div>
      <div>
        {data?.total !== undefined &&
          data.total > (data.length ?? 0) && (
          <Pagination
            totalPages={Math.ceil(data.total / 9)}
            currentPage={paginationOption?.page ?? 1}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>
    </>
  );
};

export default ArticleDataUI;
