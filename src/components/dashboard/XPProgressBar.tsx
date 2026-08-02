"use client";

import React from "react";
import { Star, Zap } from "lucide-react";
import { Badge } from "../ui/Badge";

export interface XPProgressBarProps {
  level: number;
  xp: number;
  className?: string;
}

export function XPProgressBar({ level, xp, className }: XPProgressBarProps) {
  // Level formula: 1000 XP per level
  const currentLevelMinXp = (level - 1) * 1000;
  const nextLevelXp = level * 1000;
  const xpInCurrentLevel = Math.max(0, xp - currentLevelMinXp);
  const progressPercent = Math.min(100, Math.round((xpInCurrentLevel / 1000) * 100));

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xs">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <div>
            <span className="text-xs font-bold text-white">Level {level}</span>
            <span className="text-[10px] text-zinc-400 ml-1.5">Player Rank</span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-indigo-300">{xpInCurrentLevel} / 1000 XP</span>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="w-full h-2.5 bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden p-0.5">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 ease-out shadow-sm shadow-indigo-500/50"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
