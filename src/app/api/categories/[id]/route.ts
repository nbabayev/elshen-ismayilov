import {
  getById,
  removeCategory,
  updateCategory,
} from "@/services/category.service";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await getById(id);
    if (!data)
      return Response.json(
        { success: false, message: "Not found" },
        { status: 404 }
      );

    return Response.json({ success: true, data });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await req.json();
    const { id } = await params;
    await updateCategory(id, body);

    const freshData = await getById(id);

    return Response.json({ success: true, freshData });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json(
      { success: false, message },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await removeCategory(id);

    return Response.json({ success: true, ...data });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json(
      { success: false, message },
      { status: 400 }
    );
  }
}