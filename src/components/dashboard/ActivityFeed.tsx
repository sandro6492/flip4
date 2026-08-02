"use client";

import React from "react";
import { Activity, Coins, Sparkles, Trophy, Gift, Target } from "lucide-react";
import { Card } from "../ui/Card";
import { useActivityHistory } from "@/hooks/use-player-system";

export function ActivityFeed() {
  const { data: activity, isLoading } = useActivityHistory();

  if (isLoading || !activity) {
    return (
      <Card variant="glass" className="p-5 h-48 flex items-center justify-center">
        <div className="w-full h-32 bg-zinc-900/60 rounded-xl animate-pulse" />
      </Card>
    );
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "ACHIEVEMENT":
        return <Trophy className="w-3.5 h-3.5 text-amber-400" />;
      case "DAILY_REWARD":
        return <Gift className="w-3.5 h-3.5 text-emerald-400" />;
      case "CHALLENGE":
        return <Target className="w-3.5 h-3.5 text-indigo-400" />;
      default:
        return <Activity className="w-3.5 h-3.5 text-purple-400" />;
    }
  };

  return (
    <Card variant="glass" className="p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
          <Activity className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">Recent Activity</h3>
          <p className="text-[10px] text-zinc-400">Lifetime progression log</p>
        </div>
      </div>

      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
        {activity.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-6">No recent activity recorded.</p>
        ) : (
          activity.map((act) => (
            <div
              key={act.id}
              className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-zinc-800/80 shrink-0">
                  {getActivityIcon(act.type)}
                </div>
                <div>
                  <p className="font-semibold text-zinc-200">{act.title}</p>
                  <p className="text-[10px] text-zinc-400">{act.description}</p>
                </div>
              </div>

              <div className="text-right shrink-0">
                {act.coinsChanged > 0 && (
                  <div className="text-[10px] font-bold text-amber-400 flex items-center gap-1 justify-end">
                    <Coins className="w-3 h-3" /> +{act.coinsChanged}
                  </div>
                )}
                {act.xpGained > 0 && (
                  <div className="text-[10px] font-bold text-indigo-400 flex items-center gap-1 justify-end">
                    <Sparkles className="w-3 h-3" /> +{act.xpGained} XP
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
