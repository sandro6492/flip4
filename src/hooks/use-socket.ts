"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useSession } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";

let socketInstance: Socket | null = null;

export function useSocket() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const [isConnected, setIsConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number>(1);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io({
        path: "/api/socket/io",
        addTrailingSlash: false,
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
      });
    }

    const socket = socketInstance;

    function onConnect() {
      setIsConnected(true);
      if (session?.user?.id) {
        socket.emit("joinUserRoom", session.user.id);
      }
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    function onOnlineCount(count: number) {
      setOnlineCount(count);
    }

    function onBalanceUpdate() {
      queryClient.invalidateQueries({ queryKey: ["playerStats"] });
    }

    function onNotification() {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }

    function onLeaderboardRefresh() {
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    }

    function onActivityFeedUpdate() {
      queryClient.invalidateQueries({ queryKey: ["activityHistory"] });
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("onlineCount", onOnlineCount);
    socket.on("balanceUpdate", onBalanceUpdate);
    socket.on("newNotification", onNotification);
    socket.on("leaderboardRefresh", onLeaderboardRefresh);
    socket.on("activityFeedUpdate", onActivityFeedUpdate);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("onlineCount", onOnlineCount);
      socket.off("balanceUpdate", onBalanceUpdate);
      socket.off("newNotification", onNotification);
      socket.off("leaderboardRefresh", onLeaderboardRefresh);
      socket.off("activityFeedUpdate", onActivityFeedUpdate);
    };
  }, [session?.user?.id, queryClient]);

  return {
    socket: socketInstance,
    isConnected,
    onlineCount,
  };
}
