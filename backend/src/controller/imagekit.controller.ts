import { type Request, type Response } from "express";
import crypto from "crypto";

export const getImageKitAuth = (_req: Request, res: Response) => {
  try {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!privateKey) {
      return res
        .status(500)
        .json({ message: "IMAGEKIT_PRIVATE_KEY is missing in backend .env" });
    }

    const token = crypto.randomUUID();
    const expire = Math.floor(Date.now() / 1000) + 2400; // 40 minutes
    const signature = crypto
      .createHmac("sha1", privateKey)
      .update(token + expire)
      .digest("hex");

    return res.status(200).json({ token, expire, signature });
  } catch (err) {
    console.error("ImageKit auth error:", err);
    return res
      .status(500)
      .json({ message: "Failed to generate ImageKit credentials" });
  }
};
