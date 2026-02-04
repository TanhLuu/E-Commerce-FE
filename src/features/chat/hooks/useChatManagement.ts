// src/features/chat/hooks/useChatManagement.ts
import { useState, useEffect, useCallback } from "react";
import { chatApi } from "../api/chatApi";
import { chatSignalRService } from "../services/chatSignalRService";
import type { Message, ViewStaffConversationResponse } from "../types/chat";

export const useChatManagement = () => {
  const [conversations, setConversations] = useState<ViewStaffConversationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load both open/waiting and closed conversations
      const [openConversations, closedConversations] = await Promise.all([
        chatApi.getMyAssignedConversations(),
        chatApi.getClosedConversations()
      ]);

      // Convert closed conversations to ViewStaffConversationResponse format
      const closedAsStaffFormat: ViewStaffConversationResponse[] = closedConversations.map(conv => ({
        conversationId: conv.conversationId,
        customerId: conv.customerId,
        status: "Closed",
        assignedAt: conv.closedAt, // Use closedAt as assignedAt
        createdAt: conv.createdAt,
      }));

      // Merge and sort by createdAt (newest first)
      const allConversations = [...openConversations, ...closedAsStaffFormat]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setConversations(allConversations);
    } catch (err: any) {
      setError(err.message || "Failed to load conversations");
    } finally {
      setLoading(false);
    }
  }, []);

  // ===== Load inbox + connect SignalR + listen events (GIỮ NGUYÊN LOGIC CŨ) =====
  useEffect(() => {
    loadConversations();

    const connectSignalR = async () => {
      try {
        await chatSignalRService.start();
      } catch (error) {
        console.error("Failed to connect to chat hub:", error);
      }
    };

    connectSignalR();

    const handleReceiveMessage = (_message: Message) => {
      loadConversations();
    };

    const handleConversationAssigned = (_data: {
      conversationId: string;
      staffId: string;
    }) => {
      loadConversations();
    };

    const handleConversationClosed = (_data: any) => {
      console.log("🔒 Conversation closed in management panel, refreshing...");
      loadConversations();
    };

    chatSignalRService.on("ReceiveMessage", handleReceiveMessage);
    chatSignalRService.on("ConversationAssigned", handleConversationAssigned);
    chatSignalRService.on("ConversationClosed", handleConversationClosed);

    return () => {
      chatSignalRService.off("ReceiveMessage", handleReceiveMessage);
      chatSignalRService.off("ConversationAssigned", handleConversationAssigned);
      chatSignalRService.off("ConversationClosed", handleConversationClosed);
    };
  }, [loadConversations]);

  // ===== ✅ BỔ SUNG DUY NHẤT: ADMIN / STAFF JOIN CONVERSATION GROUP =====
  // ❗ Không thay đổi logic cũ – chỉ join group để nhận realtime
  useEffect(() => {
    if (!chatSignalRService.isConnected()) return;

    conversations.forEach((conv) => {
      chatSignalRService.joinConversation(conv.conversationId);
    });

    return () => {
      conversations.forEach((conv) => {
        chatSignalRService.leaveConversation(conv.conversationId);
      });
    };
  }, [conversations]);

  return {
    conversations,
    loading,
    error,
    refreshConversations: loadConversations,
  };
};
