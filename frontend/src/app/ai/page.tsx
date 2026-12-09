"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";
import AiHeader from "@/app/component/ai/AiHeader";
import AiMessageList from "@/app/component/ai/AiMessageList";
import AiInputBar from "@/app/component/ai/AiInputBar";
import type { AiChatMessage } from "@/app/types/ai";

const WELCOME_MSG: AiChatMessage = {
  id: "welcome",
  role: "ai",
  text: "Hi! I'm LeChat AI. Ask me anything—ideas, code, captions, or quick answers.",
};

export default function AiPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<AiChatMessage[]>([WELCOME_MSG]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (prompt: string) => {
    const userMsg: AiChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      text: prompt,
    };

    const history = messages
      .filter((m) => m.id !== "welcome" && !m.id.startsWith("err_"))
      .map((m) => ({
        role: m.role === "user" ? "user" : "model",
        text: m.text,
      }));

    setMessages((prev) =>
      prev.filter((m) => m.id !== "welcome").concat(userMsg)
    );
    setLoading(true);

    try {
      const { data } = await api.post("/ai", { prompt, history });

      setMessages((prev) => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          role: "ai",
          text: data.reply || "No response generated.",
        },
      ]);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        document.cookie = "token=; path=/; max-age=0";
        router.replace("/login");
        return;
      }

      const errorText = axios.isAxiosError(err)
        ? err.response?.data?.message || "Sorry, I couldn't process that right now."
        : "Unable to connect to the server.";

      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "ai",
          text: errorText,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: "welcome",
        role: "ai",
        text: "Chat cleared. How can I help you?",
      },
    ]);
  };

  return (
    <div className="h-dvh w-full bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white px-3 sm:px-6 pt-18 sm:pt-20 pb-20 md:pb-6 md:pl-24 lg:pl-64 flex flex-col overflow-hidden">
      <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col rounded-3xl border border-slate-800/80 bg-slate-900/75 backdrop-blur-xl shadow-2xl overflow-hidden min-h-0">
        <AiHeader clearing={false} onClear={handleClear} />

        <AiMessageList
          messages={messages}
          loading={loading}
          fetchingHistory={false}
        />

        <AiInputBar loading={loading} onSend={handleSend} />
      </div>
    </div>
  );
}
