// src/features/chat/hooks/useChat.ts
import { useState, useEffect, useCallback, useRef } from "react";
import { chatApi } from "../api/chatApi";
import { chatSignalRService } from "../services/chatSignalRService";
import type { ViewMessageResponse, ViewConversationHistoryResponse } from "../types/chat";
import { decodeToken } from "../../../shared/utils/jwt";

export const useChat = () => {
  const [conversations, setConversations] = useState<ViewConversationHistoryResponse[]>([]);
  const [messages, setMessages] = useState<ViewMessageResponse[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setSending] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const hasJoinedConversations = useRef<Set<string>>(new Set());

  const token = localStorage.getItem("accessToken");
  const currentUser = token ? decodeToken(token) : null;
  const currentUserId = currentUser?.sub;

  // Kết nối SignalR khi component mount
  useEffect(() => {
    const connectSignalR = async () => {
      try {
        await chatSignalRService.start();
        setIsConnected(chatSignalRService.isConnected());
      } catch (error) {
        console.error("Failed to connect to chat hub:", error);
      }
    };

    connectSignalR();

    return () => {
      // Cleanup: leave all conversations khi unmount
      hasJoinedConversations.current.forEach((convId) => {
        chatSignalRService.leaveConversation(convId);
      });
      hasJoinedConversations.current.clear();
    };
  }, []);

  // Load toàn bộ lịch sử chat ngay khi component mount
  useEffect(() => {
    const loadChatHistory = async () => {
      try {
        setIsLoading(true);

        // Lấy toàn bộ lịch sử chat
        const history = await chatApi.getCustomerChatHistory();
        setConversations(history);

        // Flatten all messages để hiển thị
        const allMessages = history.flatMap((conv) => conv.messages);
        setMessages(allMessages);

        // Set conversationId là conversation mới nhất (nếu có)
        if (history.length > 0) {
          const latestConv = history[history.length - 1];
          setConversationId(latestConv.conversationId);

          // Join tất cả conversation groups để nhận real-time updates
          for (const conv of history) {
            if (!hasJoinedConversations.current.has(conv.conversationId)) {
              await chatSignalRService.joinConversation(conv.conversationId);
              hasJoinedConversations.current.add(conv.conversationId);
              
              // Mark each conversation as read when customer opens chatbox
              try {
                await chatApi.markConversationRead(conv.conversationId);
                await chatSignalRService.markConversationRead(conv.conversationId);
              } catch (error) {
                console.error(`Failed to mark conversation ${conv.conversationId} as read:`, error);
              }
            }
          }
        } else {
          // Chưa có conversation
          setMessages([]);
          setConversationId(null);
        }
      } catch (error) {
        console.error("Failed to load chat history:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadChatHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Chỉ load 1 lần khi component mount

  // Lắng nghe message mới từ SignalR
  useEffect(() => {
    const handleReceiveMessage = (message: ViewMessageResponse) => {
      console.log("📩 Customer received message:", message);
      
      setMessages((prev) => {
        // Tránh duplicate
        if (prev.some((m) => m.messageId === message.messageId)) {
          return prev;
        }
        return [...prev, message];
      });

      // Cập nhật conversations để thêm message vào conversation tương ứng
      setConversations((prev) =>
        prev.map((conv) =>
          conv.conversationId === message.conversationId
            ? {
                ...conv,
                messages: conv.messages.some((m) => m.messageId === message.messageId)
                  ? conv.messages
                  : [...conv.messages, message],
              }
            : conv
        )
      );
    };

    const handleConversationAssigned = async (data: { conversationId: string; staffId: string }) => {
      console.log("🎯 Conversation assigned, reloading history...", data);
      // Reload toàn bộ history để cập nhật assignment
      try {
        const history = await chatApi.getCustomerChatHistory();
        setConversations(history);
        const allMessages = history.flatMap((conv) => conv.messages);
        setMessages(allMessages);
      } catch (error) {
        console.error("Failed to reload history after assignment:", error);
      }
    };

    const handleConversationUpdated = async () => {
      console.log("🔄 Conversation updated, reloading history...");
      // Reload history khi có update
      try {
        const history = await chatApi.getCustomerChatHistory();
        setConversations(history);
        const allMessages = history.flatMap((conv) => conv.messages);
        setMessages(allMessages);
      } catch (error) {
        console.error("Failed to reload history after update:", error);
      }
    };

    const handleMessagesRead = (payload: any) => {
      console.log("👁️ Messages marked as read:", payload);
      const readConvId = payload.conversationId || payload.ConversationId;
      
      // Update isRead for all messages in the conversation
      setMessages((prev) =>
        prev.map((msg) =>
          msg.conversationId === readConvId
            ? { ...msg, isRead: true }
            : msg
        )
      );

      // Update conversations history
      setConversations((prev) =>
        prev.map((conv) =>
          conv.conversationId === readConvId
            ? {
                ...conv,
                messages: conv.messages.map((msg) => ({ ...msg, isRead: true })),
              }
            : conv
        )
      );
    };

    const handleConversationClosed = (payload: any) => {
      console.log("🔒 Conversation closed:", payload);
      const closedConvId = payload.conversationId || payload.ConversationId;
      
      // Update conversation status to Closed
      setConversations((prev) =>
        prev.map((conv) =>
          conv.conversationId === closedConvId
            ? { ...conv, status: "Closed" }
            : conv
        )
      );
    };

    chatSignalRService.on("ReceiveMessage", handleReceiveMessage);
    chatSignalRService.on("ConversationAssigned", handleConversationAssigned);
    chatSignalRService.on("ConversationUpdated", handleConversationUpdated);
    chatSignalRService.on("MessagesRead", handleMessagesRead);
    chatSignalRService.on("ConversationClosed", handleConversationClosed);

    return () => {
      chatSignalRService.off("ReceiveMessage", handleReceiveMessage);
      chatSignalRService.off("ConversationAssigned", handleConversationAssigned);
      chatSignalRService.off("ConversationUpdated", handleConversationUpdated);
      chatSignalRService.off("MessagesRead", handleMessagesRead);
      chatSignalRService.off("ConversationClosed", handleConversationClosed);
    };
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    const messageContent = content.trim();
    const tempMessageId = `temp-${Date.now()}`;

    try {
      setSending(true);
      
      // ✅ Optimistic update: Thêm message ngay lập tức vào UI
      const optimisticMessage: ViewMessageResponse = {
        messageId: tempMessageId,
        conversationId: conversationId || "temp-conv",
        senderId: currentUserId || "unknown",
        senderRole: "Customer",
        content: messageContent,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticMessage]);

      const response = await chatApi.sendMessage({ content: messageContent });
      
      // Nếu chưa có conversationId, set nó và join group
      if (!conversationId) {
        const newConvId = response.conversationId;
        setConversationId(newConvId);
        
        // Join conversation group ngay
        if (!hasJoinedConversations.current.has(newConvId)) {
          await chatSignalRService.joinConversation(newConvId);
          hasJoinedConversations.current.add(newConvId);
        }
        
        // Reload chat history để lấy message thật từ server (thay thế temp message)
        try {
          const history = await chatApi.getCustomerChatHistory();
          setConversations(history);
          const allMessages = history.flatMap((conv) => conv.messages);
          setMessages(allMessages);
        } catch (err) {
          console.error("Failed to reload chat history after send:", err);
        }
      } else {
        // ✅ Đã có conversationId: Thay temp message bằng message thật từ server
        try {
          const history = await chatApi.getCustomerChatHistory();
          setConversations(history);
          const allMessages = history.flatMap((conv) => conv.messages);
          setMessages(allMessages);
        } catch (err) {
          console.error("Failed to reload chat history:", err);
        }
      }
      
    } catch (error) {
      console.error("Failed to send message:", error);
      // Xóa optimistic message nếu gửi thất bại
      setMessages((prev) => prev.filter((m) => m.messageId !== tempMessageId));
      throw error;
    } finally {
      setSending(false);
    }
  }, [conversationId, currentUserId]);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return {
    conversations,
    messages,
    conversationId,
    isOpen,
    isSending,
    isConnected,
    isLoading,
    sendMessage,
    toggleChat,
  };
};
