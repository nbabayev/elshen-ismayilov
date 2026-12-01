import { formatDateISO } from "@/app/utils/formatDate";

export type GalleryCardType = "image" | "video";

interface GalleryCardProps {
  title: string;
  image?: string | null;
  date: string;
  itemCount: number;
  type: GalleryCardType;
  disabled?: boolean;
  onClick: () => void;
}

export default function GalleryCard({
  title,
  image,
  date,
  itemCount,
  type,
  disabled = false,
  onClick,
}: GalleryCardProps) {
  const isVideo = type === "video";
  const itemLabel = isVideo ? "video" : "şəkil";
  const hasImage = Boolean(image);

  return (
    <button
      type="button"
      aria-label={`${title} qalereyasını aç`}
      disabled={disabled}
      className="group w-full cursor-pointer text-left disabled:cursor-wait disabled:opacity-70"
      onClick={onClick}
    >
      <div className="relative aspect-[280/156] w-full overflow-hidden rounded-sm bg-[#f5f5f5]">
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image!}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-[#f5f5f5]" aria-hidden="true" />
        )}

        {isVideo ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/50 text-white transition-colors group-hover:bg-black/70">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="ml-1 h-7 w-7"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        ) : null}

        <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded bg-black/60 px-2 py-1 text-xs leading-none text-white">
          {isVideo ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3 w-3"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3 w-3"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                clipRule="evenodd"
              />
            </svg>
          )}
          {itemCount}
        </span>
      </div>

      <div className="pt-3">
        <time className="text-xs text-[#878787] sm:text-sm">
          {formatDateISO(date)}
        </time>
        <h3 className="mt-1 line-clamp-2 font-roboto-slab text-sm font-medium leading-snug text-[#003a3c] md:text-base">
          {title}
        </h3>
        <span className="sr-only">
          {itemCount} {itemLabel}
        </span>
      </div>
    </button>
  );
}
