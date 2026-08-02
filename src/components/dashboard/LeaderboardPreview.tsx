"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trophy, Crown, ArrowRight, Coins, Sparkles, Swords } from "lucide-react";
import { Card } from "../ui/Card";
import { useLeaderboard } from "@/hooks/use-player-system";

export function LeaderboardPreview() {
  const [metric, setMetric] = useState<"xp" | "virtualCoins" | "winRate">("xp");
  const { data: leaderboard, isLoading } = useLeaderboard(metric, "all");

  const top5 = leaderboard?.slice(0, 5) || [];

  return (
    <Card variant="glass" className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Leaderboard Rankings</h3>
            <p className="text-[10px] text-zinc-400">Real-time competitive standings</p>
          </div>
        </div>

        <Link
          href="/leaderboards"
          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
        >
          Full Rankings <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Metric Selector Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
        <button
          onClick={() => setMetric("xp")}
          className={`flex-1 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
            metric === "xp" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Highest XP
        </button>
        <button
          onClick={() => setMetric("virtualCoins")}
          className={`flex-1 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
            metric === "virtualCoins" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Coins
        </button>
        <button
          onClick={() => setMetric("winRate")}
          className={`flex-1 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
            metric === "winRate" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Win Rate
        </button>
      </div>

      {/* Leaderboard Table List */}
      <div className="space-y-2">
        {isLoading ? (
          <div className="space-y-2 py-4">
            <div className="w-full h-10 bg-zinc-900/60 rounded-xl animate-pulse" />
            <div className="w-full h-10 bg-zinc-900/60 rounded-xl animate-pulse" />
          </div>
        ) : top5.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-6">No players ranked yet.</p>
        ) : (
          top5.map((player) => (
            <div
              key={player.userId}
              className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-6 text-center font-bold shrink-0">
                  {player.rank === 1 ? (
                    <Crown className="w-4 h-4 text-amber-400 mx-auto" />
                  ) : player.rank === 2 ? (
                    <span className="text-zinc-300">#2</span>
                  ) : player.rank === 3 ? (
                    <span className="text-amber-600">#3</span>
                  ) : (
                    <span className="text-zinc-500">#{player.rank}</span>
                  )}
                </div>

                <div className="w-7 h-7 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                  {player.name ? player.name[0] : "P"}
                </div>

                <div>
                  <p className="font-bold text-zinc-100">{player.name}</p>
                  <p className="text-[10px] text-zinc-400">Level {player.level}</p>
                </div>
              </div>

              <div className="text-right font-bold text-indigo-300">
                {metric === "xp" && `${player.xp} XP`}
                {metric === "virtualCoins" && `${player.virtualCoins} Coins`}
                {metric === "winRate" && `${player.winRate}%`}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
