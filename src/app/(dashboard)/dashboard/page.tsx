import React from "react";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Trophy, Swords, ShieldAlert, CheckCircle2, User, Zap, Activity } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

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

  const totalGames = user.wins + user.losses + user.draws;
  const winRate = totalGames > 0 ? Math.round((user.wins / totalGames) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {user.name || "Player"}!
            </h1>
            <Badge variant={user.role === "ADMIN" ? "brand" : "neutral"}>
              {user.role}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            Player Dashboard & Competitive Rating Hub
          </p>
        </div>

        <div className="flex items-center gap-3 z-10">
          <Link href="/profile">
            <Button variant="secondary" size="sm">
              <User className="w-4 h-4" />
              Edit Profile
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
                  Your email address ({user.email}) is not yet verified. Please check your inbox or request a new verification link.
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

      {/* Player Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">ELO Rating</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{user.eloRating}</div>
          <p className="text-[11px] text-indigo-400 font-medium">Global Ranking Rating</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Matches Won</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{user.wins}</div>
          <p className="text-[11px] text-emerald-400 font-medium">{winRate}% Win Rate</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Matches Lost</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <Swords className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{user.losses}</div>
          <p className="text-[11px] text-zinc-400 font-medium">{user.draws} Draws</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Status</span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-base font-bold text-white uppercase tracking-wider">{user.status}</span>
          </div>
          <p className="text-[11px] text-zinc-400 font-medium">Ready for matchmaking</p>
        </Card>
      </div>

      {/* Phase 1 Overview Section */}
      <Card variant="glass" className="p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white">System Foundation Status</h2>
            <p className="text-xs text-zinc-400">Phase 1 Infrastructure & Core Modules</p>
          </div>
          <Badge variant="success">Phase 1 Complete</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2">
            <div className="font-semibold text-indigo-400 flex items-center gap-2">
              <Zap className="w-4 h-4" /> PostgreSQL & Prisma Schema
            </div>
            <p className="text-zinc-400 leading-relaxed">
              PostgreSQL database server initialized and synchronized with User, Account, Session, EmailVerificationToken, and PasswordResetToken models.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2">
            <div className="font-semibold text-indigo-400 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Session & Authentication
            </div>
            <p className="text-zinc-400 leading-relaxed">
              NextAuth Credentials provider enabled with password hashing (bcryptjs), secure email verification flow, and token-based password reset.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
