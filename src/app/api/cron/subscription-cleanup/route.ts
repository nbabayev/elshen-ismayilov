import { connectDB } from "@/@lib/api/db";
import subscriptionService from "@/services/subscription.service";

export const maxDuration = 60;

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const result =
      await subscriptionService.deleteExpiredUnverifiedSubscriptions(24);

    return Response.json({
      success: true,
      maxAgeHours: 24,
      ...result,
    });
  } catch (error) {
    console.error("Subscription cleanup cron failed:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
