export interface AiChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
}
