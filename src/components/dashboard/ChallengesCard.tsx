"use client";

import React, { useState } from "react";
import { Target, Coins, Sparkles, CheckCircle2 } from "lucide-react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { useChallenges } from "@/hooks/use-player-system";
import { Toast } from "../ui/Toast";

export function ChallengesCard() {
  const { data: userChallenges, isLoading, claimReward, isClaiming } = useChallenges();
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleClaim = async (userChallengeId: string) => {
    try {
      const res = await claimReward(userChallengeId);
      setFeedback(res.message);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to claim reward";
      setFeedback(msg);
    }
  };

  if (isLoading || !userChallenges) {
    return (
      <Card variant="glass" className="p-5 h-48 flex items-center justify-center">
        <div className="w-full h-32 bg-zinc-900/60 rounded-xl animate-pulse" />
      </Card>
    );
  }

  return (
    <Card variant="glass" className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Active Challenges</h3>
            <p className="text-[10px] text-zinc-400">Complete tasks to earn extra Virtual Coins & XP</p>
          </div>
        </div>
      </div>

      {feedback && (
        <Toast type="info" message={feedback} onClose={() => setFeedback(null)} />
      )}

      <div className="space-y-3">
        {userChallenges.map((uc) => {
          if (!uc.challenge) return null;
          const target = uc.challenge.targetCount;
          const current = Math.min(target, uc.currentProgress);
          const percent = Math.min(100, Math.round((current / target) * 100));
          const isCompleted = uc.completed;
          const isClaimed = Boolean(uc.claimedAt);

          return (
            <div
              key={uc.id}
              className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-100">{uc.challenge.title}</h4>
                  <p className="text-[11px] text-zinc-400">{uc.challenge.description}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-amber-400">
                    <span>+{uc.challenge.rewardCoins} Coins</span>
                    <span className="text-indigo-400">+{uc.challenge.rewardXp} XP</span>
                  </div>
                </div>
              </div>

              {/* Progress Bar & Action */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[10px] text-zinc-400 font-medium">
                    <span>Progress</span>
                    <span>
                      {current} / {target}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? "bg-emerald-500" : "bg-indigo-500"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {isClaimed ? (
                  <span className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Claimed
                  </span>
                ) : isCompleted ? (
                  <Button
                    variant="primary"
                    size="sm"
                    className="py-1 px-3 text-xs"
                    onClick={() => handleClaim(uc.id)}
                    isLoading={isClaiming}
                  >
                    Claim Reward
                  </Button>
                ) : (
                  <span className="text-[10px] font-medium text-zinc-500">In Progress</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
