import {
  Geist,
  Geist_Mono,
  Roboto_Slab,
  Lexend,
  Playfair_Display,
} from "next/font/google";

import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import "swiper/css";
import { Providers } from "./Provider";
import JsonLd from "@/app/components/shared/JsonLd";
import {
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  getSiteUrl,
  personJsonLd,
  websiteJsonLd,
} from "@/app/utils/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  weight: ["400", "500", "700"], // dizayna uyğun olaraq seç
  variable: "--font-roboto-slab", // optional CSS variable
  display: "swap", // fonts yüklənərkən fallback göstərilsin
});

const lexend = Lexend({
  subsets: ["latin"],
  weight: ["400", "500", "700"], // dizayna uyğun olaraq seç
  variable: "--font-lexend", // optional CSS variable
  display: "swap", // fonts yüklənərkən fallback göstərilsin
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair_Display = Playfair_Display({
  variable: "--playfair_Display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  keywords: [
    "Elşən İsmayılov",
    "dərslər",
    "moizələr",
    "məqalələr",
    "kitablar",
    "İslam",
  ],
  openGraph: {
    type: "website",
    locale: "az_AZ",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: getSiteUrl(),
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: getSiteUrl(),
  },
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="az" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${robotoSlab.variable} ${lexend.variable} ${playfair_Display.variable}`}
        style={{ backgroundColor: "#f0edea" }}
      >
        <JsonLd data={[websiteJsonLd(), personJsonLd()]} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
