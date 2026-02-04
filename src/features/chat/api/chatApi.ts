// src/features/chat/api/chatApi.ts
import axiosAuth from "../../../shared/api/axiosAuth";
import type { 
  Conversation, 
  SendMessageRequest, 
  SendMessageResponse, 
  ViewMessageResponse,
  ViewConversationHistoryResponse,
  ViewStaffConversationResponse,
  SendStaffMessageRequest,
  SendStaffMessageResponse,
  CloseConversationResponse,
  ViewClosedConversationResponse
} from "../types/chat";

interface MyConversationResponse {
  conversationId: string;
  status: string;
  createdAt: string;
  assignedStaffId: string | null;
}

export const chatApi = {
  // Customer gửi message
  sendMessage: async (data: SendMessageRequest): Promise<SendMessageResponse> => {
    const response = await axiosAuth.post<SendMessageResponse>("/chat/messages", data);
    return response.data;
  },

  // Staff/Admin xem các conversation được assign
  getAssignedConversations: async (): Promise<Conversation[]> => {
    const response = await axiosAuth.get<Conversation[]>("/chat/assigned");
    return response.data;
  },

  // Lấy messages của conversation (GIỮI LẠI ĐỂ DÙNG CHO CHỨC NĂNG KHÁC)
  getMessages: async (conversationId: string): Promise<ViewMessageResponse[]> => {
    const response = await axiosAuth.get<ViewMessageResponse[]>(
      `/chat/conversations/${conversationId}/messages`
    );
    return response.data;
  },

  // Customer lấy conversation hiện tại của mình (GIỮI LẠI ĐỂ DÙNG CHO CHỨC NĂNG KHÁC)
  getMyConversation: async (): Promise<MyConversationResponse | null> => {
    try {
      const response = await axiosAuth.get<MyConversationResponse | null>("/chat/my-conversation");
      return response.data;
    } catch (error) {
      return null;
    }
  },

  // ✅ MỚI: Customer lấy toàn bộ lịch sử chat
  getCustomerChatHistory: async (): Promise<ViewConversationHistoryResponse[]> => {
    const response = await axiosAuth.get<ViewConversationHistoryResponse[]>(
      "/chat/customer/history"
    );
    return response.data;
  },

  // ✅ MỚI: Staff/Admin lấy các conversation đã được assign cho mình
  getMyAssignedConversations: async (): Promise<ViewStaffConversationResponse[]> => {
    const response = await axiosAuth.get<ViewStaffConversationResponse[]>(
      "/chat/staff/my-conversations"
    );
    return response.data;
  },

  // ✅ MỚI: Staff/Admin gửi message đến customer
  sendStaffMessage: async (data: SendStaffMessageRequest): Promise<SendStaffMessageResponse> => {
    const response = await axiosAuth.post<SendStaffMessageResponse>(
      "/chat/staff/messages",
      data
    );
    return response.data;
  },

  // ✅ MỚI: Đóng conversation (cả Staff/Admin và Customer)
  closeConversation: async (conversationId: string): Promise<CloseConversationResponse> => {
    const response = await axiosAuth.post<CloseConversationResponse>(
      `/chat/conversations/${conversationId}/close`
    );
    return response.data;
  },

  // ✅ MỚI: Lấy danh sách closed conversations
  getClosedConversations: async (): Promise<ViewClosedConversationResponse[]> => {
    const response = await axiosAuth.get<ViewClosedConversationResponse[]>(
      "/chat/closed"
    );
    return response.data;
  },

  // ✅ MỚI: Đánh dấu conversation đã đọc
  markConversationRead: async (conversationId: string): Promise<void> => {
    await axiosAuth.post(`/chat/conversations/${conversationId}/read`);
  },
};
