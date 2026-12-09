import { Router } from "express";
import { askAi } from "../controller/ai.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authMiddleware, askAi);

export default router;
