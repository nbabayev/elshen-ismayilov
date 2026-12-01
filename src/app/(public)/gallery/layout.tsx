import Container from "@/app/components/shared/Container";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { buildPageMetadata } from "@/app/utils/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Qalereya",
  description:
    "Elşən İsmayılovun foto və video qalereyası.",
  path: "/gallery",
});

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return <Container>{children}</Container>;
}
