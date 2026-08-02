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

    const settings = await db.playerSettings.getOrCreate(session.user.id);

    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    logger.error("Get Settings error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    const updatedSettings = await db.playerSettings.update(session.user.id, {
      theme: body.theme,
      soundEnabled: body.soundEnabled,
      soundVolume: body.soundVolume,
      animations: body.animations,
      language: body.language,
      publicProfile: body.publicProfile,
      showOnLeaderboard: body.showOnLeaderboard,
    });

    return NextResponse.json({
      success: true,
      message: "Player settings updated successfully",
      data: updatedSettings,
    });
  } catch (error) {
    logger.error("Update Settings error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
