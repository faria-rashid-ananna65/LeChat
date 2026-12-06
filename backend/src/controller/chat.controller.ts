import { type Request, type Response } from "express";
import prisma from "../config/prisma.js";

// 1. ACCESS OR CREATE 1-TO-1 DIRECT CONVERSATION
export const accessConversation = async (req: Request, res: Response) => {
  try {
    const myId = req.user?.userId || req.user?.id;
    const { userId } = req.body;

    if (!myId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!userId) {
      res.status(400).json({ message: "Target userId is required" });
      return;
    }

    // Check if a 1-to-1 conversation already exists between both users
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        isGroup: false,
        AND: [
          { participants: { some: { id: myId } } },
          { participants: { some: { id: String(userId) } } },
        ],
      },
      include: {
        participants: {
          select: { id: true, name: true, username: true, image: true },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (existingConversation) {
      res.json(existingConversation);
      return;
    }

    // Create new 1-to-1 conversation
    const newConversation = await prisma.conversation.create({
      data: {
        isGroup: false,
        participants: {
          connect: [{ id: myId }, { id: String(userId) }],
        },
      },
      include: {
        participants: {
          select: { id: true, name: true, username: true, image: true },
        },
        messages: true,
      },
    });

    res.status(201).json(newConversation);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to access conversation" });
  }
};

// 2. CREATE GROUP CHAT
export const createGroupChat = async (req: Request, res: Response) => {
  try {
    const myId = req.user?.userId || req.user?.id;
    const { groupName, groupImage, participantIds } = req.body;

    if (!myId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!groupName || !String(groupName).trim()) {
      res.status(400).json({ message: "Group name is required" });
      return;
    }

    if (!Array.isArray(participantIds) || participantIds.length < 2) {
      res
        .status(400)
        .json({ message: "At least 2 other members are required for a group" });
      return;
    }

    const uniqueIds = Array.from(new Set([myId, ...participantIds.map(String)]));

    const groupChat = await prisma.conversation.create({
      data: {
        isGroup: true,
        groupName: String(groupName).trim(),
        groupImage: groupImage ? String(groupImage) : null,
        adminId: myId,
        participants: {
          connect: uniqueIds.map((id) => ({ id })),
        },
      },
      include: {
        participants: {
          select: { id: true, name: true, username: true, image: true },
        },
        messages: true,
      },
    });

    res.status(201).json(groupChat);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to create group chat" });
  }
};

// 3. GET ALL CONVERSATIONS (Direct + Groups) FOR CURRENT USER
export const getMyConversations = async (req: Request, res: Response) => {
  try {
    const myId = req.user?.userId || req.user?.id;

    if (!myId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const conversations = await prisma.conversation.findMany({
      where: {
        participants: { some: { id: myId } },
      },
      orderBy: { updatedAt: "desc" },
      include: {
        participants: {
          select: { id: true, name: true, username: true, image: true },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            sender: { select: { id: true, name: true } },
          },
        },
      },
    });

    res.json(conversations);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to fetch conversations" });
  }
};

// 4. GET ALL MESSAGES IN A CONVERSATION
export const getMessages = async (req: Request, res: Response) => {
  try {
    const myId = req.user?.userId || req.user?.id;
    const conversationId = String(req.params.conversationId);

    if (!myId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      include: {
        sender: {
          select: { id: true, name: true, username: true, image: true },
        },
      },
    });

    res.json(messages);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
};

// 5. SEND MESSAGE (Fallback REST endpoint + updates conversation timestamp)
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const myId = req.user?.userId || req.user?.id;
    const conversationId = String(req.params.conversationId);
    const { text, image } = req.body;

    if (!myId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!text && !image) {
      res.status(400).json({ message: "Message text or image is required" });
      return;
    }

    const [message] = await prisma.$transaction([
      prisma.message.create({
        data: {
          text: text ? String(text).trim() : null,
          image: image ? String(image).trim() : null,
          senderId: myId,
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

    res.status(201).json(message);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to send message" });
  }
};

// 6. GET CALL HISTORY FOR CURRENT USER
export const getCallHistory = async (req: Request, res: Response) => {
  try {
    const myId = req.user?.userId || req.user?.id;

    if (!myId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const calls = await prisma.call.findMany({
      where: {
        OR: [{ callerId: myId }, { receiverId: myId }],
      },
      orderBy: { startedAt: "desc" },
      take: 30,
      include: {
        caller: { select: { id: true, name: true, username: true, image: true } },
        receiver: { select: { id: true, name: true, username: true, image: true } },
      },
    });

    res.json(calls);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to fetch call history" });
  }
};
