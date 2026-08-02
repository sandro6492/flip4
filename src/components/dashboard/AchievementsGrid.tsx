"use client";

import React from "react";
import { Trophy, Gamepad2, Star, Coins, Lock, CheckCircle2 } from "lucide-react";
import { Card } from "../ui/Card";
import { useAchievements } from "@/hooks/use-player-system";

export function AchievementsGrid() {
  const { data: achievements, isLoading } = useAchievements();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Trophy":
        return <Trophy className="w-5 h-5" />;
      case "Star":
        return <Star className="w-5 h-5" />;
      case "Coins":
        return <Coins className="w-5 h-5" />;
      default:
        return <Gamepad2 className="w-5 h-5" />;
    }
  };

  if (isLoading || !achievements) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-zinc-900 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {achievements.map((ach) => (
        <Card
          key={ach.id}
          variant={ach.unlocked ? "glow" : "glass"}
          className={`p-5 transition-all space-y-3 relative overflow-hidden ${
            ach.unlocked
              ? "border-amber-500/30 bg-amber-950/10"
              : "opacity-60 border-zinc-800"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div
              className={`p-3 rounded-2xl border ${
                ach.unlocked
                  ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                  : "bg-zinc-800/80 text-zinc-500 border-zinc-700/50"
              }`}
            >
              {getIcon(ach.icon)}
            </div>

            {ach.unlocked ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" /> Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
                <Lock className="w-3 h-3" /> Locked
              </span>
            )}
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">{ach.title}</h4>
            <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{ach.description}</p>
          </div>

          <div className="flex items-center justify-between text-[11px] font-semibold pt-2 border-t border-zinc-800/60 text-zinc-400">
            <span>Reward</span>
            <div className="flex items-center gap-2">
              <span className="text-amber-400">+{ach.rewardCoins} Coins</span>
              <span className="text-indigo-400">+{ach.rewardXp} XP</span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
