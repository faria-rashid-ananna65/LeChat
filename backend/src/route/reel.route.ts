import { Router } from "express";
import {
  createReel,
  getReels,
  deleteReel,
  toggleReelLike,
  addReelComment,
  deleteReelComment,
} from "../controller/reel.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", authMiddleware, getReels);
router.post("/", authMiddleware, createReel);
router.delete("/:reelId", authMiddleware, deleteReel);

// Like / Unlike Reel
router.post("/:reelId/like", authMiddleware, toggleReelLike);

// Comment Add / Delete on Reel
router.post("/:reelId/comments", authMiddleware, addReelComment);
router.delete("/comments/:commentId", authMiddleware, deleteReelComment);

export default router;
