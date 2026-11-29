import Container from "@/app/components/shared/Container";

export const metadata = {
  title: "Qalereya | Elşən İsmayılov",
};

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Container>{children}</Container>;
}
