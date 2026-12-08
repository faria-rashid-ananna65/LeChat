import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import redis from "../config/redis.js";
import prisma from "../config/prisma.js";

const ONLINE_USERS_KEY = "online_users";

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  // JWT Token Verify
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(" ")[1];

      if (!token) {
        return next(new Error("Unauthorized: No token"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
        userId?: string;
        id?: string;
      };

      const userId = decoded.userId || decoded.id;
      if (!userId) {
        return next(new Error("Unauthorized: Invalid token"));
      }

      socket.data.userId = userId;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", async (socket: Socket) => {
    const userId: string = socket.data.userId;

    // 1. REDIS: Set user Online
    await redis.sadd(ONLINE_USERS_KEY, userId);
    const onlineUsers = await redis.smembers(ONLINE_USERS_KEY);
    io.emit("online_users", onlineUsers);

    // 2. Join Direct or Group Chat Room
    socket.on("join_conversation", (conversationId: string) => {
      socket.join(conversationId);
    });

    socket.on("leave_conversation", (conversationId: string) => {
      socket.leave(conversationId);
    });

    // 3. Send & Receive Message (Direct + Group)
    socket.on(
      "send_message",
      async ({
        conversationId,
        text,
        image,
      }: {
        conversationId: string;
        text?: string;
        image?: string;
      }) => {
        try {
          if (!conversationId || (!text && !image)) return;

          const newMessage = await prisma.message.create({
            data: {
              text: text ? String(text).trim() : null,
              image: image ? String(image).trim() : null,
              senderId: userId,
              conversationId,
            },
            include: {
              sender: {
                select: { id: true, name: true, username: true, image: true },
              },
            },
          });

          await prisma.conversation.update({
            where: { id: conversationId },
            data: { updatedAt: new Date() },
          });

          // Broadcast message to everyone in the room
          io.to(conversationId).emit("receive_message", newMessage);
        } catch (err) {
          console.error("Message send error:", err);
        }
      }
    );

    // 4. REDIS: Set user Offline on Disconnect
    socket.on("disconnect", async () => {
      await redis.srem(ONLINE_USERS_KEY, userId);
      const updatedOnline = await redis.smembers(ONLINE_USERS_KEY);
      io.emit("online_users", updatedOnline);
    });
  });

  return io;
};
