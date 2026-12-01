import { getAll, create } from "@/services/miniSlider.service";
import cloudinary from "@/@lib/api/cloudinary";
import { connectDB } from "@/@lib/api/db";

export async function GET() {
  try {
    await connectDB();
    const result = await getAll();
    return Response.json({ data: result });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const formData = await req.formData();

    const file = formData.get("ImageUrl");
    let uploadedImage: string | null = null;

    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      uploadedImage = await new Promise<string>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "elshan_media" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result!.secure_url);
          }
        );
        stream.end(buffer);
      });
    }

    const listingRaw = formData.get("ListingNumber");

    const payload = {
      Title: formData.get("Title") || "",
      ImageUrl: uploadedImage,
      Link: formData.get("Link") || "",
      ListingNumber:
        listingRaw != null ? parseInt(String(listingRaw)) || 0 : 0,
    };

    if (!payload.ImageUrl) {
      return Response.json({ error: "Image is required" }, { status: 400 });
    }

    const slide = await create(payload);
    return Response.json({ data: slide }, { status: 201 });
  } catch (err) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}