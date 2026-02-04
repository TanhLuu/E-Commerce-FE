import { OrderStatus } from '../types/order';

export const getOrderStatusText = (status: OrderStatus): string => {
  switch (status) {
    case OrderStatus.Pending:
      return 'Chờ xác nhận';
    case OrderStatus.Processing:
      return 'Đang xử lý';
    case OrderStatus.Shipped:
      return 'Đang giao';
    case OrderStatus.Delivered:
      return 'Đã giao';
    case OrderStatus.Completed:
      return 'Hoàn thành';
    case OrderStatus.Cancelled:
      return 'Đã hủy';
    default:
      return 'Không xác định';
  }
};

export const getOrderStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case OrderStatus.Pending:
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case OrderStatus.Processing:
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case OrderStatus.Shipped:
      return 'bg-purple-100 text-purple-700 border-purple-200';
    case OrderStatus.Delivered:
      return 'bg-green-100 text-green-700 border-green-200';
    case OrderStatus.Completed:
      return 'bg-gray-100 text-gray-700 border-gray-200';
    case OrderStatus.Cancelled:
      return 'bg-red-100 text-red-700 border-red-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
};

export const formatDate = (dateString: string): string => {
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};
