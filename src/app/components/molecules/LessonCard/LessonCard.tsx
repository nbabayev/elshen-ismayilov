"use client";

import styles from "./lessonCard.module.scss";
import { formatDateISO } from "@/app/utils/formatDate";
import OptimizedImage from "@/app/components/atoms/OptimizedImage";
import PlayIcon from "@/app/components/molecules/PlayIcon";
import type { VideoModalOpenState } from "@/app/components/molecules/VideoCard";
import type { Dispatch, SetStateAction } from "react";

type LessonCardData = {
  Link?: string;
  Thumb_img?: string;
  Title?: string;
  CreatedDate?: string | Date | null;
  [key: string]: unknown;
};

type LessonCardProps = {
  data?: LessonCardData;
  setOpen?: Dispatch<SetStateAction<VideoModalOpenState>>;
  index: number;
};

export default function LessonCard({ data, setOpen, index }: LessonCardProps) {
  return (
    <div
      className="rounded-xl 
      
      overflow-hidden transition-transform transition-shadow duration-200 ease-in-out cursor-pointer group"
      onClick={() =>
        setOpen?.({ isOpen: true, link: data?.Link ?? "" })
      }
    >
      {/* Şəkil */}
      <div className="md:h-[215px] h-[156px] w-full overflow-hidden flex items-center justify-center relative">
        <PlayIcon className="h-10 w-10" width={12} height={14} />
        <OptimizedImage
          src={data?.Thumb_img ?? ""}
          alt={data?.Title ?? ""}
          fill
          className="rounded object-cover object-top"
          priority={index < 2} // İlk 1-2 şəklin (LCP) dərhal yüklənməsi üçün
        />
        {/* <img
          src={data?.Thumb_img}
          className="transition-transform duration-200 ease-in-out group-hover:scale-110 group-hover:shadow-lg
    w-100 md:h-[213px] object-cover
          "
          alt={data?.Title}
        /> */}
        {/* {data.badge && (
          <Chip
            label={data.badge}
            color="primary"
            size="small"
            className={styles.badge}
          />
        )} */}
      </div>

      {/* Məlumat hissəsi */}
      <div className="flex bg-white p-[20px] justify-between">
        <div className={styles.date}>
          {formatDateISO(data?.CreatedDate ?? "", true)}
        </div>

        {data?.Title && (
          <div
            title={data?.Title}
            className={`transition-transform duration-200 ease-in-out group-hover:text-[#C88445]
              w-[256px]  overflow-hidden text-ellipsis [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]`}
          >
            {data?.Title}
          </div>
        )}
      </div>
    </div>
  );
}
