import { Server as SocketIOServer } from "socket.io";
import { Server as HTTPServer } from "http";
import { logger } from "./logger";

export interface ServerToClientEvents {
  onlineCount: (count: number) => void;
  balanceUpdate: (data: { userId: string; newBalance: number }) => void;
  newNotification: (data: { userId: string; title: string; message: string; type: string }) => void;
  leaderboardRefresh: () => void;
  activityFeedUpdate: (data: { userId: string; title: string; description: string }) => void;
}

export interface ClientToServerEvents {
  joinUserRoom: (userId: string) => void;
  leaveUserRoom: (userId: string) => void;
  ping: () => void;
}

const onlineUsers = new Map<string, string>(); // socketId -> userId

export function initSocketServer(httpServer: HTTPServer) {
  const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    path: "/api/socket/io",
    addTrailingSlash: false,
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    logger.info(`Socket client connected: ${socket.id}`);

    // Emit current online count
    socket.emit("onlineCount", onlineUsers.size + 1);

    socket.on("joinUserRoom", (userId: string) => {
      if (userId) {
        socket.join(`user_${userId}`);
        onlineUsers.set(socket.id, userId);
        io.emit("onlineCount", onlineUsers.size);
        logger.info(`User ${userId} joined room user_${userId}`);
      }
    });

    socket.on("leaveUserRoom", (userId: string) => {
      if (userId) {
        socket.leave(`user_${userId}`);
        onlineUsers.delete(socket.id);
        io.emit("onlineCount", onlineUsers.size);
      }
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(socket.id);
      io.emit("onlineCount", onlineUsers.size);
      logger.info(`Socket client disconnected: ${socket.id}`);
    });
  });

  return io;
}