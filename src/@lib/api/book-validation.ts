export class BookValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BookValidationError";
  }
}

export function isUploadFile(
  value: FormDataEntryValue | null
): value is File {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as File).arrayBuffer === "function" &&
    (value as File).size > 0
  );
}

export function assertRequiredBookFields({
  title,
  publishYear,
  hasImage,
  hasPdf,
}: {
  title: unknown;
  publishYear: unknown;
  hasImage: boolean;
  hasPdf: boolean;
}) {
  if (!String(title || "").trim()) {
    throw new BookValidationError("Kitab adı tələb olunur.");
  }
  if (!String(publishYear || "").trim()) {
    throw new BookValidationError("Nəşr tarixi tələb olunur.");
  }
  if (!hasImage) {
    throw new BookValidationError("Kitab şəkli tələb olunur.");
  }
  if (!hasPdf) {
    throw new BookValidationError("PDF faylı tələb olunur.");
  }
}

export function assertImageFile(file: FormDataEntryValue | null) {
  if (!isUploadFile(file) || !file.type.startsWith("image/")) {
    throw new BookValidationError(
      "Şəkil sahəsinə yalnız şəkil faylı yükləyin."
    );
  }
}

export async function assertPdfFile(file: FormDataEntryValue | null) {
  if (
    !isUploadFile(file) ||
    file.type !== "application/pdf" ||
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new BookValidationError("Yalnız PDF faylı yükləyə bilərsiniz.");
  }

  const signature = Buffer.from(
    await file.slice(0, 5).arrayBuffer()
  ).toString("utf8");
  if (!signature.startsWith("%PDF")) {
    throw new BookValidationError("Yüklənən fayl etibarlı PDF deyil.");
  }
}
