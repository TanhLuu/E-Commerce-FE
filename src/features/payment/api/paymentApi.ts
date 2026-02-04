import axiosAuth from '../../../shared/api/axiosAuth';
import type { CreatePaymentResponse, PaymentListItem, PaymentDetail, PaymentLookupResponse } from '../types/payment';

export const paymentApi = {
  // Lookup payment by orderCode (for PayOS return/cancel)
  lookupPayment: async (orderCode: number): Promise<PaymentLookupResponse> => {
    const response = await axiosAuth.get<PaymentLookupResponse>(
      `/payments/lookup/${orderCode}`
    );
    return response.data;
  },

  // Tạo PayOS payment cho order
  createPayOSPayment: async (orderId: string): Promise<CreatePaymentResponse> => {
    const response = await axiosAuth.post<CreatePaymentResponse>(
      `/payments/payos/${orderId}`
    );
    return response.data;
  },

  // Customer: Lấy danh sách payment của customer
  getMyPayments: async (): Promise<PaymentListItem[]> => {
    const response = await axiosAuth.get<PaymentListItem[]>('/payments');
    return response.data;
  },

  // Admin/Staff: Lấy tất cả payments
  getAllPayments: async (): Promise<PaymentListItem[]> => {
    const response = await axiosAuth.get<PaymentListItem[]>('/payments/admin');
    return response.data;
  },

  // Lấy chi tiết payment (dùng chung cho Customer và Admin/Staff)
  getPaymentDetail: async (paymentId: string): Promise<PaymentDetail> => {
    const response = await axiosAuth.get<PaymentDetail>(`/payments/${paymentId}`);
    return response.data;
  },
};
