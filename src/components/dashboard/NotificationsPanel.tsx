"use client";

import React from "react";
import { Bell, Trophy, Gift, Star, Target, Info, CheckCheck } from "lucide-react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { useNotifications } from "@/hooks/use-player-system";
import { NotificationType } from "@/types";

export function NotificationsPanel() {
  const { data: notifications, isLoading, markRead } = useNotifications();

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "ACHIEVEMENT_UNLOCKED":
        return <Trophy className="w-4 h-4 text-amber-400" />;
      case "DAILY_REWARD_AVAILABLE":
        return <Gift className="w-4 h-4 text-emerald-400" />;
      case "LEVEL_UP":
        return <Star className="w-4 h-4 text-indigo-400" />;
      case "CHALLENGE_COMPLETED":
        return <Target className="w-4 h-4 text-purple-400" />;
      default:
        return <Info className="w-4 h-4 text-sky-400" />;
    }
  };

  if (isLoading || !notifications) {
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
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center relative">
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Notifications</h3>
            <p className="text-[10px] text-zinc-400">
              {unreadCount > 0 ? `${unreadCount} unread updates` : "All caught up"}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markRead({ markAll: true })}
            className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
        {notifications.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-6">No notifications yet.</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && markRead({ notificationId: n.id })}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                n.read
                  ? "bg-zinc-900/40 border-zinc-800/60 text-zinc-400"
                  : "bg-indigo-950/20 border-indigo-500/30 text-zinc-100"
              }`}
            >
              <div className="p-1.5 rounded-lg bg-zinc-800/80 shrink-0 mt-0.5">{getIcon(n.type)}</div>
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-zinc-200">{n.title}</p>
                  <span className="text-[9px] text-zinc-500">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{n.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
