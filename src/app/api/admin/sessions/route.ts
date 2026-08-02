import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const activeSessions = await db.gameSession.getActiveSessions();

    return NextResponse.json({
      success: true,
      data: activeSessions,
    });
  } catch (error) {
    logger.error("Get Admin Active Sessions error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch active game sessions" },
      { status: 500 }
    );
  }
}
