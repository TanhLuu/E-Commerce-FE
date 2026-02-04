import { useSearchParams } from "react-router-dom";
import { DashboardLayout } from "../../../shared/components";
import { useOrders } from "../hooks";
import { OrderStatusFilter, OrderTable } from "../components";
import type { OrderStatus } from "../types/order";

export default function OrderManagementPage() {
  const [searchParams] = useSearchParams();
  const initialStatus = searchParams.get("status");
  
  const { orders, filteredOrders, loading, filteredStatus, setFilteredStatus, refetch } = useOrders({
    isAdmin: true,
    initialStatus: initialStatus ? (Number(initialStatus) as OrderStatus) : "all",
  });

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-blue-600"></div>
          <p className="mt-6 text-gray-600 text-lg">Đang tải...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Quản lý đơn hàng
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              Hiển thị: <span className="font-bold">{filteredOrders.length}</span> / {orders.length} đơn hàng
            </p>
          </div>
          <OrderStatusFilter
            value={filteredStatus}
            onChange={setFilteredStatus}
            totalCount={orders.length}
            filteredCount={filteredOrders.length}
          />
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-16 text-center border border-gray-100">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">{orders.length === 0 ? "Chưa có đơn hàng nào" : "Không tìm thấy đơn hàng"}</h2>
            <p className="text-gray-600 text-lg">{orders.length === 0 ? "Chưa có khách hàng nào đặt hàng" : "Không có đơn hàng nào với trạng thái này"}</p>
          </div>
        ) : (
          <OrderTable orders={filteredOrders} onOrderUpdated={refetch} />
        )}
      </div>
    </DashboardLayout>
  );
}
