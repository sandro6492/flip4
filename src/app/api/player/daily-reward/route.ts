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

    const rewardState = await db.dailyRewards.findByUserId(session.user.id);

    return NextResponse.json({
      success: true,
      data: rewardState,
    });
  } catch (error) {
    logger.error("Get Daily Reward error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch daily reward status" },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const result = await db.dailyRewards.claim(session.user.id);

    return NextResponse.json({
      success: true,
      message: `Daily reward claimed! Received ${result.rewardCoins} coins and ${result.rewardXp} XP!`,
      data: result,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to claim daily reward";
    logger.error("Claim Daily Reward error:", error);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 400 }
    );
  }
}
