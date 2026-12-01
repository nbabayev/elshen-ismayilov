import { NextResponse } from "next/server";
import { connectDB } from "@/@lib/api/db";
import { requireAdmin } from "@/@lib/auth/require-admin";
import * as aboutService from "@/services/about.service";

export async function GET() {
  try {
    await connectDB();
    const result = await aboutService.getAbout();
    return NextResponse.json(result || {});
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.response;

  try {
    await connectDB();
    const contentType = req.headers.get("content-type") || "";
    let payload: Record<string, any>;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      payload = Object.fromEntries(formData.entries());
    } else {
      payload = await req.json();
    }

    const result = await aboutService.updateAbout(payload);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
