"use client";

import React from "react";
import Link from "next/link";
import { Shield, Activity, Users, FileText, Download, Play, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useAdminSessions } from "@/hooks/use-game-engine";
import { useSocket } from "@/hooks/use-socket";

export default function AdminDashboardPage() {
  const { data: activeSessions, isLoading } = useAdminSessions();
  const { isConnected, onlineCount } = useSocket();

  const handleExport = (format: "csv" | "json") => {
    window.open(`/api/admin/export?format=${format}`, "_blank");
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">System Control Center</h1>
            <Badge variant="brand">ADMIN</Badge>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            Real-time active sessions monitoring, player management, and data exports.
          </p>
        </div>

        {/* Quick Admin Navigation & Export */}
        <div className="flex flex-wrap items-center gap-3 z-10">
          <Button variant="secondary" size="sm" onClick={() => handleExport("csv")}>
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => handleExport("json")}>
            <FileText className="w-4 h-4" /> Export JSON
          </Button>
        </div>
      </div>

      {/* Real-Time Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Online Players</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-white">{onlineCount} Players</div>
          <p className="text-[11px] text-emerald-400 font-medium">Socket.IO Connected</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Active Sessions</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{activeSessions?.length || 0} Matches</div>
          <p className="text-[11px] text-indigo-400 font-medium">Currently In Progress</p>
        </Card>

        <Card variant="glass" className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Engine Status</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">Operational</div>
          <p className="text-[11px] text-zinc-400 font-medium">PostgreSQL Engine Ready</p>
        </Card>
      </div>

      {/* Navigation Sub-Menu */}
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
        <Link href="/admin">
          <Button variant="primary" size="sm">
            Active Sessions
          </Button>
        </Link>
        <Link href="/admin/history">
          <Button variant="secondary" size="sm">
            Game History Log
          </Button>
        </Link>
        <Link href="/admin/players">
          <Button variant="secondary" size="sm">
            Player Search
          </Button>
        </Link>
      </div>

      {/* Active Game Sessions Monitor */}
      <Card variant="glass" className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Live Active Sessions</h3>
          <span className="text-xs text-zinc-400 font-medium">Auto-polling every 10s</span>
        </div>

        {isLoading ? (
          <div className="space-y-3 py-6">
            <div className="h-12 bg-zinc-900/60 rounded-xl animate-pulse" />
            <div className="h-12 bg-zinc-900/60 rounded-xl animate-pulse" />
          </div>
        ) : activeSessions?.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <Play className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="text-xs text-zinc-400">No active game sessions in progress right now.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-semibold">
                  <th className="py-3 px-4">Session ID</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4">Game</th>
                  <th className="py-3 px-4">Wager</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Started At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {activeSessions?.map((session) => (
                  <tr key={session.id} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-zinc-400">{session.id}</td>
                    <td className="py-3.5 px-4 font-bold text-white">{session.userId}</td>
                    <td className="py-3.5 px-4 font-semibold text-indigo-400">{session.gameId}</td>
                    <td className="py-3.5 px-4 font-bold text-amber-400">{session.betAmount} Coins</td>
                    <td className="py-3.5 px-4">
                      <Badge variant="warning">{session.status}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {new Date(session.startedAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
