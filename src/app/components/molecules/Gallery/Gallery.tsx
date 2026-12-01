"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useGalleries } from "@/app/hooks/useGallery";
import { getGalleryById } from "@/app/services/gallery.api";
import GalleryCard from "@/app/components/molecules/Gallery/GalleryCard";
import type { SlideImage } from "yet-another-react-lightbox";

// Lightbox-u SSR-dən ayırmaq
const Lightbox = dynamic(() => import("yet-another-react-lightbox"), {
  ssr: false,
});
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

import {
  Captions,
  Fullscreen,
  Slideshow,
  Thumbnails,
  Zoom,
} from "yet-another-react-lightbox/plugins";

interface GalleryImage {
  id: number;
  imageUrl: string;
}

interface ImageGallery {
  id: number;
  title: string;
  thumbImg: string;
  viewDate: string;
  images?: GalleryImage[];
}

interface GalleryDetailResponse {
  data?: {
    title?: string;
    images?: GalleryImage[];
  };
}

export default function GalleryWithThumbnails() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [currentSlides, setCurrentSlides] = useState<SlideImage[]>([]);
  const [openingGalleryId, setOpeningGalleryId] = useState<number | null>(null);
  const { data, isLoading, isError } = useGalleries({
    page: 1,
    limit: 4,
    type: "image",
  });
  const galleries = (data?.data || []) as ImageGallery[];
  const hasMultipleSlides = currentSlides.length > 1;

  const openGallery = async (galleryId: number) => {
    setOpeningGalleryId(galleryId);
    try {
      const response = (await getGalleryById(
        galleryId
      )) as GalleryDetailResponse;
      const gallery = response.data;
      const slides: SlideImage[] = (gallery?.images || [])
        .filter((image) => Boolean(image.imageUrl))
        .map((image) => ({
          src: image.imageUrl,
          title: gallery?.title || "",
        }));

      if (slides.length === 0) return;

      setCurrentSlides(slides);
      setIndex(0);
      setOpen(true);
    } catch (error) {
      console.error("Şəkil qalereyası yüklənmədi:", error);
    } finally {
      setOpeningGalleryId(null);
    }
  };

  return (
    <div className="w-full">
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, itemIndex) => (
            <div key={itemIndex} className="w-full">
              <div className="relative aspect-[280/156] w-full animate-pulse rounded-sm bg-gray-200">
                <span className="absolute top-2 right-2 h-5 w-10 rounded bg-gray-300" />
              </div>
              <div className="pt-3">
                <div className="h-3 w-28 animate-pulse rounded bg-gray-200" />
                <div className="mt-2 h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="mt-1.5 h-4 w-3/4 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <p className="py-8 text-center text-[#606060]">
          Qalereyanı yükləmək mümkün olmadı.
        </p>
      ) : galleries.length === 0 ? (
        <p className="py-8 text-center text-[#606060]">
          Şəkil qalereyası tapılmadı.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {galleries.map((gallery) => {
            const coverImage =
              gallery.thumbImg || gallery.images?.[0]?.imageUrl || "";
            if (!coverImage) return null;

            return (
              <GalleryCard
                key={gallery.id}
                type="image"
                title={gallery.title}
                image={coverImage}
                date={gallery.viewDate}
                itemCount={gallery.images?.length || 0}
                disabled={openingGalleryId !== null}
                onClick={() => void openGallery(gallery.id)}
              />
            );
          })}
        </div>
      )}
      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={currentSlides}
        plugins={
          hasMultipleSlides
            ? [Captions, Fullscreen, Slideshow, Thumbnails, Zoom]
            : [Captions, Fullscreen, Zoom]
        }
        zoom={{
          maxZoomPixelRatio: 1.5,
          zoomInMultiplier: 2,
          doubleTapDelay: 200,
          doubleClickDelay: 300,
          keyboardMoveDistance: 50,
          wheelZoomDistanceFactor: 2000,
        }}
        // carousel={{
        //   imageFit: "cover", // contain, cover, fill, inside, outside
        //   imageStyle: { objectFit: "fill" }, // şəkli məcburi dartır
        // }}
        // captions={{
        //   position: "top",
        //   showToggle: true,
        //   descriptionTextAlign: "center",
        // }}
        slideshow={hasMultipleSlides ? { delay: 2000 } : undefined}
        carousel={{ finite: true }}
        thumbnails={{
          position: "bottom",
          width: 100,
          height: 70,
        }}
        render={{
          buttonPrev: hasMultipleSlides ? undefined : () => null,
          buttonNext: hasMultipleSlides ? undefined : () => null,
        }}
      />
    </div>
  );
}
