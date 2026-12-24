import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import redis from "../config/redis.js";
import prisma from "../config/prisma.js";

const ONLINE_USERS_KEY = "online_users";

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  // Authenticate socket via JWT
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

    // 1. REDIS: Mark user Online & join personal room
    await redis.sadd(ONLINE_USERS_KEY, userId);
    socket.join(userId);

    const onlineUsers = await redis.smembers(ONLINE_USERS_KEY);
    io.emit("online_users", onlineUsers);

    // 2. Join / Leave Direct or Group Conversation Room
    socket.on("join_conversation", (conversationId: string) => {
      socket.join(conversationId);
    });

    socket.on("leave_conversation", (conversationId: string) => {
      socket.leave(conversationId);
    });

    // 3. Send & Receive Message (Direct & Group)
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

          const [newMessage] = await prisma.$transaction([
            prisma.message.create({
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
            }),
            prisma.conversation.update({
              where: { id: conversationId },
              data: { updatedAt: new Date() },
            }),
          ]);

          io.to(conversationId).emit("receive_message", newMessage);

          // Notify all participants for sidebar preview update
          const convo = await prisma.conversation.findUnique({
            where: { id: conversationId },
            select: { participants: { select: { id: true } } },
          });

          convo?.participants.forEach((p) => {
            io.to(p.id).emit("conversation_updated", {
              conversationId,
              lastMessage: newMessage,
            });
          });
        } catch (err) {
          console.error("send_message error:", err);
        }
      }
    );

    // 4. ZEGOCLOUD CALL RINGING (1-on-1 & Group) + SAVE IN POSTGRESQL
    socket.on(
      "call_user",
      async (payload: {
        conversationId: string;
        participantIds: string[];
        roomId: string;
        type: "AUDIO" | "VIDEO";
        callerName: string;
        isGroup: boolean;
        groupName?: string;
      }) => {
        try {
          const {
            conversationId,
            participantIds,
            roomId,
            type,
            callerName,
            isGroup,
            groupName,
          } = payload;

          const targetUserIds = participantIds.filter((id) => id !== userId);
          if (targetUserIds.length === 0) return;

          // Save call record in PostgreSQL
          const callRecord = await prisma.call.create({
            data: {
              roomId,
              type,
              status: "RINGING",
              callerId: userId,
              receiverId: targetUserIds[0],
            },
          });

          socket.emit("call_created", { callId: callRecord.id });

          // Check if 1-on-1 callee is offline
          if (!isGroup) {
            const isCalleeOnline = await redis.sismember(
              ONLINE_USERS_KEY,
              targetUserIds[0]
            );
            if (!isCalleeOnline) {
              await prisma.call.update({
                where: { id: callRecord.id },
                data: { status: "MISSED", endedAt: new Date() },
              });
              socket.emit("call_unavailable", {
                message: "User is currently offline",
              });
              return;
            }
          }

          // Ring all target participants
          targetUserIds.forEach((targetId) => {
            io.to(targetId).emit("incoming_call", {
              callId: callRecord.id,
              conversationId,
              roomId,
              type,
              callerId: userId,
              callerName: isGroup ? `${callerName} (${groupName})` : callerName,
              isGroup,
            });
          });
        } catch (err) {
          console.error("call_user error:", err);
        }
      }
    );

    // Receiver accepts call -> notify caller to join ZegoCloud room
    socket.on(
      "accept_call",
      async ({
        callId,
        callerId,
      }: {
        callId: string;
        callerId?: string;
      }) => {
        try {
          await prisma.call.update({
            where: { id: callId },
            data: { status: "ONGOING", startedAt: new Date() },
          });

          if (callerId) {
            io.to(callerId).emit("call_accepted", { callId });
          }
        } catch (err) {
          console.error("accept_call error:", err);
        }
      }
    );

    // Receiver declines call
    socket.on(
      "reject_call",
      async ({
        callId,
        callerId,
        isGroup,
      }: {
        callId: string;
        callerId: string;
        isGroup?: boolean;
      }) => {
        try {
          if (!isGroup) {
            await prisma.call.update({
              where: { id: callId },
              data: { status: "REJECTED", endedAt: new Date() },
            });
            io.to(callerId).emit("call_rejected");
          }
        } catch (err) {
          console.error("reject_call error:", err);
        }
      }
    );

    // End or cancel call & save duration in seconds
    socket.on(
      "end_call",
      async ({
        callId,
        conversationId,
        isGroup,
      }: {
        callId?: string;
        conversationId: string;
        isGroup?: boolean;
      }) => {
        try {
          if (callId) {
            const call = await prisma.call.findUnique({ where: { id: callId } });
            if (call && !call.endedAt) {
              const endedAt = new Date();
              const duration =
                call.status === "ONGOING"
                  ? Math.max(
                      1,
                      Math.round(
                        (endedAt.getTime() - call.startedAt.getTime()) / 1000
                      )
                    )
                  : 0;

              await prisma.call.update({
                where: { id: callId },
                data: {
                  status: call.status === "ONGOING" ? "COMPLETED" : "MISSED",
                  endedAt,
                  duration,
                },
              });
            }
          }

          if (!isGroup) {
            const convo = await prisma.conversation.findUnique({
              where: { id: conversationId },
              select: { participants: { select: { id: true } } },
            });
            convo?.participants
              .filter((p) => p.id !== userId)
              .forEach((p) => {
                io.to(p.id).emit("call_ended");
              });
          }
        } catch (err) {
          console.error("end_call error:", err);
        }
      }
    );

    // 5. REDIS: Mark user Offline on disconnect
    socket.on("disconnect", async () => {
      await redis.srem(ONLINE_USERS_KEY, userId);
      const updatedOnline = await redis.smembers(ONLINE_USERS_KEY);
      io.emit("online_users", updatedOnline);
    });
  });

  return io;
};
