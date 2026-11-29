import { type Request, type Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 1. CREATE REEL (Receives ImageKit video URL & optional caption)
export const createReel = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const { video, caption } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!video || !String(video).trim()) {
      res.status(400).json({ message: "Video URL is required" });
      return;
    }

    const reel = await prisma.reel.create({
      data: {
        video: String(video).trim(),
        caption: caption ? String(caption).trim() : null,
        userId,
      },
      include: {
        user: { select: { id: true, name: true, username: true, image: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    res.status(201).json(reel);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to create reel" });
  }
};

// 2. GET ALL REELS
export const getReels = async (req: Request, res: Response) => {
  try {
    const reels = await prisma.reel.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, username: true, image: true } },
        likes: { select: { userId: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: {
            user: { select: { id: true, name: true, username: true, image: true } },
          },
        },
        _count: { select: { likes: true, comments: true } },
      },
    });

    res.json(reels);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to fetch reels" });
  }
};

// 3. DELETE REEL
export const deleteReel = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const reelId = String(req.params.reelId);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const reel = await prisma.reel.findUnique({
      where: { id: reelId },
    });

    if (!reel) {
      res.status(404).json({ message: "Reel not found" });
      return;
    }

    if (reel.userId !== userId) {
      res.status(403).json({ message: "You are not authorized to delete this reel" });
      return;
    }

    await prisma.$transaction([
      prisma.reelLike.deleteMany({ where: { reelId } }),
      prisma.reelComment.deleteMany({ where: { reelId } }),
      prisma.reel.delete({ where: { id: reelId } }),
    ]);

    res.json({ message: "Reel deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete reel" });
  }
};


// 4. LIKE / UNLIKE REEL (Toggle)
export const toggleReelLike = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const reelId = String(req.params.reelId);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const reel = await prisma.reel.findUnique({ where: { id: reelId } });
    if (!reel) {
      res.status(404).json({ message: "Reel not found" });
      return;
    }

    const existingLike = await prisma.reelLike.findUnique({
      where: {
        userId_reelId: { userId, reelId },
      },
    });

    if (existingLike) {
      await prisma.reelLike.delete({
        where: { id: existingLike.id },
      });
      res.json({ liked: false, message: "Reel unliked" });
      return;
    }

    await prisma.reelLike.create({
      data: { userId, reelId },
    });

    res.status(201).json({ liked: true, message: "Reel liked" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to toggle reel like" });
  }
};

// 5. ADD REEL COMMENT
export const addReelComment = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const reelId = String(req.params.reelId);
    const { text } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!text || !String(text).trim()) {
      res.status(400).json({ message: "Comment text is required" });
      return;
    }

    const reel = await prisma.reel.findUnique({ where: { id: reelId } });
    if (!reel) {
      res.status(404).json({ message: "Reel not found" });
      return;
    }

    const comment = await prisma.reelComment.create({
      data: {
        text: String(text).trim(),
        userId,
        reelId,
      },
      include: {
        user: { select: { id: true, name: true, username: true, image: true } },
      },
    });

    res.status(201).json(comment);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to add comment" });
  }
};

// 6. DELETE REEL COMMENT
export const deleteReelComment = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const commentId = String(req.params.commentId);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const comment = await prisma.reelComment.findUnique({
      where: { id: commentId },
      include: { reel: { select: { userId: true } } },
    });

    if (!comment) {
      res.status(404).json({ message: "Comment not found" });
      return;
    }

    // Only the comment author or the reel owner can delete the comment
    if (comment.userId !== userId && comment.reel.userId !== userId) {
      res.status(403).json({ message: "You are not authorized to delete this comment" });
      return;
    }

    await prisma.reelComment.delete({
      where: { id: commentId },
    });

    res.json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete comment" });
  }
};
