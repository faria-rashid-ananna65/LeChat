import { type Request, type Response } from "express";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3-flash-preview",
  "gemini-2.5-flash-lite",
];

export const askAi = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const { prompt,  history = [] } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ message: "Prompt is required" });
    }

    const cleanPrompt = String(prompt).trim();

    const conversationContents = [
      ...(Array.isArray(history)
        ? history.slice(-15).map((msg: { role: string; text: string }) => ({
            role: msg.role === "model" ? "model" : "user",
            parts: [{ text: String(msg.text) }],
          }))
        : []),
      {
        role: "user",
        parts: [{ text: cleanPrompt }],
      },
    ];

    for (const model of MODELS) {
      try {
        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            "You are LeChat AI, a helpful and friendly assistant inside the LeChat app. Keep answers concise and clear.",
          input: cleanPrompt,
        });

        return res.json({
          reply: interaction.output_text || "No response generated.",
        });
      } catch (err: any) {
        if (err?.status === 503 || err?.status === 404) {
          continue;
        }
        throw err;
      }
    }

    return res.status(503).json({
      message: "AI servers are busy right now. Please try again in a moment.",
    });
  } catch (err: any) {
    console.error("AI error:", err);
    return res.status(500).json({
      message: err?.message || "Failed to generate AI response",
    });
  }
};
