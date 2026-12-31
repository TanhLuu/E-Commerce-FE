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
    <div className="fixed bottom-24 right-6 z-40 w-[380px] max-w-[calc(100vw-3rem)] h-[520px] bg-white/95 dark:bg-gray-900/80 backdrop-blur rounded-2xl shadow-2xl ring-1 ring-black/5 dark:ring-white/10 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="relative px-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-extrabold tracking-wide text-base truncate">Hỗ trợ khách hàng</h3>
            <div className="mt-1 inline-flex items-center gap-2">
              <span
                className={
                  "h-2.5 w-2.5 rounded-full " +
                  (isConnected
                    ? "bg-emerald-300 shadow-[0_0_0_4px_rgba(52,211,153,0.18)]"
                    : "bg-white/60")
                }
              />
              <p className="text-xs opacity-95">{isConnected ? "Trực tuyến" : "Đang kết nối..."}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 p-2 rounded-xl hover:bg-white/15 active:bg-white/20 transition-colors"
            aria-label="Đóng chat"
            type="button"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-gradient-to-b from-slate-50 to-white dark:from-gray-950 dark:to-gray-900">
        {isLoading ? (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-sm mt-2">Đang tải tin nhắn...</p>
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <p className="text-sm">Chưa có tin nhắn</p>
            <p className="text-xs mt-2">Hãy bắt đầu trò chuyện với đội ngũ hỗ trợ</p>
          </div>
        ) : (
          <>
            {[...conversations]
              .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
              .map((conversation) => (
                <div key={conversation.conversationId} className="space-y-3">
                  {/* Conversation Card */}
                  <div className="bg-white/80 dark:bg-gray-900/40 border border-gray-200/80 dark:border-gray-700/70 rounded-2xl p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-blue-700 dark:text-blue-300 font-semibold mb-1 tracking-wide uppercase">
                          Conversation ID
                        </p>
                        <p className="text-xs font-mono text-gray-700 dark:text-gray-200 break-all">
                          {conversation.conversationId}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          Trạng thái:{" "}
                          <span
                            className={
                              "font-semibold " +
                              (conversation.status === "Closed"
                                ? "text-gray-600 dark:text-gray-400"
                                : "text-green-600 dark:text-green-400")
                            }
                          >
                            {conversation.status}
                          </span>
                          {" "}• Tạo lúc: {format.formatDateTime(conversation.createdAt)}
                        </p>
                      </div>

                      {conversation.status !== "Closed" && (
                        <button
                          onClick={() => handleCloseConversation(conversation.conversationId)}
                          disabled={closingConversations.has(conversation.conversationId)}
                          className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Đóng hội thoại"
                          type="button"
                        >
                          <XCircleIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Messages */}
                  {conversation.messages.map((message) => {
                    const isCustomer = message.senderRole === "Customer";
                    return (
                      <div
                        key={message.messageId}
                        className={"flex " + (isCustomer ? "justify-end" : "justify-start")}
                      >
                        <div
                          className={
                            "max-w-[78%] rounded-2xl px-4 py-3 shadow-sm " +
                            (isCustomer
                              ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-br-md"
                              : "bg-white/95 dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200/80 dark:border-gray-700/80 rounded-bl-md")
                          }
                        >
                          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>

                          <div className="flex items-center justify-between gap-2 mt-2">
                            <p className={"text-xs " + (isCustomer ? "text-blue-100/90" : "text-gray-500 dark:text-gray-400")}>
                              {format.formatDateTime(message.createdAt)}
                            </p>

                            {isCustomer && (
                              <div className="flex items-center gap-0.5">
                                {message.isRead ? (
                                  <div className="flex items-center">
                                    <CheckIcon className="h-4 w-4 text-emerald-200" />
                                    <CheckIcon className="h-4 w-4 text-emerald-200 -ml-2.5" />
                                  </div>
                                ) : (
                                  <CheckIcon className="h-4 w-4 text-white/70" />
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
          </>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Order Picker */}
      {isOrderPickerOpen && (
        <div className="px-4 pb-3">
          <div className="bg-white/95 dark:bg-gray-900/70 border border-gray-200/80 dark:border-gray-700/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50/80 dark:bg-gray-900/60 border-b border-gray-200/80 dark:border-gray-700/80">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">Chọn đơn hàng để gửi</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchOrders}
                  disabled={isLoadingOrders}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  Tải lại
                </button>
                <button
                  type="button"
                  onClick={() => setInputMessage("")}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  aria-label="Đóng"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isLoadingOrders ? (
              <div className="p-3 text-center text-xs text-gray-500 dark:text-gray-400">Đang tải đơn hàng...</div>
            ) : ordersError ? (
              <div className="p-3 text-center text-xs text-red-600 dark:text-red-400">{ordersError}</div>
            ) : orderSuggestions.length === 0 ? (
              <div className="p-3 text-center text-xs text-gray-500 dark:text-gray-400">Bạn chưa có đơn hàng nào.</div>
            ) : (
              <div className="max-h-40 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                {orderSuggestions.map((order) => (
                  <button
                    key={order.orderId}
                    type="button"
                    onClick={() => handleSendOrder(order)}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50/70 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-mono text-gray-700 dark:text-gray-300">#{order.orderId.slice(0, 8)}</p>
                      <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">{formatPrice(order.totalAmount)}</p>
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
      <form onSubmit={handleSend} className="p-4 border-t border-gray-200/80 dark:border-gray-700/80 bg-white/80 dark:bg-gray-900/40 backdrop-blur">
        <div className="flex gap-2 items-end">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Nhập tin nhắn... (gõ / để chọn đơn hàng)"
            disabled={isSending || !isConnected}
            className="flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white disabled:opacity-50 shadow-sm"
          />
          <button
            type="submit"
            disabled={isSending || !inputMessage.trim() || !isConnected || inputMessage.trim() === "/"}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Gửi tin nhắn"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
