"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getYoutubeEmbedUrl } from "@/app/utils/youtube";

interface SearchResult {
  Id: number;
  Title: string;
  Slug?: string;
  searchType: "article" | "video";
  Link: string;
}

const SearchModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [open, setOpen] = useState({
    link: "",
    isOpen: false,
  });

  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);

  useEffect(() => {
    if (pathname !== lastPathname) {
      onClose();
      setLastPathname(pathname);
    }
  }, [pathname, lastPathname, onClose]);

  const handleOpenContent = (link: string) => {
    if (!link) return;
    const embedUrl = getYoutubeEmbedUrl(link);
    setOpen({
      isOpen: true,
      link: `${embedUrl}?rel=0&modestbranding=1&autoplay=1`,
    });
  };

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsAnimating(false);
      document.body.style.overflow = "hidden";
    } else {
      setIsAnimating(true);
      document.body.style.overflow = "unset";
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => {
        document.body.style.overflow = "unset";
        clearTimeout(timer);
      };
    }
  }, [isOpen]);

  const type_map: Record<string, string> = {
    all: "kontent",
    video: "videolar",
    book: "kitablar",
    article: "məqalələr",
  };

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      try {
        const { data } = await axios.get(`/api/search?q=${query}&type=${type}`);
        setResults(data.data);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query, type]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex h-full w-full flex-col overflow-hidden bg-[#f0edea] bg-[url(/images/search_modal_pattern.svg)] bg-[length:100%_auto] bg-bottom bg-no-repeat transition-opacity duration-300 ease-in-out ${
        isAnimating
          ? "pointer-events-none opacity-0"
          : "animate-[search-fade-in_0.3s_ease-out_forwards] opacity-100"
      }`}
    >
      <div
        className={`relative mx-auto box-border flex h-screen w-full max-w-[1200px] flex-col px-5 py-10 transition-[transform,opacity] duration-300 ease-in-out max-[400px]:px-2.5 max-[400px]:py-5 ${
          isAnimating
            ? "translate-y-5 opacity-0"
            : "animate-[search-slide-up_0.4s_ease-out_forwards] translate-y-0 opacity-100"
        }`}
      >
        <div className="mb-[50px] flex items-center justify-between max-[400px]:mb-[30px]">
          <Image src="/images/logo.png" alt="Logo" width={163} height={26} />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border-0 bg-transparent p-2"
          >
            <Image src="/icons/x.svg" alt="Close" width={24} height={24} />
          </button>
        </div>

        <div className="mb-10 flex justify-center">
          <div className="flex h-[60px] w-full max-w-[800px] items-center rounded-lg bg-white px-5 shadow-[0_4px_12px_rgba(0,0,0,0.05)] max-[400px]:h-[50px] max-[400px]:px-2.5">
            <div className="flex flex-1 items-center gap-[15px]">
              {query ? (
                <button
                  type="button"
                  className="flex h-5 w-5 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[#333]"
                  aria-label="Axtarışı təmizlə"
                  onClick={() => setQuery("")}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 5l10 10M15 5L5 15"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              ) : (
                <Image src="/icons/search.svg" alt="" width={20} height={20} />
              )}
              <input
                type="text"
                placeholder="Axtarış"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                className="w-full border-0 text-[18px] text-[#333] outline-none placeholder:text-[#ccc] max-[400px]:text-base"
              />
            </div>
            <div className="mx-5 h-[30px] w-px bg-[#eee] max-[400px]:mx-2.5" />
            <select
              className="cursor-pointer border-0 bg-transparent text-base text-[#666] outline-none max-[400px]:text-sm"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="all">Ümumi</option>
              <option value="video">Videolar</option>
              <option value="book">Kitablar</option>
              <option value="article">Məqalələr</option>
            </select>
          </div>
        </div>

        <div className="z-[1] mx-auto w-full max-w-[800px] flex-1 overflow-y-auto pb-[100px] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-[10px] [&::-webkit-scrollbar-thumb]:bg-[#ccc]">
          {isLoading && <p>Yüklənir...</p>}
          {!isLoading && results.length > 0 && (
            <div className="flex flex-col gap-[15px]">
              {results.map((item) => (
                <Link
                  key={item.Id}
                  href={
                    item.searchType === "article" && item.Slug
                      ? `/articles/${item.Slug}`
                      : ``
                  }
                  className="flex items-center justify-between rounded-lg bg-white px-5 py-[15px] no-underline transition-transform duration-200 hover:-translate-y-0.5"
                  onClick={() => handleOpenContent(item?.Link)}
                >
                  <p className="m-0 font-medium text-[#003a3c]">{item.Title}</p>
                  <span className="rounded bg-[#fdf5ee] px-2 py-1 text-xs text-[#ad6e33]">
                    {item.searchType === "article" ? "Məqalə" : "Video"}
                  </span>
                </Link>
              ))}
            </div>
          )}
          {!isLoading && query && results.length === 0 && (
            <p>Tezliklə {type_map[type]} yüklənəcək.</p>
          )}
        </div>

        {open.isOpen && (
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80"
            onClick={() => setOpen({ link: "", isOpen: false })}
          >
            <div
              className="relative mx-auto w-[95%] max-w-3xl max-[400px]:w-[98%] max-[400px]:max-w-none"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setOpen({ link: "", isOpen: false })}
                className="absolute -top-10 right-0 text-3xl text-white transition-colors hover:text-gray-300"
              >
                ✕
              </button>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black shadow-2xl">
                <iframe
                  className="absolute top-0 left-0 h-full w-full border-0"
                  src={open.link}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchModal;
