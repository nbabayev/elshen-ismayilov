"use client";

import { formatDateISO } from "@/app/utils/formatDate";
import { fixBrokenText } from "@/app/utils/fixBrokenText";
import PlayIcon from "@/app/components/molecules/PlayIcon";
import type { Dispatch, SetStateAction } from "react";

export type VideoModalOpenState = { isOpen: boolean; link?: string };

type VideoCardData = {
  Link?: string;
  Thumb_img?: string;
  Title?: string;
  CreatedDate?: string | Date | null;
  [key: string]: unknown;
};

type VideoCardProps = {
  data?: VideoCardData | null;
  setOpen?: Dispatch<SetStateAction<VideoModalOpenState>>;
  variant?: "slider" | "content";
};

export default function VideoCard({
  data,
  setOpen,
  variant = "slider",
}: VideoCardProps) {
  if (!data) {
    return null;
  }

  const imageBoxClass =
    variant === "content"
      ? "aspect-video"
      : "h-[156px] md:h-[215px]";

  return (
    <div
      onClick={() =>
        setOpen?.({ isOpen: true, link: data?.Link ?? "" })
      }
      className="group flex flex-1 cursor-pointer flex-col"
    >
      <div className="mx-auto flex w-full flex-col">
        <div
          className={`relative ${imageBoxClass} flex w-full items-center justify-center overflow-hidden bg-gray-100`}
        >
          <PlayIcon className="h-10 w-10" width={12} height={14} />
          <img
            src={data?.Thumb_img}
            alt={data?.Title}
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="pt-[20px]">
          <div className="font-roboto-slab text-[14px] font-normal leading-none text-[#878787] transition-colors group-hover:text-[#C88445]">
            {formatDateISO(data?.CreatedDate ?? "")}
          </div>

          {data.Title && (
            <div className="mt-[10px] overflow-hidden text-ellipsis font-roboto-slab text-base font-normal leading-[140%] text-[#003A3C] transition-colors [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] group-hover:text-[#C88445] md:text-base xl:text-xl">
              {fixBrokenText(data.Title)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
