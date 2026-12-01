import { connectDB } from "@/@lib/api/db";
import { getTree, createCategory } from "@/services/category.service";
import { requireAdmin } from "@/@lib/auth/require-admin";

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const typeRaw = searchParams.get("type");
    const wantsHidden = searchParams.get("getHidden") === "true";
    const admin = await requireAdmin();
    const getHidden = wantsHidden && admin.ok;

    const type =
      typeRaw !== null && !Number.isNaN(Number(typeRaw))
        ? Number(typeRaw)
        : undefined;

    let tree = await getTree(type);

    const isVisible = (cat: { isHidden?: number }) => (cat.isHidden ?? 0) === 0;
    if (!getHidden) {
      tree = tree.filter((cat) => {
        if (!isVisible(cat)) return false;

        if (cat.children) {
          cat.children = cat.children.filter(isVisible);
        }

        return true;
      });
    }

    return Response.json({ success: true, data: tree });
  } catch (e) {
    console.error("GET /api/categories error:", e);
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const data = await createCategory(body);

    return Response.json({ success: true, data }, { status: 201 });
  } catch (e) {
    console.error("POST /api/categories error:", e);
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json(
      { success: false, message },
      { status: 400 }
    );
  }
}