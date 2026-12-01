import Container from "@/app/components/shared/Container";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { buildPageMetadata } from "@/app/utils/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Əlaqə",
  description:
    "Elşən İsmayılov ilə əlaqə — suallarınızı və təkliflərinizi göndərin.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative -mb-20 bg-[url(/images/contact-pattern.png)] bg-repeat-x bg-bottom pb-28 md:-mb-40 md:pb-48">
      <Container>{children}</Container>
    </div>
  );
}
