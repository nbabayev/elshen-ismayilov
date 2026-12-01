import type { Metadata } from "next";
import type { ReactNode } from "react";
import { buildPageMetadata } from "@/app/utils/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Haqqında",
  description:
    "Elşən İsmayılov haqqında — təhsil, fəaliyyət və nəşrlər.",
  path: "/about",
});

interface AboutLayoutProps {
  children: ReactNode;
}

export default function AboutLayout({ children }: AboutLayoutProps) {
  return <div>{children}</div>;
}
