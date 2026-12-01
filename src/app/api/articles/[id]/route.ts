import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { connectDB } from "@/@lib/api/db";
import * as articleService from "@/services/article.service";
import { uploadImage } from "@/@lib/api/cloudinary";

export const maxDuration = 60;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const article = await articleService.getById(id);
    if (!article) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }
    return NextResponse.json(article);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const contentType = req.headers.get("content-type") || "";
    let body: Record<string, unknown>;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const imageFile = formData.get("Image");
      const thumbFile = formData.get("Thumb_img");
      let imageUrl: string | undefined;
      let thumbUrl: string | undefined;

      if (imageFile instanceof File) {
        imageUrl = await uploadImage(imageFile);
      }
      if (thumbFile instanceof File) {
        thumbUrl = await uploadImage(thumbFile);
      }

      const categoryIdsRaw = formData.get("CategoryIds");
      let categoryIds: unknown;
      if (typeof categoryIdsRaw === "string" && categoryIdsRaw) {
        try {
          categoryIds = JSON.parse(categoryIdsRaw);
        } catch {
          categoryIds = undefined;
        }
      }

      body = {
        Title: formData.get("Title"),
        ShortDescription: formData.get("ShortDescription"),
        Content: formData.get("Content"),
        Slug: formData.get("Slug"),
        ViewDate: formData.get("ViewDate"),
        ReadMinute: formData.get("ReadMinute"),
        CategoryIds: categoryIds,
      };
      if (imageUrl) body.Image = imageUrl;
      if (thumbUrl) body.Thumb_img = thumbUrl;
    } else {
      body = await req.json();
    }

    const article = await articleService.findBySlug(id);
    if (!article) {
      return NextResponse.json({ error: "Məqalə tapılmadı" }, { status: 404 });
    }

    const updatedArticle = await articleService.update(article.Id, body);
    revalidateTag("articles", "max");
    return NextResponse.json(updatedArticle);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const article = await articleService.findBySlug(id);
    const removeId = article?.Id ?? Number(id);
    await articleService.remove(removeId);
    return NextResponse.json({ message: "Məqalə silindi" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "http://localhost:3001",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}