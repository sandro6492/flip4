"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { GameSession, GameOutcome } from "@/types";

export function useGameStart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { gameCode: string; wagerAmount: number }) => {
      const res = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to start game session");
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["playerStats"] });
      queryClient.invalidateQueries({ queryKey: ["activityHistory"] });
    },
  });
}

export function useGameEnd() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      sessionId: string;
      outcome: GameOutcome;
      winAmount: number;
      score?: number;
      details?: string;
    }) => {
      const res = await fetch("/api/game/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to end game session");
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["playerStats"] });
      queryClient.invalidateQueries({ queryKey: ["activityHistory"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      queryClient.invalidateQueries({ queryKey: ["achievements"] });
      queryClient.invalidateQueries({ queryKey: ["gameAnalytics"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}

export function useGameAnalytics() {
  return useQuery({
    queryKey: ["gameAnalytics"],
    queryFn: async () => {
      const res = await fetch("/api/game/analytics");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch analytics");
      return json.data;
    },
  });
}

export function useAdminSessions() {
  return useQuery<GameSession[]>({
    queryKey: ["adminSessions"],
    queryFn: async () => {
      const res = await fetch("/api/admin/sessions");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch active sessions");
      return json.data;
    },
    refetchInterval: 10000,
  });
}

export function useAdminHistory(page = 1) {
  return useQuery({
    queryKey: ["adminHistory", page],
    queryFn: async () => {
      const res = await fetch(`/api/admin/history?page=${page}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch game history");
      return json;
    },
  });
}

export function useAdminPlayers(query = "") {
  return useQuery({
    queryKey: ["adminPlayers", query],
    queryFn: async () => {
      const res = await fetch(`/api/admin/players?query=${encodeURIComponent(query)}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch player list");
      return json.data;
    },
  });
}
