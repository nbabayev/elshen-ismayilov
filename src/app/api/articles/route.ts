import { after, NextResponse } from "next/server";
import { connectDB } from "@/@lib/api/db";
import * as articleService from "@/services/article.service";
import articleNotificationService from "@/services/articleNotification.service";
import { uploadImage } from "@/@lib/api/cloudinary";
import { parseListQuery } from "@/@lib/parseListQuery";
import { slugifyTitle } from "@/@lib/slugify";
import { requireAdmin } from "@/@lib/auth/require-admin";

// Article content in article Route of Public & ADMIN Article Content TABLE route
export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const { categoryIds, ...rest } = parseListQuery(searchParams);
    const admin = await requireAdmin();
    const result = await articleService.getAll({
      categoryIds: categoryIds.length ? categoryIds : undefined,
      ...rest,
      includeHidden:
        admin.ok && searchParams.get("includeHidden") === "true",
    });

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

    const contentType = req.headers.get("content-type") || "";
    let body;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const imageFile = formData.get("Image");
      const thumbFile = formData.get("Thumb_img");
      let imageUrl = "";
      let thumbUrl = "";

      if (
        imageFile &&
        typeof imageFile === "object" &&
        typeof imageFile.arrayBuffer === "function"
      ) {
        imageUrl = await uploadImage(imageFile);
      }

      if (
        thumbFile &&
        typeof thumbFile === "object" &&
        typeof thumbFile.arrayBuffer === "function"
      ) {
        thumbUrl = await uploadImage(thumbFile);
      }

      body = {
        Title: formData.get("Title"),
        ShortDescription: formData.get("ShortDescription"),
        Content: formData.get("Content"),
        Slug: formData.get("Slug"),
        Image: imageUrl,
        Thumb_img: thumbUrl || imageUrl,
        ViewDate: formData.get("ViewDate"),
        ReadMinute: formData.get("ReadMinute"),
        NotifyUsers:
          formData.get("NotifyUsers") === "true" ||
          formData.get("NotifyUsers") === "on",
      };
    } else {
      body = await req.json();
    }

    const shouldNotify = body?.NotifyUsers === true;
    const { NotifyUsers: _notifyUsers, ...articleBody } = body;
    const slugRaw =
      typeof body?.Slug === "string" && body.Slug.trim()
        ? body.Slug.trim()
        : slugifyTitle(String(body?.Title || ""));
    const payload = {
      ...articleBody,
      Slug: slugRaw || slugifyTitle(String(body?.Title || "article")),
      Thumb_img:
        body?.Thumb_img ||
        articleBody?.Thumb_img ||
        articleBody?.Image ||
        body?.Image ||
        "",
    };

    const article = await articleService.create(payload);
    const notification = await articleNotificationService.createNotification(
      article.Id,
      shouldNotify
    );

    if (notification) {
      after(() =>
        articleNotificationService.processNotification(notification.id)
      );
    }

    return NextResponse.json(
      {
        ...article.toJSON(),
        notificationQueued: Boolean(notification),
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

// export async function OPTIONS(req) {
//   return new NextResponse(null, {
//     status: 200,
//     headers: {
//       "Access-Control-Allow-Origin": "http://localhost:3001",
//       "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
//       "Access-Control-Allow-Headers": "Content-Type, Authorization",
//     },
//   });
// }
