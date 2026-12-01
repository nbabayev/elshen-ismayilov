"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Breadcrumb from "@/app/components/molecules/BreadCrumb/Breadcrumb";
import GalleryCard from "@/app/components/molecules/Gallery/GalleryCard";
import { useGalleries } from "@/app/hooks/useGallery";
import { getGalleryById } from "@/app/services/gallery.api";

import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

const Lightbox = dynamic(() => import("yet-another-react-lightbox"), {
  ssr: false,
});

import {
  Captions,
  Fullscreen,
  Slideshow,
  Thumbnails,
  Video,
  Zoom,
} from "yet-another-react-lightbox/plugins";
import { getYoutubeEmbedUrl } from "@/app/utils/youtube";

type TabType = "image" | "video";
interface Video {
  url: string;
  title?: string;
}
interface GalleryItem {
  id: number;
  title: string;
  thumbImg: string;
  viewDate: string;
  videos: Video[];
  images: any[];
  // imageCount?: number;
  // videoCount?: number;
}

interface SlideImage {
  src: string;
  title?: string;
  description?: string;
}

interface SlideYoutube {
  type: "youtube";
  src: string;
  thumbnail: string;
  embedUrl: string;
  title?: string;
  description?: string;
}

type Slide = SlideImage | SlideYoutube;

// Get YouTube thumbnail
const getYoutubeThumbnail = (url: string): string => {
  const embedUrl = getYoutubeEmbedUrl(url);
  const videoId = embedUrl.split("/embed/")[1];
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};


export default function GalleryPage() {
  const [activeTab, setActiveTab] = useState<TabType>("image");
  const [currentPage, setCurrentPage] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [currentSlides, setCurrentSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(false);
  const [isVideoGallery, setIsVideoGallery] = useState(false);

  const { data, isLoading, error } = useGalleries({
    page: currentPage,
    limit: 12,
    type: activeTab,
  });

  const openGallery = async (galleryId: number) => {
    setLoading(true);
    try {
      const response = await getGalleryById(galleryId);
      const gallery = response.data;

      if (activeTab === "image" && gallery.images) {
        const slides: SlideImage[] = gallery.images.map((img: any) => ({
          src: img.imageUrl,
          title: gallery.title,
          description: "",
        }));
        setCurrentSlides(slides);
        setIsVideoGallery(false);
      } else if (activeTab === "video" && gallery.videos) {
        const slides: SlideYoutube[] = gallery.videos.map((vid: any) => {
          const thumbUrl = getYoutubeThumbnail(vid.url);
          return {
            type: "youtube" as const,
            src: thumbUrl,
            thumbnail: thumbUrl,
            embedUrl: getYoutubeEmbedUrl(vid.url),
            title: vid.title || gallery.title,
            description: "",
          };
        });
        setCurrentSlides(slides);
        setIsVideoGallery(true);
      }

      setLightboxIndex(0);
      setLightboxOpen(true);
    } catch (error) {
      console.error("Qalereya yüklənmədi:", error);
    } finally {
      setLoading(false);
    }
  };

  const galleries: GalleryItem[] = data?.data || [];
  const hasMultipleSlides = currentSlides.length > 1;

  return (
    <div className="py-4">
      <Breadcrumb title="Qalereya" />

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="flex bg-white rounded-lg shadow-sm overflow-hidden w-full md:w-auto">
          <button
            onClick={() => {
              setActiveTab("image");
              setCurrentPage(1);
            }}
            className={`px-8 py-3 font-medium transition-colors w-full md:w-auto ${
              activeTab === "image"
                ? "text-[#C88445] border-b-2 border-[#C88445] bg-white"
                : "text-gray-500 hover:text-gray-700 bg-gray-50"
            }`}
          >
            Şəkillər
          </button>
          <button
            onClick={() => {
              setActiveTab("video");
              setCurrentPage(1);
            }}
            className={`px-8 py-3 font-medium transition-colors w-full md:w-auto ${
              activeTab === "video"
                ? "text-[#C88445] border-b-2 border-[#C88445] bg-white"
                : "text-gray-500 hover:text-gray-700 bg-gray-50"
            }`}
          >
            Videolar
          </button>
        </div>
      </div>

      {/* Loading State */}
      {(isLoading || loading) && (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C88445]"></div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-20 text-red-500">
          Xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.
        </div>
      )}

      {/* Gallery Grid */}
      {!isLoading && !error && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {galleries.map((gallery) => {
            const itemCount =
              activeTab === "image"
                ? gallery.images?.length || 0
                : gallery.videos?.length || 0;

            return (
              <GalleryCard
                key={gallery.id}
                type={activeTab}
                title={gallery.title}
                image={gallery.thumbImg || null}
                date={gallery.viewDate}
                itemCount={itemCount}
                disabled={loading}
                onClick={() => void openGallery(gallery.id)}
              />
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && galleries.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          {activeTab === "image"
            ? "Heç bir şəkil qalereyası tapılmadı."
            : "Heç bir video qalereyası tapılmadı."}
        </div>
      )}

      {/* Pagination */}
      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-white rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Əvvəlki
          </button>
          <span className="px-4 py-2 text-gray-600">
            {currentPage} / {data.pagination.totalPages}
          </span>
          <button
            onClick={() =>
              setCurrentPage((prev) =>
                Math.min(prev + 1, data.pagination.totalPages)
              )
            }
            disabled={currentPage === data.pagination.totalPages}
            className="px-4 py-2 bg-white rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Növbəti
          </button>
        </div>
      )}

      {/* Lightbox for both Images and Videos */}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={currentSlides as any}
        plugins={
          isVideoGallery
            ? hasMultipleSlides
              ? [Thumbnails, Video]
              : [Video]
            : hasMultipleSlides
              ? [Captions, Fullscreen, Slideshow, Thumbnails, Zoom]
              : [Captions, Fullscreen, Zoom]
        }
        zoom={
          isVideoGallery
            ? undefined
            : {
                maxZoomPixelRatio: 1.5,
                zoomInMultiplier: 2,
                doubleTapDelay: 200,
                doubleClickDelay: 300,
                keyboardMoveDistance: 50,
                wheelZoomDistanceFactor: 2000,
              }
        }
        slideshow={
          isVideoGallery || !hasMultipleSlides ? undefined : { delay: 2000 }
        }
        carousel={{ finite: true }}
        thumbnails={
          hasMultipleSlides
            ? {
                position: "bottom",
                width: 100,
                height: 70,
              }
            : undefined
        }
        render={{
          buttonPrev: hasMultipleSlides ? undefined : () => null,
          buttonNext: hasMultipleSlides ? undefined : () => null,
          slide: isVideoGallery
            ? ({ slide }) => {
                const videoSlide = slide as unknown as SlideYoutube;
                return (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-full max-w-5xl aspect-video">
                      <iframe
                        width="100%"
                        height="100%"
                        src={videoSlide.embedUrl}
                        // title={videoSlide.title || "Video"}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="rounded-lg"
                      ></iframe>
                    </div>
                  </div>
                );
              }
            : undefined,
          thumbnail: isVideoGallery
            ? ({ slide }) => {
                const videoSlide = slide as unknown as SlideYoutube;
                return (
                  <img
                    src={videoSlide.thumbnail}
                    alt={videoSlide.title || "Video thumbnail"}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                );
              }
            : undefined,
        }}
      />
    </div>
  );
}
