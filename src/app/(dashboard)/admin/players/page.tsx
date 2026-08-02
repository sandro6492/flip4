"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shield, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useAdminPlayers } from "@/hooks/use-game-engine";

interface AdminPlayerItem {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string | Date;
  level: number;
  xp: number;
  virtualCoins: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
}

export default function AdminPlayersPage() {
  const [search, setSearch] = useState("");
  const { data: players, isLoading } = useAdminPlayers(search);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Player Management</h1>
            <Badge variant="brand">ADMIN</Badge>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            Search registered users, view statistics, levels, and virtual balances.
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
          <Button variant="secondary" size="sm">
            Game History Log
          </Button>
        </Link>
        <Link href="/admin/players">
          <Button variant="primary" size="sm">
            Player Search
          </Button>
        </Link>
      </div>

      {/* Search Input */}
      <Card variant="glass" className="p-6 space-y-4">
        <div className="max-w-md">
          <Input
            placeholder="Search by player name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>

        {isLoading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-zinc-900/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : players?.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-12">No players matching query.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-semibold">
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">XP</th>
                  <th className="py-3 px-4">Coins Balance</th>
                  <th className="py-3 px-4">Games</th>
                  <th className="py-3 px-4">Wins / Losses</th>
                  <th className="py-3 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {players?.map((p: AdminPlayerItem) => (
                  <tr key={p.id} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-300 flex items-center justify-center font-bold text-xs uppercase">
                        {p.name ? p.name[0] : "P"}
                      </div>
                      <div>
                        {p.name}
                        <span className="text-[10px] text-zinc-500 block">{p.email}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={p.role === "ADMIN" ? "brand" : "neutral"}>{p.role}</Badge>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-zinc-200">Lvl {p.level}</td>
                    <td className="py-3.5 px-4 font-bold text-indigo-400">{p.xp} XP</td>
                    <td className="py-3.5 px-4 font-bold text-amber-400">{p.virtualCoins}</td>
                    <td className="py-3.5 px-4 text-zinc-300">{p.gamesPlayed}</td>
                    <td className="py-3.5 px-4 text-emerald-400 font-semibold">
                      {p.wins} W / {p.losses} L
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {new Date(p.createdAt).toLocaleDateString()}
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
