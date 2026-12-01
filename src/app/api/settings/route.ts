import { NextResponse } from "next/server";
import { connectDB } from "@/@lib/api/db";
import * as settingsService from "@/services/settings.service";

export async function GET() {
  try {
    await connectDB();
    const result = await settingsService.getSettings();
    return NextResponse.json(result || {});
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectDB();
    const contentType = req.headers.get("content-type") || "";
    let payload: Record<string, unknown>;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      payload = Object.fromEntries(formData.entries());

      if (payload.ShowStats !== undefined) {
        payload.ShowStats = payload.ShowStats === "true";
      }
      if (payload.StudentCount !== undefined) {
        payload.StudentCount = parseInt(String(payload.StudentCount)) || 0;
      }
    } else {
      payload = await req.json();
    }

    const result = await settingsService.updateSettings(payload);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}