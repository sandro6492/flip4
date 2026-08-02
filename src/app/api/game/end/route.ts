import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { GameService } from "@/lib/services/game-service";
import { logger } from "@/lib/logger";
import { z } from "zod";

const endGameSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  outcome: z.enum(["WIN", "LOSS", "DRAW", "CANCELLED"]),
  winAmount: z.number().min(0),
  score: z.number().optional(),
  details: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = endGameSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { sessionId, outcome, winAmount, score, details } = result.data;

    const gameEndData = await GameService.endGame({
      sessionId,
      outcome,
      winAmount,
      score,
      details,
    });

    return NextResponse.json({
      success: true,
      message: "Game session completed successfully",
      data: gameEndData,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to end game session";
    logger.error("End Game API error:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
