import { isAxiosError } from "axios";
import axiosClient from "../../../shared/api/axiosClient";
import axiosAuth from "../../../shared/api/axiosAuth";
import type { ReviewResponse } from "../types/review";

export interface CreateReviewRequest {
  orderItemId: string;
  rating: number;
  comment?: string | null;
}

export const reviewApi = {
  getByProduct: async (productId: string): Promise<ReviewResponse[]> => {
    const res = await axiosClient.get<ReviewResponse[]>(`/reviews/product/${productId}`);
    return res.data;
  },

  // Customer - get my review for an order item (404 => not reviewed yet)
  getMyReviewByOrderItem: async (orderItemId: string): Promise<ReviewResponse | null> => {
    try {
      const res = await axiosAuth.get<ReviewResponse>(`/reviews/my/order-item/${orderItemId}`);
      return res.data;
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 404) return null;
      throw err;
    }
  },

  // Customer - create a review for an order item
  createReview: async (data: CreateReviewRequest): Promise<void> => {
    await axiosAuth.post(`/reviews`, data);
  },

  // Admin/Staff - list reviews (optionally filter by replied)
  getForAdmin: async (replied?: boolean | null): Promise<ReviewResponse[]> => {
    const res = await axiosAuth.get<ReviewResponse[]>(`/reviews/admin`, {
      params: replied === undefined || replied === null ? {} : { replied },
    });
    return res.data;
  },

  // Admin/Staff - phản hồi một đánh giá
  reply: async (reviewId: string, replyContent: string): Promise<void> => {
    await axiosAuth.post(`/reviews/${reviewId}/reply`, { replyContent });
  },

  // Admin/Staff - cập nhật phản hồi
  updateReply: async (reviewId: string, replyContent: string): Promise<void> => {
    await axiosAuth.put(`/reviews/${reviewId}/reply`, { replyContent });
  },

  // Admin/Staff - delete review
  delete: async (reviewId: string): Promise<void> => {
    await axiosAuth.delete(`/reviews/${reviewId}`);
  },
};
