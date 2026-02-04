// src/features/chat/components/ConversationDetailView.tsx
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { chatApi } from "../api/chatApi";
import { chatSignalRService } from "../services/chatSignalRService";
import type { ViewMessageResponse, ViewStaffConversationResponse } from "../types/chat";
import { format } from "../../../shared/utils/format";
import { ArrowLeftIcon, PaperAirplaneIcon, XCircleIcon, CheckIcon } from "@heroicons/react/24/outline";
import { decodeToken } from "../../../shared/utils/jwt";

interface ConversationDetailViewProps {
  conversation: ViewStaffConversationResponse;
  onBack: () => void;
  onRefresh?: () => void;
}

const ConversationDetailView = ({ conversation, onBack, onRefresh }: ConversationDetailViewProps) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ViewMessageResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);
  const [conversationStatus, setConversationStatus] = useState(conversation.status);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem("accessToken");
  const currentUser = token ? decodeToken(token) : null;
  const currentUserId = currentUser?.sub;

  const extractOrderIdFromMessage = (content: string): string | null => {
    // Message format from customer chat window: "Đơn hàng {orderId} | ..."
    const match = content.match(/Đơn hàng\s+([^\s|]+)/i);
    if (match?.[1]) return match[1];

    // Fallback: if backend uses UUIDs, detect any UUID in content
    const uuid = content.match(/\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/);
    return uuid?.[0] ?? null;
  };

  const renderMessageContent = (content: string) => {
    const orderId = extractOrderIdFromMessage(content);
    if (!orderId) {
      return <span>{content}</span>;
    }

    const parts = content.split(orderId);
    return (
      <>
        {parts.map((part, idx) => (
          <span key={idx}>
            {part}
            {idx < parts.length - 1 && (
              <button
                type="button"
                onClick={() => navigate(`/orders/${orderId}`)}
                className="underline underline-offset-2 font-mono"
                title="Mở đơn hàng"
              >
                {orderId}
              </button>
            )}
          </span>
        ))}
      </>
    );
  };

  // Load messages
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setLoading(true);
        const data = await chatApi.getMessages(conversation.conversationId);
        setMessages(data);

        // Join conversation group for real-time updates
        await chatSignalRService.joinConversation(conversation.conversationId);

        // Mark conversation as read when opening
        try {
          await chatApi.markConversationRead(conversation.conversationId);
          // Also notify via SignalR
          await chatSignalRService.markConversationRead(conversation.conversationId);
        } catch (error) {
          console.error("Failed to mark as read:", error);
        }
      } catch (error) {
        console.error("Failed to load messages:", error);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();

    return () => {
      chatSignalRService.leaveConversation(conversation.conversationId);
    };
  }, [conversation.conversationId]);

  // Listen for new messages
  useEffect(() => {
    const handleReceiveMessage = (message: ViewMessageResponse) => {
      if (message.conversationId === conversation.conversationId) {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => m.messageId === message.messageId)) {
            return prev;
          }
          return [...prev, message];
        });
      }
    };

    const handleMessagesRead = (payload: any) => {
      if (payload.conversationId === conversation.conversationId || payload.ConversationId === conversation.conversationId) {
        // Mark all messages as read
        setMessages((prev) =>
          prev.map((msg) => ({ ...msg, isRead: true }))
        );
      }
    };

    const handleConversationClosed = (payload: any) => {
      const closedConvId = payload.conversationId || payload.ConversationId;
      if (closedConvId === conversation.conversationId) {
        console.log("🔒 Conversation closed by:", payload.role);
        setConversationStatus("Closed");
        
        // Refresh conversation list if available
        if (onRefresh) {
          onRefresh();
        }
      }
    };

    chatSignalRService.on("ReceiveMessage", handleReceiveMessage);
    chatSignalRService.on("MessagesRead", handleMessagesRead);
    chatSignalRService.on("ConversationClosed", handleConversationClosed);

    return () => {
      chatSignalRService.off("ReceiveMessage", handleReceiveMessage);
      chatSignalRService.off("MessagesRead", handleMessagesRead);
      chatSignalRService.off("ConversationClosed", handleConversationClosed);
    };
  }, [conversation.conversationId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || sending) return;

    const messageContent = messageInput.trim();

    try {
      setSending(true);
      const response = await chatApi.sendStaffMessage({
        conversationId: conversation.conversationId,
        content: messageContent,
      });

      // ✅ Thêm message ngay lập tức vào UI (optimistic update)
      const newMessage: ViewMessageResponse = {
        messageId: response.messageId,
        conversationId: response.conversationId,
        senderId: currentUserId || "",
        senderRole: currentUser?.role || "Staff",
        content: messageContent,
        createdAt: response.sentAt,
      };

      setMessages((prev) => {
        // Kiểm tra duplicate trước khi thêm
        if (prev.some((m) => m.messageId === newMessage.messageId)) {
          return prev;
        }
        return [...prev, newMessage];
      });
      setMessageInput("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleCloseConversation = async () => {
    if (closing || conversationStatus === "Closed") return;

    const confirmClose = window.confirm(
      "Are you sure you want to close this conversation? This action cannot be undone."
    );

    if (!confirmClose) return;

    try {
      setClosing(true);
      await chatApi.closeConversation(conversation.conversationId);
      setConversationStatus("Closed");
      
      // Refresh conversation list and go back
      if (onRefresh) {
        onRefresh();
      }
      
      alert("Conversation closed successfully!");
      
      // Navigate back to list after a short delay
      setTimeout(() => {
        onBack();
      }, 500);
    } catch (error) {
      console.error("Failed to close conversation:", error);
      alert("Failed to close conversation. Please try again.");
    } finally {
      setClosing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      Open: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      Waiting: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      Closed: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || styles.Waiting}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Header - Fixed */}
      <div className="flex-shrink-0 flex items-center gap-4 px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
        <button
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-white/20 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5 text-white" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-white truncate">
              Conversation with Customer
            </h3>
            {getStatusBadge(conversationStatus)}
          </div>
          <div className="flex items-center gap-3 mt-1 text-sm text-blue-100">
            <span className="truncate">ID: {conversation.customerId.slice(0, 8)}...</span>
            <span>•</span>
            <span>{format.formatDateTime(conversation.createdAt)}</span>
          </div>
        </div>
        {conversationStatus !== "Closed" && (
          <button
            onClick={handleCloseConversation}
            disabled={closing}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2 font-medium shadow-md"
          >
            <XCircleIcon className="h-5 w-5" />
            <span className="hidden sm:inline">{closing ? "Closing..." : "Close Chat"}</span>
          </button>
        )}
      </div>

      {/* Messages Area - Scrollable */}
      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading messages...</p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-full">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-600 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
              </div>
              <p className="text-gray-600 dark:text-gray-300 font-medium">No messages yet</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Start the conversation below</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message, index) => {
              const isOwnMessage = message.senderId === currentUserId;
              const showAvatar = index === 0 || messages[index - 1].senderId !== message.senderId;
              
              return (
                <div
                  key={message.messageId}
                  className={`flex items-end gap-2 ${isOwnMessage ? "justify-end" : "justify-start"}`}
                >
                  {!isOwnMessage && showAvatar && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
                      {message.senderRole.charAt(0)}
                    </div>
                  )}
                  {!isOwnMessage && !showAvatar && <div className="w-8" />}
                  
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm ${
                      isOwnMessage
                        ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-br-md"
                        : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-bl-md"
                    }`}
                  >
                    {showAvatar && (
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-semibold ${
                          isOwnMessage ? "text-blue-100" : "text-blue-600 dark:text-blue-400"
                        }`}>
                          {message.senderRole}
                        </span>
                        <span className={`text-xs ${
                          isOwnMessage ? "text-blue-200" : "text-gray-500 dark:text-gray-400"
                        }`}>
                          {format.formatDateTime(message.createdAt)}
                        </span>
                      </div>
                    )}
                    <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                      {renderMessageContent(message.content)}
                    </p>
                    {(() => {
                      const orderId = extractOrderIdFromMessage(message.content);
                      if (!orderId) return null;
                      return (
                        <div className={`mt-2 ${isOwnMessage ? "text-right" : "text-left"}`}>
                          <button
                            type="button"
                            onClick={() => navigate(`/orders/${orderId}`)}
                            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                              isOwnMessage
                                ? "border-white/40 text-white hover:bg-white/10"
                                : "border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900/20"
                            }`}
                          >
                            Mở đơn hàng
                          </button>
                        </div>
                      );
                    })()}
                    {isOwnMessage && (
                      <div className="flex items-center justify-end gap-0.5 mt-1">
                        {message.isRead ? (
                          <div className="flex items-center">
                            <CheckIcon className="h-4 w-4 text-green-300" />
                            <CheckIcon className="h-4 w-4 text-green-300 -ml-2.5" />
                          </div>
                        ) : (
                          <CheckIcon className="h-4 w-4 text-white opacity-60" />
                        )}
                      </div>
                    )}
                  </div>

                  {isOwnMessage && showAvatar && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center text-white text-xs font-bold shadow-md">
                      {message.senderRole.charAt(0)}
                    </div>
                  )}
                  {isOwnMessage && !showAvatar && <div className="w-8" />}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input - Fixed at bottom */}
      <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-lg">
        {conversationStatus === "Closed" && (
          <div className="mb-3 px-4 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-800 dark:text-red-200 text-center font-medium">
              🔒 This conversation has been closed. No new messages can be sent.
            </p>
          </div>
        )}
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder={conversationStatus === "Closed" ? "Conversation closed" : "Type your message..."}
            className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all"
            disabled={sending || conversationStatus === "Closed"}
          />
          <button
            type="submit"
            disabled={sending || !messageInput.trim() || conversationStatus === "Closed"}
            className="px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 font-medium shadow-md hover:shadow-lg"
          >
            {sending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span className="hidden sm:inline">Sending...</span>
              </>
            ) : (
              <>
                <PaperAirplaneIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Send</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ConversationDetailView;
