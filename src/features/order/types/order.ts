export const OrderStatus = {
  Pending: 0,
  Processing: 1,
  Shipped: 2,
  Delivered: 3,
  Completed: 4,
  Cancelled: 5,
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export interface OrderListItem {
  orderId: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
}

export interface OrderItem {
  orderItemId?: string;
  id?: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  total: number;
}

export interface OrderDetail {
  orderId: string;
  status: OrderStatus;
  totalAmount: number;
  address: string;
  phoneNumber: string;
  createdAt: string;
  items: OrderItem[];
}

// Admin Order Detail Response
export interface AdminPaymentInfo {
  paymentId: string;
  method: PaymentMethod;
  status: number; // PaymentStatus from payment types
  amount: number;
  currency: string;
  orderCode: number;
  paymentLinkId?: string;
  checkoutUrl?: string;
  qrCode?: string;
  createdAt: string;
  paidAt?: string;
}

export interface AdminOrderDetail {
  orderId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  totalAmount: number;
  address: string;
  phoneNumber: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  payments: AdminPaymentInfo[];
}

export const PaymentMethod = {
  PayOS: 1,
  COD: 2,
} as const;

export type PaymentMethod = typeof PaymentMethod[keyof typeof PaymentMethod];

export interface CheckoutRequest {
  address: string;
  phoneNumber: string;
  paymentMethod: PaymentMethod;
}

export interface CheckoutResponse {
  orderId: string;
}
