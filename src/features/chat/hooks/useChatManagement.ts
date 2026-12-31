// src/features/chat/hooks/useChatManagement.ts
import { useState, useEffect, useCallback } from "react";
import { chatApi } from "../api/chatApi";
import { chatSignalRService } from "../services/chatSignalRService";
import { getErrorMessage } from "../../../shared/utils/errors";
import type { ViewStaffConversationResponse } from "../types/chat";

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
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load conversations"));
    } finally {
      setLoading(false);
    }
  }, []);

  // ===== Load inbox + connect SignalR + listen events =====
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

    chatSignalRService.on("ReceiveMessage", loadConversations);
    chatSignalRService.on("ConversationAssigned", loadConversations);
    chatSignalRService.on("ConversationClosed", loadConversations);

    return () => {
      chatSignalRService.off("ReceiveMessage", loadConversations);
      chatSignalRService.off("ConversationAssigned", loadConversations);
      chatSignalRService.off("ConversationClosed", loadConversations);
    };
  }, [loadConversations]);

  // Staff join the group of each conversation to receive its messages.
  useEffect(() => {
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
