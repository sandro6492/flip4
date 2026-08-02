import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  PlayerStatistics,
  DailyReward,
  UserChallenge,
  Achievement,
  Notification,
  ActivityHistory,
  PlayerSettings,
  LeaderboardEntry,
} from "@/types";

export function usePlayerStats() {
  return useQuery<PlayerStatistics>({
    queryKey: ["playerStats"],
    queryFn: async () => {
      const res = await fetch("/api/player/stats");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch stats");
      return json.data;
    },
  });
}

export function useDailyReward() {
  const queryClient = useQueryClient();

  const query = useQuery<DailyReward>({
    queryKey: ["dailyReward"],
    queryFn: async () => {
      const res = await fetch("/api/player/daily-reward");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch daily reward");
      return json.data;
    },
  });

  const claimMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/player/daily-reward", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to claim reward");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dailyReward"] });
      queryClient.invalidateQueries({ queryKey: ["playerStats"] });
      queryClient.invalidateQueries({ queryKey: ["activityHistory"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return { ...query, claim: claimMutation.mutateAsync, isClaiming: claimMutation.isPending };
}

export function useChallenges() {
  const queryClient = useQueryClient();

  const query = useQuery<UserChallenge[]>({
    queryKey: ["challenges"],
    queryFn: async () => {
      const res = await fetch("/api/player/challenges");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch challenges");
      return json.data;
    },
  });

  const claimMutation = useMutation({
    mutationFn: async (userChallengeId: string) => {
      const res = await fetch("/api/player/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userChallengeId }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to claim challenge");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      queryClient.invalidateQueries({ queryKey: ["playerStats"] });
      queryClient.invalidateQueries({ queryKey: ["activityHistory"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return { ...query, claimReward: claimMutation.mutateAsync, isClaiming: claimMutation.isPending };
}

export function useAchievements() {
  return useQuery<(Achievement & { unlocked: boolean; unlockedAt: string | null })[]>({
    queryKey: ["achievements"],
    queryFn: async () => {
      const res = await fetch("/api/player/achievements");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch achievements");
      return json.data;
    },
  });
}

export function useNotifications() {
  const queryClient = useQueryClient();

  const query = useQuery<Notification[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await fetch("/api/player/notifications");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch notifications");
      return json.data;
    },
    refetchInterval: 15000, // Poll every 15s
  });

  const markReadMutation = useMutation({
    mutationFn: async (params: { notificationId?: string; markAll?: boolean }) => {
      const res = await fetch("/api/player/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to mark read");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return { ...query, markRead: markReadMutation.mutateAsync };
}

export function useActivityHistory() {
  return useQuery<ActivityHistory[]>({
    queryKey: ["activityHistory"],
    queryFn: async () => {
      const res = await fetch("/api/player/activity");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch activity");
      return json.data;
    },
  });
}

export function usePlayerSettings() {
  const queryClient = useQueryClient();

  const query = useQuery<PlayerSettings>({
    queryKey: ["playerSettings"],
    queryFn: async () => {
      const res = await fetch("/api/player/settings");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch settings");
      return json.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<PlayerSettings>) => {
      const res = await fetch("/api/player/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to update settings");
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["playerSettings"] });
    },
  });

  return { ...query, updateSettings: updateMutation.mutateAsync, isUpdating: updateMutation.isPending };
}

export function useLeaderboard(metric = "xp", timeframe = "all") {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard", metric, timeframe],
    queryFn: async () => {
      const res = await fetch(`/api/leaderboards?metric=${metric}&timeframe=${timeframe}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to fetch leaderboard");
      return json.data;
    },
  });
}
