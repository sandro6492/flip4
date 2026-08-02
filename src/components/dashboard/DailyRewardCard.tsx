"use client";

import React, { useState } from "react";
import { Gift, Coins, Sparkles, CheckCircle2 } from "lucide-react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { useDailyReward } from "@/hooks/use-player-system";
import { Toast } from "../ui/Toast";

export function DailyRewardCard() {
  const { data: reward, isLoading, claim, isClaiming } = useDailyReward();
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleClaim = async () => {
    try {
      const res = await claim();
      setFeedback(res.message);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to claim reward";
      setFeedback(msg);
    }
  };

  if (isLoading || !reward) {
    return (
      <Card variant="glass" className="p-5 h-36 flex items-center justify-center">
        <div className="w-full h-20 bg-zinc-900/60 rounded-xl animate-pulse" />
      </Card>
    );
  }

  return (
    <Card variant="glow" className="p-5 space-y-3 relative overflow-hidden">
      {feedback && (
        <div className="mb-2">
          <Toast type="info" message={feedback} onClose={() => setFeedback(null)} />
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Daily Login Reward</h3>
            <p className="text-[11px] text-zinc-400">Streak: {reward.streakDays} Days</p>
          </div>
        </div>

        {reward.canClaim ? (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
            Ready to Claim!
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
            Claimed Today
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1 font-semibold text-amber-400">
            <Coins className="w-3.5 h-3.5" />
            <span>+{100 + (reward.streakDays + 1) * 50} Coins</span>
          </div>
          <div className="flex items-center gap-1 font-semibold text-indigo-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>+{50 + (reward.streakDays + 1) * 25} XP</span>
          </div>
        </div>

        <Button
          variant={reward.canClaim ? "primary" : "secondary"}
          size="sm"
          onClick={handleClaim}
          disabled={!reward.canClaim || isClaiming}
          isLoading={isClaiming}
        >
          {reward.canClaim ? (
            <>
              <Gift className="w-3.5 h-3.5" /> Claim Reward
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Claimed
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}
