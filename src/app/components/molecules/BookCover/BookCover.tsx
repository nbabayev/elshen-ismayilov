"use client";

import { useState } from "react";
import Image from "next/image";
import Button from "@/app/components/atoms/Button";
import ArticleShare from "@/app/components/molecules/ArticleShare";
import ShareIcon from "@/app/components/shared/ShareIcon";
import { isValidSpotifyUrl, normalizeSpotifyUrl } from "@/app/utils/spotifyUrl";

type BookCoverProps = {
  title: string;
  image?: string | null;
  audioUrl?: string | null;
  pdfUrl?: string | null;
};

function DownloadSpinner() {
  return (
    <span
      className="inline-block w-[22px] h-[22px] rounded-full border-2 border-[#C88445]/30 border-t-[#C88445] animate-spin"
      aria-hidden
    />
  );
}

function slugFileName(title: string) {
  const base = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9əıöüğçş\- ]/gi, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return `${base || "kitab"}.pdf`;
}

export function getBookPdfDownloadHref(pdfUrl: string, title = "kitab") {
  const params = new URLSearchParams({
    url: pdfUrl,
    filename: slugFileName(title),
  });
  return `/api/books/download?${params.toString()}`;
}

export default function BookCover({
  title,
  image,
  audioUrl,
  pdfUrl,
}: BookCoverProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const normalizedAudioUrl = normalizeSpotifyUrl(audioUrl);
  const validAudioUrl =
    normalizedAudioUrl && isValidSpotifyUrl(normalizedAudioUrl)
      ? normalizedAudioUrl
      : "";

  const handlePdfDownload = async () => {
    if (!pdfUrl || isDownloading) return;

    setIsDownloading(true);
    try {
      const response = await fetch(getBookPdfDownloadHref(pdfUrl, title));
      if (!response.ok) throw new Error("download failed");

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = slugFileName(title);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      // fallback: birbaşa API linki
      window.location.href = getBookPdfDownloadHref(pdfUrl, title);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <ArticleShare
      title={title}
      dialogTitle="Kitabı paylaş"
      renderTrigger={(openShare) => (
        <div>
          <div className="bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.07)] p-5">
            <div className="aspect-square w-full max-w-[320px] mx-auto">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt={title}
                  className="max-w-full max-h-full object-contain drop-shadow-md m-auto"
                />
              ) : (
                <div className="w-full h-full bg-[#f5f5f5] rounded-xl" />
              )}
            </div>
            <div className="mt-4 flex items-center justify-between">
              {validAudioUrl && (
                <a
                  href={validAudioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 cursor-pointer text-[#C88445] hover:text-[#AD6E33] transition-colors font-lexend text-[13px] md:text-[14px] font-medium"
                  aria-label="Dinlə"
                >
                  <img src="/icons/book-headphones.svg" alt="" />
                  <span>Dinlə</span>
                </a>
              )}

              <button
                type="button"
                onClick={handlePdfDownload}
                disabled={!pdfUrl || isDownloading}
                className="ml-auto text-[#C88445] hover:text-[#AD6E33] transition-colors p-1 disabled:opacity-70 disabled:cursor-wait min-w-[30px] min-h-[30px] inline-flex items-center justify-center"
                aria-label={isDownloading ? "PDF yüklənir" : "PDF yüklə"}
                aria-busy={isDownloading}
              >
                {isDownloading ? (
                  <DownloadSpinner />
                ) : (
                  <Image
                    src="/icons/download-cloud.svg"
                    alt=""
                    width={22}
                    height={22}
                    className="cursor-pointer"
                  />
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <Button onClick={openShare}>
              Paylaş <ShareIcon />
            </Button>
          </div>
        </div>
      )}
    />
  );
}
