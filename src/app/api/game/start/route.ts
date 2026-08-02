import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { GameService } from "@/lib/services/game-service";
import { logger } from "@/lib/logger";
import { z } from "zod";

const startGameSchema = z.object({
  gameCode: z.string().min(1, "Game code is required"),
  wagerAmount: z.number().min(10, "Minimum wager is 10 virtual coins"),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = startGameSchema.safeParse(body);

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

    const { gameCode, wagerAmount } = result.data;

    const gameStartData = await GameService.startGame({
      userId: session.user.id,
      gameCode,
      wagerAmount,
    });

    return NextResponse.json({
      success: true,
      message: "Game session started successfully",
      data: gameStartData,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to start game session";
    logger.error("Start Game API error:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
