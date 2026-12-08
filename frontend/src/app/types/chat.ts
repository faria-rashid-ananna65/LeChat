export interface ChatUser {
  id: string;
  name: string;
  username?: string;
  image?: string | null;
}

export interface MessageItem {
  id: string;
  text?: string | null;
  image?: string | null;
  senderId: string;
  conversationId: string;
  createdAt: string;
  sender: ChatUser;
}

export interface ConversationItem {
  id: string;
  isGroup: boolean;
  groupName?: string | null;
  groupImage?: string | null;
  adminId?: string | null;
  participants: ChatUser[];
  messages: MessageItem[];
}

export interface IncomingCallData {
  callId: string;
  conversationId: string;
  roomId: string;
  type: "AUDIO" | "VIDEO";
  callerId: string;
  callerName: string;
  isGroup: boolean;
}
