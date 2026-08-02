"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shield, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useAdminHistory } from "@/hooks/use-game-engine";

interface AdminHistoryItem {
  id: string;
  sessionId: string;
  gameTitle: string;
  userName: string;
  userEmail: string;
  betAmount: number;
  winAmount: number;
  outcome: string;
  xpEarned: number;
  duration: number;
  createdAt: string | Date;
}

export default function AdminHistoryPage() {
  const [page, setPage] = useState(1);
  const { data: historyRes, isLoading } = useAdminHistory(page);

  const history: AdminHistoryItem[] = historyRes?.data || [];
  const pagination = historyRes?.pagination || { page: 1, totalPages: 1, total: 0 };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Global Game History</h1>
            <Badge variant="brand">ADMIN</Badge>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            Complete audit log of every completed match session across all players.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Menu */}
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
        <Link href="/admin">
          <Button variant="secondary" size="sm">
            Active Sessions
          </Button>
        </Link>
        <Link href="/admin/history">
          <Button variant="primary" size="sm">
            Game History Log
          </Button>
        </Link>
        <Link href="/admin/players">
          <Button variant="secondary" size="sm">
            Player Search
          </Button>
        </Link>
      </div>

      {/* Table */}
      <Card variant="glass" className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Completed Sessions ({pagination.total})</h3>
        </div>

        {isLoading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-zinc-900/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : history.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-12">No game history recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-semibold">
                  <th className="py-3 px-4">Session ID</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4">Game</th>
                  <th className="py-3 px-4">Wager</th>
                  <th className="py-3 px-4">Payout</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4">XP Earned</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {history.map((h: AdminHistoryItem) => (
                  <tr key={h.id} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-zinc-400">{h.sessionId}</td>
                    <td className="py-3.5 px-4 font-bold text-white">
                      {h.userName} <span className="text-[10px] text-zinc-500 block">{h.userEmail}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-indigo-400">{h.gameTitle}</td>
                    <td className="py-3.5 px-4 font-bold text-amber-400">{h.betAmount}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400">{h.winAmount}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant={h.outcome === "WIN" ? "success" : h.outcome === "LOSS" ? "error" : "neutral"}>
                        {h.outcome}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-indigo-300">+{h.xpEarned} XP</td>
                    <td className="py-3.5 px-4 text-zinc-400">{h.duration}s</td>
                    <td className="py-3.5 px-4 text-zinc-400">{new Date(h.createdAt).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-zinc-800 text-xs">
          <span className="text-zinc-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
