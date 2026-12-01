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
    assertRequiredBookFields({
      title: body?.Title,
      publishYear: body?.PublishYear,
      hasImage: false,
      hasPdf: false,
    });
    return {
      ...body,
      SpotifyUrl: validateAndNormalizeSpotifyUrl(body?.SpotifyUrl),
    };
  }

  const formData = await req.formData();
  const imageFile = formData.get("Image");
  const pdfFile = formData.get("Pdf");
  const title = formData.get("Title");
  const publishYear = formData.get("PublishYear");

  assertRequiredBookFields({
    title,
    publishYear,
    hasImage: isUploadFile(imageFile),
    hasPdf: isUploadFile(pdfFile),
  });
  assertImageFile(imageFile);
  await assertPdfFile(pdfFile);

  const spotifyUrl = validateAndNormalizeSpotifyUrl(
    formData.get("SpotifyUrl")
  );

  let imageUrl = String(formData.get("ImageUrl") || "");
  let pdfUrl = String(formData.get("PdfUrl") || "");

  if (isUploadFile(imageFile)) {
    imageUrl = await uploadImage(imageFile);
  }

  if (isUploadFile(pdfFile)) {
    pdfUrl = await uploadFile(pdfFile, "books/pdf");
  }

  return {
    Title: title,
    Author: formData.get("Author"),
    Description: formData.get("Description"),
    Image: imageUrl,
    PdfUrl: pdfUrl,
    SpotifyUrl: spotifyUrl,
    Format: formData.get("Format"),
    Barcode: formData.get("Barcode"),
    PublishYear: publishYear,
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
}

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 10;
    const result = await bookService.getAll({ page, limit });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await parseBookBody(req);
    const shouldNotify = body?.NotifyUsers === true;
    const { NotifyUsers: _notifyUsers, ...bookBody } = body;

    const book = await bookService.create({
      ...bookBody,
      Slug: bookBody?.Slug || bookService.slugifyTitle(bookBody?.Title || ""),
    });

    const notification = await bookNotificationService.createNotification(
      book.Id,
      shouldNotify
    );

    if (notification) {
      after(() =>
        bookNotificationService.processNotification(notification.id)
      );
    }

    revalidateTag("books", { expire: 0 });

    return NextResponse.json(
      {
        ...book,
        notificationQueued: Boolean(notification),
      },
      { status: 201 }
    );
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
