import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const activity = await db.activityHistory.findByUserId(session.user.id);

    return NextResponse.json({
      success: true,
      data: activity,
    });
  } catch (error) {
    logger.error("Get Activity error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch player activity" },
      { status: 500 }
    );
  }
}
