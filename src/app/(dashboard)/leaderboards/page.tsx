"use client";

import React, { useState } from "react";
import { Trophy, Crown, Sparkles, Coins, Swords, Flame, Award, Filter } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useLeaderboard } from "@/hooks/use-player-system";

export default function LeaderboardsPage() {
  const [metric, setMetric] = useState<"xp" | "virtualCoins" | "lifetimeWager" | "gamesPlayed" | "winRate" | "biggestWin">("xp");
  const [timeframe, setTimeframe] = useState<"all" | "weekly" | "monthly">("all");

  const { data: leaderboard, isLoading } = useLeaderboard(metric, timeframe);

  const top3 = leaderboard?.slice(0, 3) || [];
  const rest = leaderboard?.slice(3) || [];

  const metricsList = [
    { id: "xp", label: "Highest XP", icon: Sparkles },
    { id: "virtualCoins", label: "Highest Balance", icon: Coins },
    { id: "lifetimeWager", label: "Lifetime Wager", icon: Flame },
    { id: "gamesPlayed", label: "Games Played", icon: Swords },
    { id: "winRate", label: "Highest Win Rate", icon: Trophy },
    { id: "biggestWin", label: "Biggest Single Win", icon: Award },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Crown className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Global Leaderboards</h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            Real-time competitive player rankings across all metrics and timeframes.
          </p>
        </div>

        {/* Timeframe Filters */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs z-10">
          <button
            onClick={() => setTimeframe("all")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              timeframe === "all" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            All-Time
          </button>
          <button
            onClick={() => setTimeframe("monthly")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              timeframe === "monthly" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setTimeframe("weekly")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              timeframe === "weekly" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Weekly
          </button>
        </div>
      </div>

      {/* Metric Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {metricsList.map((item) => {
          const Icon = item.icon;
          const isActive = metric === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setMetric(item.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 border border-indigo-500/50"
                  : "bg-zinc-900/80 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 border border-zinc-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Top 3 Podium */}
      {!isLoading && top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {/* #2 Rank */}
          {top3[1] && (
            <Card variant="glass" className="p-6 text-center space-y-3 border-zinc-700/60 md:mt-6">
              <div className="w-12 h-12 rounded-2xl bg-zinc-700/30 border border-zinc-600 text-zinc-200 flex items-center justify-center font-black text-xl mx-auto">
                #2
              </div>
              <p className="font-bold text-lg text-white">{top3[1].name}</p>
              <p className="text-xs text-indigo-400 font-semibold">Level {top3[1].level}</p>
              <div className="pt-2 border-t border-zinc-800 text-xs text-zinc-300 font-bold">
                {metric === "xp" && `${top3[1].xp} XP`}
                {metric === "virtualCoins" && `${top3[1].virtualCoins} Coins`}
                {metric === "lifetimeWager" && `${top3[1].lifetimeWager} Wagered`}
                {metric === "gamesPlayed" && `${top3[1].gamesPlayed} Games`}
                {metric === "winRate" && `${top3[1].winRate}% Win Rate`}
                {metric === "biggestWin" && `${top3[1].biggestWin} Coins`}
              </div>
            </Card>
          )}

          {/* #1 Rank Gold */}
          {top3[0] && (
            <Card variant="glow" className="p-6 text-center space-y-3 border-amber-500/40 bg-amber-950/20">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
                <Crown className="w-8 h-8" />
              </div>
              <p className="font-black text-xl text-white">{top3[0].name}</p>
              <p className="text-xs text-amber-400 font-semibold">Champion · Level {top3[0].level}</p>
              <div className="pt-2 border-t border-zinc-800/80 text-sm text-amber-300 font-black">
                {metric === "xp" && `${top3[0].xp} XP`}
                {metric === "virtualCoins" && `${top3[0].virtualCoins} Coins`}
                {metric === "lifetimeWager" && `${top3[0].lifetimeWager} Wagered`}
                {metric === "gamesPlayed" && `${top3[0].gamesPlayed} Games`}
                {metric === "winRate" && `${top3[0].winRate}% Win Rate`}
                {metric === "biggestWin" && `${top3[0].biggestWin} Coins`}
              </div>
            </Card>
          )}

          {/* #3 Rank */}
          {top3[2] && (
            <Card variant="glass" className="p-6 text-center space-y-3 border-amber-800/60 md:mt-8">
              <div className="w-12 h-12 rounded-2xl bg-amber-800/20 border border-amber-700/50 text-amber-500 flex items-center justify-center font-black text-xl mx-auto">
                #3
              </div>
              <p className="font-bold text-lg text-white">{top3[2].name}</p>
              <p className="text-xs text-indigo-400 font-semibold">Level {top3[2].level}</p>
              <div className="pt-2 border-t border-zinc-800 text-xs text-zinc-300 font-bold">
                {metric === "xp" && `${top3[2].xp} XP`}
                {metric === "virtualCoins" && `${top3[2].virtualCoins} Coins`}
                {metric === "lifetimeWager" && `${top3[2].lifetimeWager} Wagered`}
                {metric === "gamesPlayed" && `${top3[2].gamesPlayed} Games`}
                {metric === "winRate" && `${top3[2].winRate}% Win Rate`}
                {metric === "biggestWin" && `${top3[2].biggestWin} Coins`}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Rankings Table */}
      <Card variant="glass" className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Full Leaderboard Rankings</h3>

        {isLoading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-zinc-900/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : leaderboard?.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-12">No leaderboard data available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-semibold">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">XP</th>
                  <th className="py-3 px-4">Coins</th>
                  <th className="py-3 px-4">Games</th>
                  <th className="py-3 px-4">Win Rate</th>
                  <th className="py-3 px-4">ELO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {leaderboard?.map((entry) => (
                  <tr key={entry.userId} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold">
                      {entry.rank === 1 ? (
                        <span className="text-amber-400 font-black">#1</span>
                      ) : entry.rank === 2 ? (
                        <span className="text-zinc-300 font-black">#2</span>
                      ) : entry.rank === 3 ? (
                        <span className="text-amber-600 font-black">#3</span>
                      ) : (
                        <span className="text-zinc-500">#{entry.rank}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-300 flex items-center justify-center font-bold text-xs uppercase">
                        {entry.name ? entry.name[0] : "P"}
                      </div>
                      {entry.name}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-zinc-300">Lvl {entry.level}</td>
                    <td className="py-3.5 px-4 font-bold text-indigo-400">{entry.xp}</td>
                    <td className="py-3.5 px-4 font-bold text-amber-400">{entry.virtualCoins}</td>
                    <td className="py-3.5 px-4 text-zinc-300">{entry.gamesPlayed}</td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-400">{entry.winRate}%</td>
                    <td className="py-3.5 px-4 font-bold text-indigo-300">{entry.eloRating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
