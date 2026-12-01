import Container from "@/app/components/shared/Container";
import type { ReactNode } from "react";

export default function CategoryLayout({ children }: { children: ReactNode }) {
  return <Container>{children}</Container>;
}
