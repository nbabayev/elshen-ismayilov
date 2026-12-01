import { after, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { connectDB } from "@/@lib/api/db";
import * as bookService from "@/services/book.service";
import bookNotificationService from "@/services/bookNotification.service";
import { uploadFile, uploadImage } from "@/@lib/api/cloudinary";
import {
  InvalidSpotifyUrlError,
  validateAndNormalizeSpotifyUrl,
} from "@/app/utils/spotifyUrl";
import {
  assertImageFile,
  assertPdfFile,
  assertRequiredBookFields,
  BookValidationError,
  isUploadFile,
} from "@/@lib/api/book-validation";

async function parseBookBody(req: Request) {
  const contentType = req.headers.get("content-type") || "";

  if (!contentType.includes("multipart/form-data")) {
    const body = await req.json();
    if (!Object.prototype.hasOwnProperty.call(body, "SpotifyUrl")) {
      return body;
    }
    return {
      ...body,
      SpotifyUrl: validateAndNormalizeSpotifyUrl(body?.SpotifyUrl),
    };
  }

  const formData = await req.formData();
  const imageFile = formData.get("Image");
  const pdfFile = formData.get("Pdf");

  if (formData.has("Title") && !String(formData.get("Title") || "").trim()) {
    throw new BookValidationError("Kitab adı tələb olunur.");
  }
  if (
    formData.has("PublishYear") &&
    !String(formData.get("PublishYear") || "").trim()
  ) {
    throw new BookValidationError("Nəşr tarixi tələb olunur.");
  }

  if (isUploadFile(imageFile)) {
    assertImageFile(imageFile);
  }
  if (isUploadFile(pdfFile)) {
    await assertPdfFile(pdfFile);
  }

  const body: Record<string, unknown> = {
    Title: formData.get("Title"),
    Author: formData.get("Author"),
    Description: formData.get("Description"),
    Format: formData.get("Format"),
    Barcode: formData.get("Barcode"),
    PublishYear: formData.get("PublishYear"),
    Language: formData.get("Language"),
    Circulation: formData.get("Circulation"),
    Publisher: formData.get("Publisher"),
    PageCount: formData.get("PageCount"),
    CoverType: formData.get("CoverType"),
    Paper: formData.get("Paper"),
    Size: formData.get("Size"),
    NotifyUsers:
      formData.get("NotifyUsers") === "true" ||
      formData.get("NotifyUsers") === "on",
  };

  for (const key of Object.keys(body)) {
    if (key !== "NotifyUsers" && !formData.has(key)) {
      delete body[key];
    }
  }

  if (formData.has("SpotifyUrl")) {
    body.SpotifyUrl = validateAndNormalizeSpotifyUrl(
      formData.get("SpotifyUrl")
    );
  }

  if (isUploadFile(imageFile)) {
    body.Image = await uploadImage(imageFile);
  } else if (formData.get("ImageUrl")) {
    body.Image = formData.get("ImageUrl");
  }

  if (isUploadFile(pdfFile)) {
    body.PdfUrl = await uploadFile(pdfFile, "books/pdf");
  } else if (formData.get("PdfUrl")) {
    body.PdfUrl = formData.get("PdfUrl");
  }

  return body;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const bySlug = await bookService.getBySlug(id);
    if (bySlug) return NextResponse.json(bySlug);

    const numericId = Number(id);
    if (!Number.isNaN(numericId)) {
      const byId = await bookService.getById(numericId);
      if (byId) return NextResponse.json(byId);
    }

    return NextResponse.json({ error: "Kitab tapılmadı" }, { status: 404 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: "Yanlış ID" }, { status: 400 });
    }
    const existing = await bookService.getById(numericId);
    if (!existing) {
      return NextResponse.json({ error: "Kitab tapılmadı" }, { status: 404 });
    }

    const body = await parseBookBody(req);
    const shouldNotify = body?.NotifyUsers === true;
    const { NotifyUsers: _notifyUsers, ...bookBody } = body;
    assertRequiredBookFields({
      title: bookBody.Title ?? existing.Title,
      publishYear: bookBody.PublishYear ?? existing.PublishYear,
      hasImage: Boolean(bookBody.Image ?? existing.Image),
      hasPdf: Boolean(bookBody.PdfUrl ?? existing.PdfUrl),
    });

    const updated = await bookService.update(numericId, bookBody);
    const notification = await bookNotificationService.createNotification(
      numericId,
      shouldNotify
    );

    if (notification) {
      after(() =>
        bookNotificationService.processNotification(notification.id)
      );
    }

    // Admin update: növbəti oxunuşda köhnə cache gözlədilməsin
    revalidateTag("books", { expire: 0 });
    return NextResponse.json({
      ...updated,
      notificationQueued: Boolean(notification),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      {
        status:
          err instanceof InvalidSpotifyUrlError ||
          err instanceof BookValidationError
            ? 400
            : 500,
      }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: "Yanlış ID" }, { status: 400 });
    }
    await bookService.remove(numericId);
    revalidateTag("books", { expire: 0 });
    return NextResponse.json({ message: "Kitab silindi" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
