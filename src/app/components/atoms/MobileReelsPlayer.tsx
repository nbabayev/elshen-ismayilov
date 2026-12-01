"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type {
  ReelPlayerOpen,
  ReelPlayerSetOpen,
  ReelSlide,
} from "@/app/components/atoms/reelPlayerTypes";
import type { PointerEvent, ReactNode, WheelEvent } from "react";

type YtNamespace = {
  Player: new (
    element: HTMLElement,
    options: Record<string, unknown>
  ) => YtPlayerInstance;
  PlayerState: { PLAYING: number; ENDED: number };
};

type YtPlayerInstance = {
  pauseVideo?: () => void;
  playVideo?: () => void;
  unMute?: () => void;
  mute?: () => void;
  setVolume?: (n: number) => void;
  getDuration?: () => number;
  getCurrentTime?: () => number;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  getIframe?: () => HTMLIFrameElement;
  destroy?: () => void;
};

declare global {
  interface Window {
    YT?: YtNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeApiPromise: Promise<YtNamespace> | undefined;

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(timer);
        resolve(window.YT);
      } else if (Date.now() - startedAt > 15000) {
        window.clearInterval(timer);
        youtubeApiPromise = undefined;
        reject(new Error("YouTube player API yüklənmədi"));
      }
    }, 100);
  });

  return youtubeApiPromise;
}

function getVideoId(value: string = "") {
  const match = String(value).match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([^&?/\s]+)/
  );
  return match?.[1] || "";
}

function Icon({ children, label }: { children: ReactNode; label: string }) {
  return (
    <span className="flex flex-col items-center gap-1">
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white shadow-lg backdrop-blur-md">
        {children}
      </span>
      <span className="text-[10px] font-semibold text-white drop-shadow-lg">
        {label}
      </span>
    </span>
  );
}

type MobileReelsPlayerProps = {
  open: ReelPlayerOpen;
  setOpen: ReelPlayerSetOpen;
  slides?: ReelSlide[];
};

export default function MobileReelsPlayer({
  open,
  setOpen,
  slides = [],
}: MobileReelsPlayerProps) {
  const [activeIndex, setActiveIndex] = useState(open.selectedIndex || 0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [settling, setSettling] = useState(false);
  const [showSwipeNudge, setShowSwipeNudge] = useState(true);
  const [notice, setNotice] = useState("");
  const [playerError, setPlayerError] = useState(false);

  const mountRef = useRef(null);
  const playerRef = useRef<YtPlayerInstance | null>(null);
  const pointerRef = useRef<{
    id: number;
    x: number;
    y: number;
    at: number;
  } | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const wheelAtRef = useRef(0);

  const activeSlide = slides[activeIndex];
  const previousSlide = slides[activeIndex - 1];
  const nextSlide = slides[activeIndex + 1];
  const videoId = getVideoId(activeSlide?.Link || activeSlide?.embedLink);
  const youtubeUrl = videoId
    ? `https://www.youtube.com/shorts/${videoId}`
    : activeSlide?.Link || "#";
  const shouldNudge =
    showSwipeNudge &&
    activeIndex === (open.selectedIndex || 0) &&
    Boolean(nextSlide?.ImageUrl);

  const close = useCallback(() => {
    try {
      playerRef.current?.pauseVideo?.();
    } catch {
      // Player artıq bağlanmış ola bilər.
    }
    setOpen((previous) => ({ ...previous, isOpen: false }));
  }, [setOpen]);

  const move = useCallback(
    (step: number) => {
      setActiveIndex((current) => {
        const next = current + step;
        if (next < 0 || next >= slides.length) return current;
        return next;
      });
    },
    [slides.length]
  );

  useEffect(() => {
    setActiveIndex(open.selectedIndex || 0);
  }, [open.selectedIndex]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowDown") move(1);
      if (event.key === "ArrowUp") move(-1);
      if (event.key === " ") {
        event.preventDefault();
        const player = playerRef.current;
        if (!player) return;
        if (playing) player.pauseVideo?.();
        else player.playVideo?.();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close, move, playing]);

  useEffect(() => {
    if (!videoId || !mountRef.current) {
      setPlayerError(true);
      return undefined;
    }

    let cancelled = false;
    let player: YtPlayerInstance | undefined;
    setReady(false);
    setPlaying(false);
    setMuted(false);
    setProgress(0);
    setDuration(0);
    setPlayerError(false);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !mountRef.current) return;

        player = new YT.Player(mountRef.current as HTMLElement, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: { target: YtPlayerInstance }) => {
              if (cancelled) return;
              playerRef.current = event.target;
              const iframe = event.target.getIframe?.();
              if (iframe) iframe.style.pointerEvents = "none";
              event.target.unMute?.();
              event.target.setVolume?.(100);
              event.target.playVideo?.();
              setMuted(false);
              setReady(true);
              setDuration(event.target.getDuration?.() || 0);
            },
            onStateChange: (event: { data: number; target: YtPlayerInstance }) => {
              if (cancelled) return;
              setPlaying(event.data === YT.PlayerState.PLAYING);
              if (event.data === YT.PlayerState.ENDED) {
                if (activeIndex < slides.length - 1) move(1);
                else {
                  event.target.seekTo?.(0, true);
                  event.target.playVideo?.();
                }
              }
            },
            onError: () => {
              if (!cancelled) setPlayerError(true);
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) setPlayerError(true);
      });

    return () => {
      cancelled = true;
      if (playerRef.current === player) playerRef.current = null;
      try {
        player?.destroy?.();
      } catch {
        // YouTube iframe-i özü silibsə destroy xəta verə bilər.
      }
    };
  }, [activeIndex, move, slides.length, videoId]);

  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player?.getCurrentTime) return;
      try {
        setProgress(player.getCurrentTime?.() || 0);
        setDuration(player.getDuration?.() || 0);
      } catch {
        // Slayd dəyişərkən köhnə player artıq mövcud olmaya bilər.
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [ready]);

  useEffect(
    () => () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    },
    []
  );

  const togglePlay = () => {
    const player = playerRef.current;
    if (!ready || !player) return;
    try {
      if (playing) player.pauseVideo?.();
      else player.playVideo?.();
    } catch {
      setPlayerError(true);
    }
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!ready || !player) return;
    try {
      if (muted) {
        player.unMute?.();
        player.setVolume?.(100);
        setMuted(false);
      } else {
        player.mute?.();
        setMuted(true);
      }
    } catch {
      setPlayerError(true);
    }
  };

  const showNotice = (message: string) => {
    setNotice(message);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(""), 1800);
  };

  const share = async () => {
    const payload = {
      title: activeSlide?.Title || "Video",
      url: youtubeUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(payload);
      } else {
        await navigator.clipboard.writeText(youtubeUrl);
        showNotice("Link kopyalandı");
      }
    } catch (error: unknown) {
      if (
        error &&
        typeof error === "object" &&
        "name" in error &&
        error.name !== "AbortError"
      ) {
        try {
          await navigator.clipboard.writeText(youtubeUrl);
          showNotice("Link kopyalandı");
        } catch {
          showNotice("Paylaşmaq mümkün olmadı");
        }
      }
    }
  };

  const stopControlEvent = (event: { stopPropagation: () => void }) =>
    event.stopPropagation();

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (settling) return;
    setShowSwipeNudge(false);
    pointerRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      at: Date.now(),
    };
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Bəzi mobil WebView-lər pointer capture dəstəkləmir.
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerRef.current;
    if (!start || start.id !== event.pointerId || settling) return;

    let nextOffset = event.clientY - start.y;
    if ((nextOffset < 0 && !nextSlide) || (nextOffset > 0 && !previousSlide)) {
      nextOffset *= 0.22;
    }

    const limit = window.innerHeight;
    setDragOffset(Math.max(-limit, Math.min(limit, nextOffset)));
  };

  const settleSwipe = (step: number) => {
    const canMove =
      (step > 0 && Boolean(nextSlide)) ||
      (step < 0 && Boolean(previousSlide));

    setSettling(true);
    setDragOffset(canMove ? -step * window.innerHeight : 0);

    transitionTimerRef.current = window.setTimeout(() => {
      if (canMove) move(step);
      setDragOffset(0);
      setSettling(false);
      transitionTimerRef.current = null;
    }, canMove ? 320 : 260);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerRef.current;
    pointerRef.current = null;
    if (!start || start.id !== event.pointerId) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const elapsed = Date.now() - start.at;

    if (Math.abs(dy) >= 55 && Math.abs(dy) > Math.abs(dx)) {
      settleSwipe(dy < 0 ? 1 : -1);
      return;
    }

    if (Math.abs(dragOffset) > 0) settleSwipe(0);

    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && elapsed < 500) {
      togglePlay();
    }
  };

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaY) < 25 || Date.now() - wheelAtRef.current < 600) {
      return;
    }
    wheelAtRef.current = Date.now();
    move(event.deltaY > 0 ? 1 : -1);
  };

  if (!activeSlide) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-black text-white">
      <style>{`
        @keyframes reelSwipeNudge {
          0%, 12%, 100% { transform: translateY(0); }
          34%, 57% { transform: translateY(-5.5rem); }
          78% { transform: translateY(0); }
        }
        .reel-swipe-nudge {
          animation: reelSwipeNudge 3.4s cubic-bezier(.22,.75,.3,1) infinite;
        }
      `}</style>

      {previousSlide?.ImageUrl && (dragOffset > 0 || settling) && (
        <div
          className={`pointer-events-none absolute inset-0 bg-cover bg-center ${
            settling ? "transition-transform duration-300 ease-out" : ""
          }`}
          style={{
            backgroundImage: `url("${previousSlide.ImageUrl}")`,
            transform: `translateY(calc(-100% + ${dragOffset}px))`,
          }}
          aria-hidden
        >
          <div className="absolute inset-0 bg-black/20" />
        </div>
      )}

      {nextSlide?.ImageUrl && (dragOffset < 0 || settling) && (
        <div
          className={`pointer-events-none absolute inset-0 bg-cover bg-center ${
            settling ? "transition-transform duration-300 ease-out" : ""
          }`}
          style={{
            backgroundImage: `url("${nextSlide.ImageUrl}")`,
            transform: `translateY(calc(100% + ${dragOffset}px))`,
          }}
          aria-hidden
        >
          <div className="absolute inset-0 bg-black/20" />
        </div>
      )}

      {shouldNudge && (
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${nextSlide.ImageUrl}")` }}
          aria-hidden
        >
          <div className="absolute inset-0 bg-black/35" />
        </div>
      )}

      <div
        key={activeSlide.Id}
        className={`absolute inset-0 bg-black bg-cover bg-center ${
          settling ? "transition-transform duration-300 ease-out" : ""
        } ${shouldNudge ? "reel-swipe-nudge" : ""}`}
        style={{
          backgroundImage: activeSlide.ImageUrl
            ? `url("${activeSlide.ImageUrl}")`
            : undefined,
          transform: shouldNudge ? undefined : `translateY(${dragOffset}px)`,
        }}
      >
        <div className="pointer-events-none absolute inset-0">
          <div ref={mountRef} className="h-full w-full" />
        </div>
      </div>

      <div
        className="absolute inset-0 z-20 touch-none select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          pointerRef.current = null;
          settleSwipe(0);
        }}
        onWheel={onWheel}
      >
        <button
          type="button"
          aria-label="Bağla"
          onPointerDown={stopControlEvent}
          onPointerUp={stopControlEvent}
          onClick={(event) => {
            event.stopPropagation();
            close();
          }}
          className="absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 backdrop-blur-md"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <path
              d="M19 12H5m6-6-6 6 6 6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {!ready && !playerError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/25 border-t-white" />
          </div>
        )}

        {playerError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 text-center text-sm text-white/85">
            Bu video YouTube tərəfindən saytda göstərilməyə bilər.
          </div>
        )}

        {!playing && ready && (
          <button
            type="button"
            aria-label="Videonu oynat"
            onPointerDown={stopControlEvent}
            onPointerUp={stopControlEvent}
            onClick={(event) => {
              event.stopPropagation();
              togglePlay();
            }}
            className="absolute left-1/2 top-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 backdrop-blur-md"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-8 w-8">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        )}

        <div className="absolute bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] right-3 z-40 flex flex-col gap-4">
          {[
            ["Bəyən", "like"],
            ["Şərh", "comment"],
            ["Abunə", "subscribe"],
          ].map(([label, type]) => (
            <a
              key={type}
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} — YouTube-da aç`}
              onPointerDown={stopControlEvent}
              onPointerUp={stopControlEvent}
              onClick={stopControlEvent}
            >
              <Icon label={label}>
                {type === "like" && (
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                    <path d="M7 10v11H3V10h4Zm2 11V10l4-7 1 1v5h5.5a1.5 1.5 0 0 1 1.45 1.88l-2.1 8A2.8 2.8 0 0 1 16.15 21H9Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  </svg>
                )}
                {type === "comment" && (
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                    <path d="M21 11.5a8.5 8.5 0 0 1-9 8.48A9.8 9.8 0 0 1 7 18.5L3 20l1.5-4A8.5 8.5 0 1 1 21 11.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  </svg>
                )}
                {type === "subscribe" && (
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                    <path d="M4 7.5h16v10H4v-10Z" stroke="currentColor" strokeWidth="1.8" />
                    <path d="m10 10 4 2-4 2v-4Z" fill="currentColor" />
                  </svg>
                )}
              </Icon>
            </a>
          ))}

          <button
            type="button"
            aria-label="Paylaş"
            onPointerDown={stopControlEvent}
            onPointerUp={stopControlEvent}
            onClick={(event) => {
              event.stopPropagation();
              share();
            }}
          >
            <Icon label="Paylaş">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path d="M8.5 12.5 15.5 8m-7 3.5 7 4.5M18 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </Icon>
          </button>

          <button
            type="button"
            aria-label={muted ? "Səsi aç" : "Səsi bağla"}
            onPointerDown={stopControlEvent}
            onPointerUp={stopControlEvent}
            onClick={(event) => {
              event.stopPropagation();
              toggleMute();
            }}
          >
            <Icon label={muted ? "Səsi aç" : "Səsi bağla"}>
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path d="M4 9v6h4l5 4V5L8 9H4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                {muted ? (
                  <path d="m17 9 4 4m0-4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                ) : (
                  <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                )}
              </svg>
            </Icon>
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-20">
          {activeSlide.Title && (
            <p className="mb-3 max-w-[calc(100%-4rem)] text-sm font-semibold leading-snug drop-shadow-lg">
              {activeSlide.Title}
            </p>
          )}
          <input
            type="range"
            min="0"
            max={duration || 1}
            step="0.1"
            value={Math.min(progress, duration || 1)}
            aria-label="Video vaxtı"
            onPointerDown={stopControlEvent}
            onPointerUp={stopControlEvent}
            onChange={(event) => {
              const nextTime = Number(event.target.value);
              setProgress(nextTime);
              playerRef.current?.seekTo?.(nextTime, true);
            }}
            className="h-1 w-full cursor-pointer accent-white"
          />
        </div>

        {notice && (
          <div className="pointer-events-none absolute bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-xs font-medium backdrop-blur-md">
            {notice}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
