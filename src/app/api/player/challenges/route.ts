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

    const challenges = await db.challenges.getUserChallenges(session.user.id);

    return NextResponse.json({
      success: true,
      data: challenges,
    });
  } catch (error) {
    logger.error("Get Challenges error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch challenges" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { userChallengeId } = await req.json();

    if (!userChallengeId || typeof userChallengeId !== "string") {
      return NextResponse.json(
        { success: false, error: "Missing userChallengeId" },
        { status: 400 }
      );
    }

    const reward = await db.challenges.claimReward(session.user.id, userChallengeId);

    return NextResponse.json({
      success: true,
      message: `Challenge reward claimed! Received ${reward.coins} coins and ${reward.xp} XP.`,
      data: reward,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to claim challenge reward";
    logger.error("Claim Challenge error:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
