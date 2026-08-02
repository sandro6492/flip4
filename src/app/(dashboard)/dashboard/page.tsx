import React from "react";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Trophy, Swords, ShieldAlert, Coins, User, Activity, Flame } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { XPProgressBar } from "@/components/dashboard/XPProgressBar";
import { DailyRewardCard } from "@/components/dashboard/DailyRewardCard";
import { ChallengesCard } from "@/components/dashboard/ChallengesCard";
import { NotificationsPanel } from "@/components/dashboard/NotificationsPanel";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { LeaderboardPreview } from "@/components/dashboard/LeaderboardPreview";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    redirect("/login");
  }

  const stats = await db.playerStatistics.getOrCreate(user.id);
  const totalGames = stats.gamesPlayed;
  const winRate = totalGames > 0 ? Math.round((stats.wins / totalGames) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Card & XP Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-3 z-10 max-w-lg">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {user.name || "Player"}!
            </h1>
            <Badge variant={user.role === "ADMIN" ? "brand" : "neutral"}>
              {user.role}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            Player Dashboard · Level {stats.level} Competitor
          </p>

          <XPProgressBar level={stats.level} xp={stats.xp} className="pt-2" />
        </div>

        {/* Balance Card & Quick Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 z-10 bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
          <div className="text-center sm:text-left pr-4 border-r border-zinc-800">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Virtual Balance</span>
            <div className="flex items-center gap-1.5 text-2xl font-black text-amber-400">
              <Coins className="w-5 h-5 fill-current" />
              <span>{stats.virtualCoins.toLocaleString()}</span>
            </div>
            <span className="text-[10px] text-zinc-500">Coins</span>
          </div>

          <Link href="/profile">
            <Button variant="secondary" size="sm">
              <User className="w-4 h-4" /> Edit Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* Verification Warning Banner if Email Not Verified */}
      {!user.emailVerified && (
        <Card variant="glass" className="border-amber-500/30 bg-amber-950/20">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-amber-200">Email Verification Required</h3>
                <p className="text-xs text-amber-300/80 mt-0.5">
                  Your email address ({user.email}) is not yet verified. Please verify to access full tournament features.
                </p>
              </div>
            </div>
            <Link href="/verify-email">
              <Button variant="outline" size="sm" className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10 shrink-0">
                Verify Email
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">ELO Rating</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{user.eloRating}</div>
          <p className="text-[11px] text-indigo-400 font-medium">Ranked Skill Rating</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Win Rate</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Swords className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{winRate}%</div>
          <p className="text-[11px] text-emerald-400 font-medium">{stats.wins} W / {stats.losses} L</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Lifetime Wager</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{stats.lifetimeWager.toLocaleString()}</div>
          <p className="text-[11px] text-zinc-400 font-medium">Total Coins Wagered</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Biggest Win</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{stats.biggestWin.toLocaleString()}</div>
          <p className="text-[11px] text-zinc-400 font-medium">Single Match Max Payout</p>
        </Card>
      </div>

      {/* Main Grid: Daily Rewards & Challenges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DailyRewardCard />
        <ChallengesCard />
      </div>

      {/* Notifications, Leaderboards Preview & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <LeaderboardPreview />
        <NotificationsPanel />
        <ActivityFeed />
      </div>
    </div>
  );
}
