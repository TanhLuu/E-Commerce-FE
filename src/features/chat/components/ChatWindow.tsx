// src/features/chat/components/ChatWindow.tsx
import { useState, useEffect, useRef, useCallback } from "react";
import { PaperAirplaneIcon, XMarkIcon, XCircleIcon, CheckIcon } from "@heroicons/react/24/solid";
import { useChat } from "../hooks/useChat";
import { format } from "../../../shared/utils/format";
import { chatApi } from "../api/chatApi";
import { orderApi } from "../../order/api/orderApi";
import type { OrderListItem } from "../../order/types/order";
import { formatPrice, getOrderStatusText } from "../../order/utils/orderHelpers";

interface ChatWindowProps {
  onClose: () => void;
}

const ChatWindow = ({ onClose }: ChatWindowProps) => {
  const { conversations, messages, isSending, isConnected, isLoading, sendMessage } = useChat();
  const [inputMessage, setInputMessage] = useState("");
  const [closingConversations, setClosingConversations] = useState<Set<string>>(new Set());
  const [orderSuggestions, setOrderSuggestions] = useState<OrderListItem[]>([]);
  const [isOrderPickerOpen, setIsOrderPickerOpen] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasFetchedOrdersRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoadingOrders(true);
      setOrdersError(null);
      const orders = await orderApi.getMyOrders();
      setOrderSuggestions(orders);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setOrdersError("Không thể tải danh sách đơn hàng. Vui lòng thử lại.");
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    const trimmed = inputMessage.trim();
    if (trimmed === "/") {
      setIsOrderPickerOpen(true);
      if (!hasFetchedOrdersRef.current && !isLoadingOrders) {
        fetchOrders();
        hasFetchedOrdersRef.current = true;
      }
    } else {
      setIsOrderPickerOpen(false);
      hasFetchedOrdersRef.current = false;
    }
  }, [inputMessage, fetchOrders, isLoadingOrders]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputMessage.trim();
    if (!trimmed || isSending) return;
    if (trimmed === "/") {
      setIsOrderPickerOpen(true);
      if (!hasFetchedOrdersRef.current) {
        fetchOrders();
        hasFetchedOrdersRef.current = true;
      }
      return;
    }

    try {
      await sendMessage(trimmed);
      setInputMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleSendOrder = async (order: OrderListItem) => {
    if (isSending) return;
    const orderMessage = `Đơn hàng ${order.orderId} | Trạng thái: ${getOrderStatusText(order.status)} | Tổng: ${formatPrice(order.totalAmount)} | Tạo: ${format.formatDateTime(order.createdAt)}`;
    try {
      await sendMessage(orderMessage);
      setInputMessage("");
      setIsOrderPickerOpen(false);
    } catch (error) {
      console.error("Failed to send order message:", error);
    }
  };

  const handleCloseConversation = async (conversationId: string) => {
    const confirmClose = window.confirm(
      "Are you sure you want to close this conversation? This action cannot be undone."
    );

    if (!confirmClose) return;

    try {
      setClosingConversations((prev) => new Set(prev).add(conversationId));
      await chatApi.closeConversation(conversationId);
      alert("Conversation closed successfully!");
      // Reload để cập nhật status
      window.location.reload();
    } catch (error) {
      console.error("Failed to close conversation:", error);
      alert("Failed to close conversation. Please try again.");
      setClosingConversations((prev) => {
        const newSet = new Set(prev);
        newSet.delete(conversationId);
        return newSet;
      });
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-40 w-96 h-[500px] bg-white dark:bg-gray-800 rounded-lg shadow-2xl flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-lg flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-lg">Customer Support</h3>
          <p className="text-sm opacity-90">
            {isConnected ? "● Online" : "○ Connecting..."}
          </p>
        </div>
        <button
          onClick={onClose}
          className="hover:bg-white/20 p-1 rounded transition-colors"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
        {isLoading ? (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-sm mt-2">Loading messages...</p>
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <p className="text-sm">No messages yet</p>
            <p className="text-xs mt-2">Start a conversation with our support team</p>
          </div>
        ) : (
          <>
            {/* Hiển thị từng conversation - Sắp xếp theo thứ tự cũ -> mới */}
            {[...conversations].sort((a, b) => 
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            ).map((conversation) => (
              <div key={conversation.conversationId} className="space-y-3">
                {/* Conversation ID Header - Chỉ hiển thị 1 lần */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">
                        Conversation ID
                      </p>
                      <p className="text-xs font-mono text-gray-700 dark:text-gray-300 break-all">
                        {conversation.conversationId}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Status: <span className={`font-semibold ${
                          conversation.status === "Closed" 
                            ? "text-gray-600 dark:text-gray-400" 
                            : "text-green-600 dark:text-green-400"
                        }`}>{conversation.status}</span> • 
                        Created: {format.formatDateTime(conversation.createdAt)}
                      </p>
                    </div>
                    {conversation.status !== "Closed" && (
                      <button
                        onClick={() => handleCloseConversation(conversation.conversationId)}
                        disabled={closingConversations.has(conversation.conversationId)}
                        className="flex-shrink-0 p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Close conversation"
                      >
                        <XCircleIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Messages của conversation này */}
                {conversation.messages.map((message) => (
                  <div
                    key={message.messageId}
                    className={`flex ${
                      message.senderRole === "Customer" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[75%] rounded-lg p-3 ${
                        message.senderRole === "Customer"
                          ? "bg-blue-600 text-white"
                          : "bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p
                          className={`text-xs ${
                            message.senderRole === "Customer"
                              ? "text-blue-100"
                              : "text-gray-500 dark:text-gray-400"
                          }`}
                        >
                          {format.formatDateTime(message.createdAt)}
                        </p>
                        {message.senderRole === "Customer" && (
                          <div className="flex items-center gap-0.5">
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
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Order Picker */}
      {isOrderPickerOpen && (
        <div className="px-4 pb-3">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Chọn đơn hàng để gửi
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchOrders}
                  disabled={isLoadingOrders}
                  className="text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  Tải lại
                </button>
                <button
                  type="button"
                  onClick={() => setInputMessage("")}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isLoadingOrders ? (
              <div className="p-3 text-center text-xs text-gray-500 dark:text-gray-400">
                Đang tải đơn hàng...
              </div>
            ) : ordersError ? (
              <div className="p-3 text-center text-xs text-red-600 dark:text-red-400">
                {ordersError}
              </div>
            ) : orderSuggestions.length === 0 ? (
              <div className="p-3 text-center text-xs text-gray-500 dark:text-gray-400">
                Bạn chưa có đơn hàng nào.
              </div>
            ) : (
              <div className="max-h-40 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                {orderSuggestions.map((order) => (
                  <button
                    key={order.orderId}
                    type="button"
                    onClick={() => handleSendOrder(order)}
                    className="w-full text-left px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-mono text-gray-700 dark:text-gray-300">
                        #{order.orderId.slice(0, 8)}
                      </p>
                      <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {getOrderStatusText(order.status)} • {format.formatDateTime(order.createdAt)}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t dark:border-gray-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Nhập tin nhắn... (gõ / để chọn đơn hàng)"
            disabled={isSending || !isConnected}
            className="flex-1 px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isSending || !inputMessage.trim() || !isConnected || inputMessage.trim() === "/"}
            className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
