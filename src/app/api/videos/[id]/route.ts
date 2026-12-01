import { connectDB } from "@/@lib/api/db";
import { getById, update, remove } from "@/services/video.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  const data = await getById(Number(id));

  if (!data) {
    return Response.json(
      { success: false, message: "Not found" },
      { status: 404 }
    );
  }

  return Response.json({ success: true, data });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  const formData = await req.formData();

  const typeRaw = formData.get("Type");
  const categoryIdsRaw = formData.get("CategoryIds");

  const payload = {
    Title: formData.get("Title"),
    Thumb_img: formData.get("Thumb_img"),
    Selected_Thumb_img: formData.get("Selected_Thumb_img"),
    Link: formData.get("Link"),
    NonEmbedLink: formData.get("NonEmbedLink"),
    Type: typeRaw != null ? parseInt(String(typeRaw)) : undefined,
    CategoryIds: JSON.parse(
      (typeof categoryIdsRaw === "string" ? categoryIdsRaw : null) || "[]"
    ),
  };
  const data = await update(Number(id), payload);
  return Response.json({ success: true, data });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  await remove(Number(id));
  return Response.json({ success: true });
}