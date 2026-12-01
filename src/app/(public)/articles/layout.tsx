import type { Metadata } from "next";
import type { ReactNode } from "react";

/** Detail səhifələr `generateMetadata` ilə override edir; bu yalnız fallback-dir. */
export const metadata: Metadata = {
  title: "Məqalə",
};

export default function ArticleDetailLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div>{children}</div>;
}
