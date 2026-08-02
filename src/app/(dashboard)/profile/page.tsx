"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  User,
  Mail,
  Trophy,
  Save,
  CheckCircle2,
  Calendar,
  Coins,
  Flame,
  Swords,
  Star,
  Gamepad2,
  Activity,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Toast } from "@/components/ui/Toast";
import { XPProgressBar } from "@/components/dashboard/XPProgressBar";
import { AchievementsGrid } from "@/components/dashboard/AchievementsGrid";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { usePlayerStats } from "@/hooks/use-player-system";

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const { data: stats } = usePlayerStats();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/user/profile");
        const data = await res.json();
        if (res.ok && data.success) {
          setName(data.data.name || "");
          setBio(data.data.bio || "");
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setIsFetching(false);
      }
    }

    loadProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setFeedback({ type: "error", message: data.error || "Failed to update profile." });
      } else {
        setFeedback({ type: "success", message: "Profile updated successfully!" });
        await update({ name });
      }
    } catch (err) {
      setFeedback({ type: "error", message: "An unexpected network error occurred." });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="max-w-4xl mx-auto space-y-4 py-8">
        <div className="w-full h-64 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  const joinDate = session?.user
    ? new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "Recently";

  const gamesPlayed = stats?.gamesPlayed || 0;
  const wins = stats?.wins || 0;
  const winRate = gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Profile Hero Card */}
      <Card variant="glass" className="p-6 sm:p-8 space-y-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-3xl bg-indigo-600/30 border-2 border-indigo-500/50 text-indigo-300 flex items-center justify-center text-3xl font-black uppercase shadow-xl shadow-indigo-600/20">
              {name ? name[0] : session?.user?.email ? session.user.email[0] : "P"}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black text-white tracking-tight">{name || "Player"}</h1>
                <Badge variant="brand">{session?.user?.role || "USER"}</Badge>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ONLINE
                </span>
              </div>
              <p className="text-xs text-zinc-400 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-zinc-500" /> {session?.user?.email}
                <span className="text-zinc-600">•</span>
                <Calendar className="w-3.5 h-3.5 text-zinc-500" /> Joined {joinDate}
              </p>
              <p className="text-xs text-zinc-300 italic pt-1">&quot;{bio || "Ready to play!"}&quot;</p>
            </div>
          </div>

          <div className="w-full md:w-64 bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-amber-400">
              <span className="flex items-center gap-1">
                <Coins className="w-4 h-4 fill-current" /> Balance
              </span>
              <span>{(stats?.virtualCoins || 1000).toLocaleString()} Coins</span>
            </div>
            {stats && <XPProgressBar level={stats.level} xp={stats.xp} />}
          </div>
        </div>

        {/* Detailed Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-4 border-t border-zinc-800/80 text-center">
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Level</span>
            <span className="text-base font-black text-indigo-400">{stats?.level || 1}</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Games</span>
            <span className="text-base font-black text-white">{gamesPlayed}</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Wins</span>
            <span className="text-base font-black text-emerald-400">{wins}</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Win Rate</span>
            <span className="text-base font-black text-amber-400">{winRate}%</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Lifetime Wager</span>
            <span className="text-base font-black text-purple-400">{(stats?.lifetimeWager || 0).toLocaleString()}</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Favorite Game</span>
            <span className="text-xs font-bold text-zinc-200 truncate block mt-0.5">{stats?.favoriteGame || "Flip4 Classic"}</span>
          </div>
        </div>
      </Card>

      {/* Edit Profile & Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="glass" className="p-6 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-zinc-800 pb-3">
            Edit Account Details
          </h3>

          {feedback && (
            <Toast
              type={feedback.type}
              message={feedback.message}
              onClose={() => setFeedback(null)}
            />
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Display Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User className="w-4 h-4" />}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your competitive gaming motto..."
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500/80 rounded-xl p-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                maxLength={200}
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
              <Save className="w-4 h-4" /> Save Profile
            </Button>
          </form>
        </Card>

        <ActivityFeed />
      </div>

      {/* Achievements Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">Player Achievements</h2>
        </div>
        <AchievementsGrid />
      </div>
    </div>
  );
}
