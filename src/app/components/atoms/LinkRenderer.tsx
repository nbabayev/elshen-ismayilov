"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useMediaQuery } from "@/app/utils/useMediaQuery";
import MobileReelsPlayer from "@/app/components/atoms/MobileReelsPlayer";
import type {
  ReelPlayerOpen,
  ReelPlayerSetOpen,
  ReelSlide,
} from "@/app/components/atoms/reelPlayerTypes";
import type { TouchEvent } from "react";

type YtPlayerLike = {
  pauseVideo?: () => void;
};

type LinkRendererProps = {
  open: ReelPlayerOpen;
  setOpen: ReelPlayerSetOpen;
  slides?: ReelSlide[];
};

/** Müvəqqəti: YT kontrol/maneə testi — true edəndə header xətti yükləmə görünür */
const REEL_HEADER_LOADER_ENABLED = false;

/** Test 1 bitib — mobil: iframe Swiper xaricində (Variant B/C) */
const USE_SINGLE_IFRAME_TEST = false;

const YT_PLAYING = 1;

const LinkRenderer = ({ open, setOpen, slides }: LinkRendererProps) => {
  const [mounted, setMounted] = useState(false);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [activeIndex, setActiveIndex] = useState(open.selectedIndex || 0);
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const [startedIds, setStartedIds] = useState<Record<string | number, boolean>>(
    {}
  );
  const playersRef = useRef<Record<string | number, YtPlayerLike>>({});
  const fallbackTimersRef = useRef<Record<string, number>>({});
  const activeIndexRef = useRef(activeIndex);
  const swipeTouchRef = useRef({ y: 0, at: 0 });

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (open?.isOpen) {
      setActiveIndex(open.selectedIndex || 0);
    }
  }, [open?.isOpen, open?.selectedIndex]);

  const markSlidePlaying = (slideId: string | number) => {
    const timer = fallbackTimersRef.current[slideId];
    const readyTimer = fallbackTimersRef.current[`${slideId}-ready`];
    if (timer) {
      clearTimeout(timer);
      delete fallbackTimersRef.current[slideId];
    }
    if (readyTimer) {
      clearTimeout(readyTimer);
      delete fallbackTimersRef.current[`${slideId}-ready`];
    }
    setStartedIds((prev) =>
      prev[slideId] ? prev : { ...prev, [slideId]: true }
    );
  };

  useEffect(() => {
    setMounted(true);

    if (!(window as Window & { YT?: unknown }).YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }
  }, []);

  // Sol kənar swipe ipucunu bir neçə saniyə göstər, sonra yumşaq gizlət
  useEffect(() => {
    if (!isMobile) return undefined;
    const timer = setTimeout(() => setShowSwipeHint(false), 4500);
    return () => clearTimeout(timer);
  }, [isMobile]);

  useEffect(() => {
    if (!mounted) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev || "";
    };
  }, [mounted]);

  useEffect(() => {
    if (!isMobile || !mounted) return undefined;

    const onYoutubeMessage = (event: MessageEvent) => {
      if (!String(event.origin).includes("youtube.com")) return;
      let data = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== "object") return;

      const playing =
        (data.event === "onStateChange" && data.info === YT_PLAYING) ||
        (data.event === "infoDelivery" &&
          data.info?.playerState === YT_PLAYING);

      if (!playing) return;

      const active = (slides || [])[activeIndexRef.current];
      if (active) markSlidePlaying(active.Id);
    };

    window.addEventListener("message", onYoutubeMessage);
    return () => window.removeEventListener("message", onYoutubeMessage);
  }, [isMobile, mounted, slides]);

  if (!mounted) return null;

  if (isMobile) {
    return (
      <MobileReelsPlayer open={open} setOpen={setOpen} slides={slides || []} />
    );
  }

  const handleClose = () => {
    Object.values(fallbackTimersRef.current).forEach((timer) =>
      clearTimeout(timer)
    );
    fallbackTimersRef.current = {};
    Object.values(playersRef.current).forEach((player) => {
      if (player && typeof player.pauseVideo === "function") {
        player.pauseVideo();
      }
    });
    setOpen((prev) => ({ ...prev, isOpen: false }));
  };

  const buildMobileEmbedSrc = (
    embedLink: string | undefined,
    shouldAutoplay: boolean
  ) => {
    if (!embedLink) return "";
    const origin = encodeURIComponent(window.location.origin);
    const base = embedLink
      .replace(/[?&]loop=\d+/g, "")
      .replace(/[?&]enablejsapi=\d+/g, "");
    const separator = base.includes("?") ? "&" : "?";
    const auto = shouldAutoplay ? "&autoplay=1&mute=0" : "";
    return `${base}${separator}controls=1&rel=0&playsinline=1&modestbranding=1&fs=1&origin=${origin}${auto}`;
  };

  const goToSlide = (nextIndex: number) => {
    const max = (slides || []).length - 1;
    if (nextIndex < 0 || nextIndex > max) return;
    setActiveIndex(nextIndex);
  };

  const handleSwipeTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    swipeTouchRef.current = { y: touch.clientY, at: Date.now() };
  };

  const handleSwipeTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const { y, at } = swipeTouchRef.current;
    const dy = touch.clientY - y;
    const dt = Date.now() - at;
    if (Math.abs(dy) < 56 || dt > 900) return;
    if (dy < 0) goToSlide(activeIndex + 1);
    else goToSlide(activeIndex - 1);
  };

  // 📱 MOBİL
  // YouTube düymələri işləsin deyə iframe interactive-dir.
  // Scroll üçün sol kənarda swipe zonası var (Shorts like/share sağdadır).
  if (isMobile) {
    const activeSlide = (slides || [])[activeIndex];
    const showHeaderLoading =
      activeSlide && !startedIds[activeSlide.Id];

  const closeButton = (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-[70] bg-black/50 backdrop-blur-md text-white w-10 h-10 rounded-full flex items-center justify-center border border-white/10 active:scale-95 transition-all shadow-lg"
          aria-label="Bağla"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
        </button>
  );

    if (USE_SINGLE_IFRAME_TEST && activeSlide) {
      const embedUrl = buildMobileEmbedSrc(activeSlide.embedLink, true);
      return createPortal(
        <div className="fixed inset-0 z-[60] flex flex-col h-[100dvh] w-screen bg-black">
          {REEL_HEADER_LOADER_ENABLED && showHeaderLoading && (
            <ReelHeaderLoader />
          )}
          {closeButton}
          <iframe
            key={activeSlide.Id}
            className="h-full w-full border-0"
            src={embedUrl}
            title={activeSlide.Title || "Video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>,
        document.body
      );
    }

  if (!activeSlide) return null;

  const embedUrl = buildMobileEmbedSrc(activeSlide.embedLink, true);

  return createPortal(
      <div className="fixed inset-0 z-[60] flex flex-col h-[100dvh] w-screen bg-black">
        {REEL_HEADER_LOADER_ENABLED && showHeaderLoading && (
          <ReelHeaderLoader />
        )}
        {closeButton}

        {/* Variant B: iframe Swiper-dan kənar — orta/sağ toxunuş iframe-ə */}
        <iframe
          key={activeSlide.Id}
          className="absolute inset-0 z-[50] h-full w-full border-0"
          src={embedUrl}
          title={activeSlide.Title || "Video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onLoad={() => {
            const id = activeSlide.Id;
            if (fallbackTimersRef.current[id]) {
              clearTimeout(fallbackTimersRef.current[id]);
            }
            fallbackTimersRef.current[id] = window.setTimeout(
              () => markSlidePlaying(id),
              12000
            );
            fallbackTimersRef.current[`${id}-ready`] = window.setTimeout(
              () => markSlidePlaying(id),
              2500
            );
          }}
        />

        {/* Addım 2: gradient yalnız vizual; swipe — dar sol handle */}
        <div
          className="pointer-events-none absolute left-0 top-0 bottom-0 z-[60] w-12 bg-gradient-to-r from-black/55 via-black/25 to-transparent"
          aria-hidden
        />
        <div
          className="absolute left-0 top-0 bottom-0 z-[75] w-10 touch-pan-y"
          aria-label="Növbəti video üçün sürüşdür"
          onTouchStart={handleSwipeTouchStart}
          onTouchEnd={handleSwipeTouchEnd}
        />

        {activeSlide.Link ? (
          <a
            href={activeSlide.Link.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-[70] rounded-full border border-white/15 bg-black/50 px-3 py-2 text-[11px] font-medium text-white backdrop-blur-md"
          >
            YouTube-da aç
          </a>
        ) : null}

        <div
          className={`pointer-events-none absolute left-0 top-1/2 z-[65] flex -translate-y-1/2 flex-col items-center gap-2 pl-1.5 transition-opacity duration-700 ${
            showSwipeHint ? "opacity-100" : "opacity-50"
          }`}
        >
          <div className="flex flex-col items-center gap-1 text-white drop-shadow-lg animate-pulse">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 15.75l7.5-7.5 7.5 7.5"
              />
            </svg>
            <div className="h-20 w-1.5 rounded-full bg-white/80 shadow-[0_0_12px_rgba(255,255,255,0.45)]" />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 8.25l-7.5 7.5-7.5-7.5"
              />
            </svg>
          </div>
          {showSwipeHint && (
            <span className="mt-1 max-w-[4.5rem] rounded-lg border border-white/20 bg-black/55 px-1.5 py-1 text-center text-[10px] font-semibold leading-tight text-white/95 backdrop-blur-sm">
              Soldan sürüşdür
            </span>
          )}
        </div>
      </div>,
      document.body
    );
  }

  // 💻 DESKTOP — YouTube Shorts: şaquli 9:16, səhifə arxada qaralır
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55"
      onClick={handleClose}
    >
      <div
        className="relative h-[min(92dvh,900px)] aspect-[9/16] overflow-hidden bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <iframe
          className="absolute inset-0 h-full w-full"
          src={open.link ?? ""}
          title="Video"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>,
    document.body
  );
};

/** Başlıq: geri oxundan sonra, videonu örtmür */
function ReelHeaderLoader() {
  return (
  <>
      <style>{`
        @keyframes reelHeaderIndeterminate {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(320%); }
        }
        .reel-header-indeterminate {
          animation: reelHeaderIndeterminate 1.15s ease-in-out infinite;
        }
      `}</style>
      <div
        className="pointer-events-none absolute top-[max(0.75rem,env(safe-area-inset-top))] left-[calc(0.75rem+2.5rem+0.625rem)] right-3 z-[45] flex h-10 items-center"
        aria-hidden
        role="presentation"
      >
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
          <div className="reel-header-indeterminate h-full w-2/5 rounded-full bg-[#C88445]" />
        </div>
      </div>
    </>
  );
}

export default LinkRenderer;
