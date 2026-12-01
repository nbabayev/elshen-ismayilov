import { moveCategory } from "@/services/category.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const id = body.id;
    const parentId = body.parent_id ?? null;

    const data = await moveCategory(id, parentId);

    return Response.json({ success: true, data });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json(
      { success: false, message },
      { status: 400 }
    );
  }
}