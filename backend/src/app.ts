import express from "express";
import cors from "cors";
import authRoutes from "./route/auth.route.js";
import connectRoutes from "./route/connect.route.js";
import postRoutes from "./route/post.routes.js";
import chatRoutes from "./route/chat.route.js";
import reelRoutes from "./route/reel.route.js";
import aiRoutes from "./route/ai.route.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", connectRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/reels", reelRoutes);
app.use("/api/ai", aiRoutes);

app.get("/", (req, res) => {
  res.send("Server is running");
});

export default app;
