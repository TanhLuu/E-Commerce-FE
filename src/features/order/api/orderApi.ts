import axiosAuth from '../../../shared/api/axiosAuth';
import type { OrderListItem, OrderDetail, AdminOrderDetail, CheckoutRequest, CheckoutResponse, OrderStatus } from '../types/order';

export const orderApi = {
  // Customer - Checkout
  checkout: async (data: CheckoutRequest): Promise<CheckoutResponse> => {
    const res = await axiosAuth.post('/orders/checkout', data);
    return res.data;
  },

  // Customer - Get my orders
  getMyOrders: async (): Promise<OrderListItem[]> => {
    const res = await axiosAuth.get('/orders');
    return res.data;
  },

  // Get order detail
  getOrderDetail: async (orderId: string): Promise<OrderDetail> => {
    const res = await axiosAuth.get(`/orders/${orderId}`);
    return res.data;
  },

  // Customer - Complete order (after delivered)
  completeOrder: async (orderId: string): Promise<void> => {
    await axiosAuth.post(`/orders/${orderId}/complete`);
  },

  // Customer - Cancel order (when Pending)
  cancelOrder: async (orderId: string): Promise<void> => {
    await axiosAuth.post(`/orders/${orderId}/cancel`);
  },

  // Admin/Staff - Cancel order (no ownership check)
  cancelOrderByAdmin: async (orderId: string): Promise<void> => {
    await axiosAuth.post(`/orders/admin/${orderId}/cancel`);
  },

  // Admin/Staff - Get all orders
  getAllOrders: async (): Promise<OrderListItem[]> => {
    const res = await axiosAuth.get('/orders/admin');
    return res.data;
  },

  // Admin/Staff - Update order status
  updateOrderStatus: async (orderId: string, status: OrderStatus): Promise<void> => {
    await axiosAuth.put(`/orders/${orderId}/status`, status, {
      headers: { 'Content-Type': 'application/json' }
    });
  },

  // Admin/Staff - Get order detail (with payments info)
  getAdminOrderDetail: async (orderId: string): Promise<AdminOrderDetail> => {
    const res = await axiosAuth.get(`/orders/admin/${orderId}`);
    return res.data;
  },
};
