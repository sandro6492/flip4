import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { GameService } from "@/lib/services/game-service";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const analytics = await GameService.getPlayerAnalytics(session.user.id);

    return NextResponse.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    logger.error("Get Game Analytics error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch game analytics" },
      { status: 500 }
    );
  }
}
