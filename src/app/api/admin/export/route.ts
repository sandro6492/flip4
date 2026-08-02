import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format") || "json";

    const res = await pool.query(`
      SELECT u.id as user_id, u.name, u.email, u.role, u.elo_rating,
             ps.level, ps.xp, ps.virtual_coins, ps.lifetime_wager, ps.games_played, ps.wins, ps.losses
      FROM users u
      LEFT JOIN player_statistics ps ON u.id = ps.user_id
      ORDER BY u.created_at DESC
    `);

    const players = res.rows.map((r) => ({
      userId: String(r.user_id),
      name: r.name ? String(r.name) : "Player",
      email: String(r.email),
      role: String(r.role),
      eloRating: Number(r.elo_rating || 1200),
      level: Number(r.level || 1),
      xp: Number(r.xp || 0),
      virtualCoins: Number(r.virtual_coins || 0),
      lifetimeWager: Number(r.lifetime_wager || 0),
      gamesPlayed: Number(r.games_played || 0),
      wins: Number(r.wins || 0),
      losses: Number(r.losses || 0),
    }));

    if (format === "csv") {
      const headers = ["User ID", "Name", "Email", "Role", "ELO", "Level", "XP", "Virtual Coins", "Lifetime Wager", "Games Played", "Wins", "Losses"];
      const csvRows = [headers.join(",")];

      for (const p of players) {
        const row = [
          `"${p.userId}"`,
          `"${p.name}"`,
          `"${p.email}"`,
          `"${p.role}"`,
          p.eloRating,
          p.level,
          p.xp,
          p.virtualCoins,
          p.lifetimeWager,
          p.gamesPlayed,
          p.wins,
          p.losses,
        ];
        csvRows.push(row.join(","));
      }

      return new NextResponse(csvRows.join("\n"), {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="flip4_players_export.csv"',
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: players,
    });
  } catch (error) {
    logger.error("Export Admin Stats error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to export statistics" },
      { status: 500 }
    );
  }
}
