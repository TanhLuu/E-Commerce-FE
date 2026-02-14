import { useNavigate } from "react-router-dom";
import Header from "../../../shared/components/layout/Header";
import Footer from "../../../shared/components/layout/Footer";
import { useOrders } from "../hooks";
import { OrderStatusFilter, OrderList } from "../components";

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const { orders, filteredOrders, loading, filteredStatus, setFilteredStatus, refetch } = useOrders();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Đơn hàng của tôi
                </h1>
                <p className="text-gray-600 mt-3 text-lg">
                  Hiển thị: <span className="font-bold">{filteredOrders.length}</span> / {orders.length} đơn hàng
                </p>
              </div>
              {orders.length > 0 && (
                <OrderStatusFilter
                  value={filteredStatus}
                  onChange={setFilteredStatus}
                  totalCount={orders.length}
                  filteredCount={filteredOrders.length}
                />
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-blue-600"></div>
              <p className="mt-6 text-gray-600 text-lg">Đang tải...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-16 text-center border border-gray-100">
              <div className="text-6xl mb-4">📦</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">{orders.length === 0 ? "Chưa có đơn hàng nào" : "Không tìm thấy đơn hàng"}</h2>
              <p className="text-gray-600 text-lg mb-8">{orders.length === 0 ? "Bạn chưa đặt đơn hàng nào" : "Không có đơn hàng nào với trạng thái này"}</p>
              {orders.length === 0 && (
                <button
                  onClick={() => navigate("/")}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-semibold text-lg transform hover:scale-105"
                >
                  Mua sắm ngay
                </button>
              )}
            </div>
          ) : (
            <OrderList
              orders={filteredOrders}
              onOrderCancelled={refetch}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
