import { Router } from "express";
import {
  getAiMessages,
  askAi,
  clearAiMessages,
} from "../controller/ai.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", authMiddleware, getAiMessages);
router.post("/", authMiddleware, askAi);
router.delete("/", authMiddleware, clearAiMessages);

export default router;
