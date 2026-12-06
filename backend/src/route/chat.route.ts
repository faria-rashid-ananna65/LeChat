import { Router } from "express";
import {
  accessConversation,
  createGroupChat,
  getMyConversations,
  getMessages,
  sendMessage,
  getCallHistory,
} from "../controller/chat.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

// Direct & Group Conversations
router.get("/conversations", authMiddleware, getMyConversations);
router.post("/conversations", authMiddleware, accessConversation);
router.post("/conversations/group", authMiddleware, createGroupChat);

// Messages
router.get("/conversations/:conversationId/messages", authMiddleware, getMessages);
router.post("/conversations/:conversationId/messages", authMiddleware, sendMessage);

// Call History
router.get("/calls", authMiddleware, getCallHistory);

export default router;
