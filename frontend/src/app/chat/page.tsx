"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/app/lib/axios";
import { getSocket } from "@/app/lib/socket";
import ConversationSidebar from "@/app/component/chat/ConversationSidebar";
import ChatWindow from "@/app/component/chat/ChatWindow";
import CreateGroupModal from "@/app/component/chat/CreateGroupModal";
import ZegoCallModal from "@/app/component/chat/ZegoCallModal";
import type {
  ChatUser,
  ConversationItem,
  IncomingCallData,
  MessageItem,
} from "@/app/types/chat";

export default function ChatPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<ChatUser | null>(null);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [allUsers, setAllUsers] = useState<ChatUser[]>([]);
  const [activeConvo, setActiveConvo] = useState<ConversationItem | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);

  const [showGroupModal, setShowGroupModal] = useState(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(null);
  const [activeCall, setActiveCall] = useState<{
    callId?: string;
    roomID: string;
    type: "AUDIO" | "VIDEO";
    conversationId: string;
    isGroup: boolean;
  } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.push("/login");
      return;
    }

    const parsedUser: ChatUser = JSON.parse(stored);
    setCurrentUser(parsedUser);

    const fetchInitialData = async () => {
      try {
        const [convoRes, usersRes] = await Promise.all([
          api.get("/chat/conversations"),
          api.get("/users/search", { params: { query: "" } }),
        ]);
        setConversations(convoRes.data);
        setAllUsers(usersRes.data);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          router.push("/login");
        }
      }
    };

    fetchInitialData();

    const socket = getSocket();
    if (!socket.connected) socket.connect();

    socket.on("online_users", (ids: string[]) => {
      setOnlineUserIds(ids);
    });

    socket.on("receive_message", (msg: MessageItem) => {
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
      );
    });

    socket.on(
      "conversation_updated",
      ({
        conversationId,
        lastMessage,
      }: {
        conversationId: string;
        lastMessage: MessageItem;
      }) => {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === conversationId ? { ...c, messages: [lastMessage] } : c
          )
        );
      }
    );

    socket.on("call_created", ({ callId }: { callId: string }) => {
      setActiveCall((prev) => (prev ? { ...prev, callId } : null));
    });

    socket.on("incoming_call", (data: IncomingCallData) => {
      setIncomingCall(data);
    });

    socket.on("call_rejected", () => {
      setActiveCall(null);
      alert("Call was declined");
    });

    socket.on("call_ended", () => {
      setActiveCall(null);
      setIncomingCall(null);
    });

    return () => {
      socket.off("online_users");
      socket.off("receive_message");
      socket.off("conversation_updated");
      socket.off("call_created");
      socket.off("incoming_call");
      socket.off("call_rejected");
      socket.off("call_ended");
    };
  }, [router]);

  const handleSelectConversation = async (convo: ConversationItem) => {
    const socket = getSocket();
    if (activeConvo) {
      socket.emit("leave_conversation", activeConvo.id);
    }

    setActiveConvo(convo);
    socket.emit("join_conversation", convo.id);

    try {
      const { data } = await api.get(`/chat/conversations/${convo.id}/messages`);
      setMessages(data);
    } catch {
      setMessages([]);
    }
  };

  const handleStartDirectChat = async (targetUserId: string) => {
    try {
      const { data } = await api.post("/chat/conversations", {
        userId: targetUserId,
      });
      setConversations((prev) =>
        prev.some((c) => c.id === data.id) ? prev : [data, ...prev]
      );
      handleSelectConversation(data);
    } catch {
      // Handle error
    }
  };

  const handleSendMessage = (text: string) => {
    if (!activeConvo) return;
    getSocket().emit("send_message", {
      conversationId: activeConvo.id,
      text,
    });
  };

  const handleStartCall = (type: "AUDIO" | "VIDEO") => {
    if (!activeConvo || !currentUser) return;

    const roomID = `lechat_${activeConvo.id}_${Date.now()}`;
    getSocket().emit("call_user", {
      conversationId: activeConvo.id,
      participantIds: activeConvo.participants.map((p) => p.id),
      roomId: roomID,
      type,
      callerName: currentUser.name,
      isGroup: activeConvo.isGroup,
      groupName: activeConvo.groupName || undefined,
    });

    setActiveCall({
      roomID,
      type,
      conversationId: activeConvo.id,
      isGroup: activeConvo.isGroup,
    });
  };

  const handleAcceptIncomingCall = () => {
    if (!incomingCall) return;
    getSocket().emit("accept_call", { callId: incomingCall.callId });

    setActiveCall({
      callId: incomingCall.callId,
      roomID: incomingCall.roomId,
      type: incomingCall.type,
      conversationId: incomingCall.conversationId,
      isGroup: incomingCall.isGroup,
    });
    setIncomingCall(null);
  };

  const handleRejectIncomingCall = () => {
    if (!incomingCall) return;
    getSocket().emit("reject_call", {
      callId: incomingCall.callId,
      callerId: incomingCall.callerId,
      isGroup: incomingCall.isGroup,
    });
    setIncomingCall(null);
  };

  const handleEndCall = () => {
    if (!activeCall) return;
    getSocket().emit("end_call", {
      callId: activeCall.callId,
      conversationId: activeCall.conversationId,
      isGroup: activeCall.isGroup,
    });
    setActiveCall(null);
  };

  return (
    <div className="relative h-dvh w-full bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white px-3 sm:px-6 pt-18 sm:pt-20 pb-20 md:pb-6 md:pl-24 lg:pl-64 flex flex-col overflow-hidden">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-purple-600/15 blur-3xl" />

      {/* Unified Sleek Split Container */}
      <div className="relative max-w-6xl w-full mx-auto flex-1 flex rounded-3xl border border-slate-800/80 bg-slate-900/75 backdrop-blur-xl shadow-2xl overflow-hidden min-h-0">
        <ConversationSidebar
          currentUserId={currentUser?.id || ""}
          conversations={conversations}
          allUsers={allUsers}
          activeConvoId={activeConvo?.id}
          onlineUserIds={onlineUserIds}
          onSelectConversation={handleSelectConversation}
          onStartDirectChat={handleStartDirectChat}
          onOpenGroupModal={() => setShowGroupModal(true)}
        />

        <ChatWindow
          conversation={activeConvo}
          messages={messages}
          currentUserId={currentUser?.id || ""}
          onlineUserIds={onlineUserIds}
          onBack={() => setActiveConvo(null)}
          onSendMessage={handleSendMessage}
          onStartCall={handleStartCall}
        />
      </div>

      {/* Modern Incoming Call Toast */}
      {incomingCall && (
        <div className="fixed bottom-22 right-4 sm:bottom-6 sm:right-6 z-50 w-76 rounded-3xl border border-indigo-500/40 bg-slate-900/95 backdrop-blur-xl p-4 shadow-2xl shadow-indigo-950/60 space-y-3.5">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider">
                Incoming {incomingCall.type} Call
              </p>
              <p className="text-sm sm:text-base font-bold text-white truncate">
                {incomingCall.callerName}
              </p>
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={handleAcceptIncomingCall}
              className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-600/20 transition cursor-pointer"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={handleRejectIncomingCall}
              className="flex-1 rounded-xl bg-red-600/90 hover:bg-red-500 py-2 text-xs font-semibold text-white transition cursor-pointer"
            >
              Decline
            </button>
          </div>
        </div>
      )}

      {/* ZegoCloud Call Room */}
      {activeCall && currentUser && (
        <ZegoCallModal
          roomID={activeCall.roomID}
          callType={activeCall.type}
          currentUser={currentUser}
          onLeave={handleEndCall}
        />
      )}

      {/* Create Group Modal */}
      {showGroupModal && (
        <CreateGroupModal
          users={allUsers}
          onClose={() => setShowGroupModal(false)}
          onGroupCreated={(newGroup) => {
            setConversations((prev) => [newGroup, ...prev]);
            handleSelectConversation(newGroup);
          }}
        />
      )}
    </div>
  );
}
