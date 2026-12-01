type BookRequiredFields = {
  title: string;
  publishYear: string;
  image: File | "";
  imageUrl?: string;
  pdf: File | "";
  pdfUrl?: string;
};

export function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" &&
    file.name.toLowerCase().endsWith(".pdf")
  );
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

export function getBookFormValidationError({
  title,
  publishYear,
  image,
  imageUrl,
  pdf,
  pdfUrl,
}: BookRequiredFields): string | null {
  if (!title.trim()) return "Kitab adı tələb olunur.";
  if (!publishYear.trim()) return "Nəşr tarixi tələb olunur.";

  const imageFile = image instanceof File ? image : null;
  if (!imageFile && !imageUrl?.trim()) return "Kitab şəkli tələb olunur.";
  if (imageFile && !isImageFile(imageFile)) {
    return "Şəkil sahəsinə yalnız şəkil faylı yükləyin.";
  }

  const pdfFile = pdf instanceof File ? pdf : null;
  if (!pdfFile && !pdfUrl?.trim()) return "PDF faylı tələb olunur.";
  if (pdfFile && !isPdfFile(pdfFile)) {
    return "Yalnız PDF faylı yükləyə bilərsiniz.";
  }

  return null;
}
