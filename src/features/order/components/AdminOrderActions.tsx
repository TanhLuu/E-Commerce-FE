import { OrderStatus } from "../types/order";

interface AdminOrderActionsProps {
  status: OrderStatus;
  updating?: boolean;
  onUpdateStatus?: (status: OrderStatus) => void;
  onCancel?: () => void;
}

export default function AdminOrderActions({ status, updating = false, onUpdateStatus, onCancel }: AdminOrderActionsProps) {
  // No actions for completed/delivered/cancelled orders
  if (status === OrderStatus.Cancelled || status === OrderStatus.Completed || status === OrderStatus.Delivered) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h3 className="font-bold text-gray-900 mb-3">Cập nhật trạng thái đơn hàng:</h3>
      <div className="grid grid-cols-2 gap-3">
        {status === OrderStatus.Pending && onUpdateStatus && (
          <button
            onClick={() => onUpdateStatus(OrderStatus.Processing)}
            disabled={updating}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-gray-400 transition-all font-bold"
          >
            → Đang xử lý
          </button>
        )}
        
        {status === OrderStatus.Processing && onUpdateStatus && (
          <button
            onClick={() => onUpdateStatus(OrderStatus.Delivered)}
            disabled={updating}
            className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:bg-gray-400 transition-all font-bold"
          >
            → Đã giao hàng
          </button>
        )}
        
        {onCancel && (
          <button
            onClick={onCancel}
            disabled={updating}
            className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all font-bold"
          >
            ✕ Hủy đơn hàng
          </button>
        )}
      </div>
    </div>
  );
}
