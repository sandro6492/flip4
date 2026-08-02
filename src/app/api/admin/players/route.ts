import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db, pool } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("query") || "";

    let query = `
      SELECT u.id, u.name, u.email, u.role, u.status, u.created_at,
             ps.level, ps.xp, ps.virtual_coins, ps.games_played, ps.wins, ps.losses
      FROM users u
      LEFT JOIN player_statistics ps ON u.id = ps.user_id
    `;

    const values: unknown[] = [];
    if (search) {
      query += ` WHERE LOWER(u.name) LIKE $1 OR LOWER(u.email) LIKE $1`;
      values.push(`%${search.toLowerCase()}%`);
    }

    query += ` ORDER BY u.created_at DESC LIMIT 50`;

    const res = await pool.query(query, values);

    return NextResponse.json({
      success: true,
      data: res.rows.map((r) => ({
        id: String(r.id),
        name: r.name ? String(r.name) : "Player",
        email: String(r.email),
        role: String(r.role),
        status: String(r.status),
        createdAt: new Date(r.created_at as string | Date),
        level: Number(r.level || 1),
        xp: Number(r.xp || 0),
        virtualCoins: Number(r.virtual_coins || 0),
        gamesPlayed: Number(r.games_played || 0),
        wins: Number(r.wins || 0),
        losses: Number(r.losses || 0),
      })),
    });
  } catch (error) {
    logger.error("Get Admin Players error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch player list" },
      { status: 500 }
    );
  }
}
