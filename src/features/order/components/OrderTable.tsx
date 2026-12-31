import { useNavigate } from "react-router-dom";
import { orderApi } from "../api/orderApi";
import { OrderStatus, type OrderListItem } from "../types/order";
import { getOrderStatusText, getOrderStatusColor, formatPrice, formatDate } from "../utils/orderHelpers";
import { notifyError } from "../../../shared/utils/notify";

interface OrderTableProps {
  orders: OrderListItem[];
  onOrderUpdated?: () => void;
}

export default function OrderTable({ orders, onOrderUpdated }: OrderTableProps) {
  const navigate = useNavigate();

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    switch (currentStatus) {
      case OrderStatus.Pending:
        return OrderStatus.Processing;
      case OrderStatus.Processing:
        return OrderStatus.Shipped;
      case OrderStatus.Shipped:
        return OrderStatus.Delivered;
      default:
        return null;
    }
  };

  const handleMoveToNextStatus = async (orderId: string, currentStatus: OrderStatus) => {
    const nextStatus = getNextStatus(currentStatus);
    
    if (!nextStatus) {
      return;
    }

    try {
      await orderApi.updateOrderStatus(orderId, nextStatus);
      onOrderUpdated?.();
    } catch (error) {
      notifyError(error);
    }
  };

  const handleCancelOrder = async (orderId: string, currentStatus: OrderStatus) => {
    if (currentStatus === OrderStatus.Delivered || currentStatus === OrderStatus.Completed) {
      return;
    }

    if (currentStatus === OrderStatus.Cancelled) {
      return;
    }

    if (!confirm("Bạn có chắc chắn muốn hủy đơn hàng này?")) return;

    try {
      await orderApi.cancelOrderByAdmin(orderId);
      onOrderUpdated?.();
    } catch (error) {
      notifyError(error);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <tr>
              <th className="px-6 py-4 text-left font-bold">Mã đơn</th>
              <th className="px-6 py-4 text-left font-bold">Ngày đặt</th>
              <th className="px-6 py-4 text-left font-bold">Trạng thái</th>
              <th className="px-6 py-4 text-right font-bold">Tổng tiền</th>
              <th className="px-6 py-4 text-center font-bold">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {orders.map((order) => (
              <tr 
                key={order.orderId} 
                onClick={() => navigate(`/orders/${order.orderId}`, { state: { from: '/orders-management' } })}
                className="hover:bg-blue-50/50 transition-colors cursor-pointer"
              >
                <td className="px-6 py-4 font-mono text-sm">#{order.orderId.slice(0, 8)}</td>
                <td className="px-6 py-4 text-gray-700">{formatDate(order.createdAt)}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-semibold border-2 inline-block ${getOrderStatusColor(order.status)}`}>
                    {getOrderStatusText(order.status)}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-bold text-gray-900">
                  {formatPrice(order.totalAmount)}
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex gap-2 justify-center" onClick={(e) => e.stopPropagation()}>
                    {order.status !== OrderStatus.Delivered && 
                     order.status !== OrderStatus.Completed && 
                     order.status !== OrderStatus.Cancelled && (
                      <button
                        onClick={() => handleMoveToNextStatus(order.orderId, order.status)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-medium transform hover:scale-105 transition-all"
                      >
                        Chuyển trạng thái
                      </button>
                    )}
                    
                    {order.status === OrderStatus.Pending && (
                      <button
                        onClick={() => handleCancelOrder(order.orderId, order.status)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transform hover:scale-105 transition-all"
                      >
                        Hủy đơn
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
