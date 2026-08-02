import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const metric = (searchParams.get("metric") || "xp") as
      | "xp"
      | "virtualCoins"
      | "lifetimeWager"
      | "gamesPlayed"
      | "winRate"
      | "biggestWin";
    const timeframe = (searchParams.get("timeframe") || "all") as "all" | "weekly" | "monthly";
    const limit = Number(searchParams.get("limit") || 50);

    const entries = await db.leaderboards.getLeaderboard(metric, timeframe, limit);

    return NextResponse.json({
      success: true,
      data: entries,
    });
  } catch (error) {
    logger.error("Get Leaderboards error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
