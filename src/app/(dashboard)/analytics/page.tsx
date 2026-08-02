"use client";

import React from "react";
import { Activity, Swords, Clock, Flame, Coins } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useGameAnalytics } from "@/hooks/use-game-engine";

export default function GameAnalyticsPage() {
  const { data: analytics, isLoading } = useGameAnalytics();

  if (isLoading || !analytics) {
    return (
      <div className="max-w-5xl mx-auto space-y-4 py-8">
        <div className="w-full h-64 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Activity className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Performance Analytics</h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            In-depth statistical telemetry, win/loss ratios, average session durations, and lifetime metrics.
          </p>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Win Rate</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Swords className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{analytics.winRate}%</div>
          <p className="text-[11px] text-emerald-400 font-medium">
            {analytics.wins} Wins / {analytics.losses} Losses
          </p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Avg Session</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{analytics.avgSessionTimeSeconds}s</div>
          <p className="text-[11px] text-indigo-400 font-medium">Average Match Duration</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Longest Match</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{analytics.longestSessionSeconds}s</div>
          <p className="text-[11px] text-purple-400 font-medium">Max Session Duration</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Max Payout</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{analytics.biggestWin.toLocaleString()}</div>
          <p className="text-[11px] text-amber-400 font-medium">Single Game Highest Win</p>
        </Card>
      </div>

      {/* Lifetime Progression Overview */}
      <Card variant="glass" className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-zinc-800 pb-3">
          Lifetime Telemetry Summary
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="space-y-3">
            <div className="flex justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-zinc-400">Total Games Played</span>
              <span className="font-bold text-white">{analytics.gamesPlayed} Matches</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-zinc-400">Total XP Accumulated</span>
              <span className="font-bold text-indigo-400">{analytics.xp.toLocaleString()} XP</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-zinc-400">Player Rank Level</span>
              <span className="font-bold text-amber-400">Level {analytics.level}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-zinc-400">Lifetime Coins Wagered</span>
              <span className="font-bold text-amber-400">{analytics.lifetimeWager.toLocaleString()} Coins</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-zinc-400">Current Virtual Balance</span>
              <span className="font-bold text-emerald-400">{analytics.virtualCoins.toLocaleString()} Coins</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-zinc-400">Favorite Game Title</span>
              <span className="font-bold text-purple-400">{analytics.favoriteGame}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
