import { OrderStatus } from "../types/order";

interface CustomerOrderActionsProps {
  status: OrderStatus;
  onComplete?: () => void;
  onCancel?: () => void;
}

export default function CustomerOrderActions({ status, onComplete, onCancel }: CustomerOrderActionsProps) {
  // Complete order button (when Delivered)
  if (status === OrderStatus.Delivered && onComplete) {
    return (
      <button
        onClick={onComplete}
        className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl font-bold text-lg transform hover:scale-105"
      >
        Xác nhận đã nhận hàng
      </button>
    );
  }

  // Cancel order button (when Pending)
  if (status === OrderStatus.Pending && onCancel) {
    return (
      <button
        onClick={onCancel}
        className="w-full py-4 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl hover:from-red-700 hover:to-rose-700 transition-all shadow-lg hover:shadow-xl font-bold text-lg transform hover:scale-105"
      >
        Hủy đơn hàng
      </button>
    );
  }

  return null;
}
