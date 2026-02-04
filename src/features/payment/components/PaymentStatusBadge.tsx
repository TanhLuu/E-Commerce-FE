import { PaymentStatus } from "../types/payment";

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export default function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  switch (status) {
    case PaymentStatus.Paid:
      return (
        <span className="px-4 py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-full text-sm font-bold shadow-md">
          ✓ Đã thanh toán
        </span>
      );
    case PaymentStatus.Pending:
      return (
        <span className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-full text-sm font-bold shadow-md">
          ⏳ Chờ thanh toán
        </span>
      );
    case PaymentStatus.Failed:
      return (
        <span className="px-4 py-2 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-full text-sm font-bold shadow-md">
          ✗ Thất bại
        </span>
      );
    case PaymentStatus.Cancelled:
      return (
        <span className="px-4 py-2 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-full text-sm font-bold shadow-md">
          🚫 Đã hủy
        </span>
      );
    default:
      return null;
  }
}
