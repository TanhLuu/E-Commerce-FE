import { useNavigate } from "react-router-dom";
import { orderApi } from "../api/orderApi";
import { OrderStatus, type OrderListItem } from "../types/order";
import {
  getOrderStatusColor,
  formatPrice,
  formatDate,
  getOrderStatusText,
} from "../utils/orderHelpers";
import { notifyError } from "../../../shared/utils/notify";

interface OrderListProps {
  orders: OrderListItem[];
  onOrderCancelled?: () => void;
}

export default function OrderList({
  orders,
  onOrderCancelled,
}: OrderListProps) {
  const navigate = useNavigate();

  const handleCancelOrder = async (e: React.MouseEvent, orderId: string) => {
    e.stopPropagation();

    if (!confirm("Ban co chac muon huy don hang nay?")) return;

    try {
      await orderApi.cancelOrder(orderId);
      onOrderCancelled?.();
    } catch (error) {
      notifyError(error);
    }
  };

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div
          key={order.orderId}
          onClick={() => navigate(`/orders/${order.orderId}`)}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all p-6 border border-gray-100 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  Don hang #{order.orderId.slice(0, 8)}
                </h3>
                <span
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold border-2 ${getOrderStatusColor(
                    order.status
                  )}`}
                >
                  {getOrderStatusText(order.status)}
                </span>
              </div>
              <p className="text-gray-600">{formatDate(order.createdAt)}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-600 mb-1">Tong tien</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {formatPrice(order.totalAmount)}
                </p>
              </div>
              {order.status === OrderStatus.Pending && (
                <button
                  onClick={(e) => handleCancelOrder(e, order.orderId)}
                  className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                >
                  Huy don
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
