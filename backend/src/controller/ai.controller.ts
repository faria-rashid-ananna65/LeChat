import { type Request, type Response } from "express";
import { GoogleGenAI } from "@google/genai";
import prisma from "../config/prisma.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// 1. Get AI Chat History
export const getAiMessages = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const messages = await prisma.aiMessage.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
    });

    res.json(messages);
  } catch {
    res.status(500).json({ message: "Failed to load AI history" });
  }
};

// 2. Ask Gemini & Save Both User Prompt + AI Reply
export const askAi = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const { prompt } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ message: "Prompt is required" });
    }

    const cleanPrompt = String(prompt).trim();

    // Save user prompt
    const userMsg = await prisma.aiMessage.create({
      data: { role: "user", text: cleanPrompt, userId },
    });

    // Generate Gemini response
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: cleanPrompt,
    });

    const replyText = interaction.output_text || "No response generated.";

    // Save AI response
    const aiMsg = await prisma.aiMessage.create({
      data: { role: "ai", text: replyText, userId },
    });

    res.status(201).json({ userMsg, aiMsg });
  } catch (err) {
    console.error("AI error:", err);
    res.status(500).json({ message: "Failed to generate AI response" });
  }
};

// 3. Clear AI History
export const clearAiMessages = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    await prisma.aiMessage.deleteMany({ where: { userId } });
    res.json({ message: "AI history cleared" });
  } catch {
    res.status(500).json({ message: "Failed to clear history" });
  }
};
