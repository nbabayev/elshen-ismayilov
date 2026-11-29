import { NextResponse } from "next/server";
import { connectDB } from "@/@lib/api/db";
import { requireAdmin } from "@/@lib/auth/require-admin";
import { Article, Video, Book, Gallery } from "@/models";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.response;

  try {
    await connectDB();

    const [videos, articles, books, gallery] = await Promise.all([
      Video.count({ where: { isDeleted: false } }),
      Article.count({ where: { isDeleted: false } }),
      Book.count({ where: { isDeleted: false } }),
      Gallery.count({ where: { isDeleted: false } }),
    ]);

    return NextResponse.json({
      success: true,
      data: { videos, articles, books, gallery },
    });
  } catch (error) {
    console.error("GET /api/admin/stats", error);
    return NextResponse.json(
      { success: false, message: "Saylar yüklənmədi" },
      { status: 500 }
    );
  }
}
