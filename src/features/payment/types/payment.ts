export const PaymentMethod = {
  PayOS: 1,
  COD: 2,
} as const;

export type PaymentMethod = typeof PaymentMethod[keyof typeof PaymentMethod];

export const PaymentStatus = {
  Pending: 0,
  Paid: 1,
  Failed: 2,
  Cancelled: 3,
} as const;

export type PaymentStatus = typeof PaymentStatus[keyof typeof PaymentStatus];

export interface CreatePaymentResponse {
  checkoutUrl: string;
  qrCode: string;
}

export interface PaymentLookupResponse {
  paymentId: string;
  orderId: string;
  orderCode: number;
  paymentStatus: PaymentStatus;
  orderStatus: number;
}

export interface PaymentListItem {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  orderCode: number;
  createdAt: string;
  paidAt?: string;
}

export interface PaymentDetail {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  orderCode: number;
  checkoutUrl?: string;
  qrCode?: string;
  paymentLinkId?: string;
  createdAt: string;
  paidAt?: string;
}
