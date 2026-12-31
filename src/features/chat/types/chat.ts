// src/features/chat/types/chat.ts

export const ConversationStatus = {
  Open: "Open",
  Waiting: "Waiting",
  Closed: "Closed",
} as const;

export type ConversationStatus = (typeof ConversationStatus)[keyof typeof ConversationStatus];

export interface Conversation {
  conversationId: string;
  customerId: string;
  assignedStaffId: string | null;
  status: ConversationStatus;
  createdAt: string;
  assignedAt: string | null;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: "Customer" | "Staff" | "Admin";
  content: string;
  createdAt: string;
  isRead: boolean;
}

export interface ViewMessageResponse {
  messageId: string;
  conversationId: string;
  senderId: string;
  senderRole: string;
  content: string;
  createdAt: string;
  isRead?: boolean;
}

export interface SendMessageRequest {
  content: string;
}

export interface SendMessageResponse {
  conversationId: string;
  sentAt: string;
}

// Staff/Admin send message
export interface SendStaffMessageRequest {
  conversationId: string;
  content: string;
}

export interface SendStaffMessageResponse {
  messageId: string;
  conversationId: string;
  sentAt: string;
}

// Customer chat history
export interface ViewConversationHistoryResponse {
  conversationId: string;
  assignedStaffId: string | null;
  status: string;
  createdAt: string;
  messages: ViewMessageResponse[];
}

// Staff/Admin inbox conversations
export interface ViewStaffConversationResponse {
  conversationId: string;
  customerId: string;
  status: string;
  assignedAt: string | null;
  createdAt: string;
}

// Closed conversations
export interface ViewClosedConversationResponse {
  conversationId: string;
  customerId: string;
  assignedStaffId: string | null;
  createdAt: string;
  closedAt: string;
}

// Close conversation
export interface CloseConversationResponse {
  conversationId: string;
  closedAt: string;
}

// Events pushed by the chat hub
export interface ConversationEvent {
  conversationId: string;
}

export interface ConversationAssignedEvent extends ConversationEvent {
  staffId: string;
}
