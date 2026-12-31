import { useParams, useNavigate, useLocation } from "react-router-dom";
import { getOrderStatusText, getOrderStatusColor, formatPrice, formatDate } from "../utils/orderHelpers";
import Header from "../../../shared/components/layout/Header";
import Footer from "../../../shared/components/layout/Footer";
import DashboardLayout from "../../../shared/components/layout/DashboardLayout";
import { decodeToken } from "../../../shared/utils/jwt";
import { useOrderDetail } from "../hooks";
import { OrderInfo, CustomerOrderActions, AdminOrderActions } from "../components";
import CustomerOrderReviews from "../../review/components/CustomerOrderReviews";

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  
  const fromPath = (location.state as { from?: string } | null)?.from || null;
  
  // Detect user role from localStorage token
  const token = localStorage.getItem("accessToken");
  const userRole = token ? decodeToken(token)?.role : null;
  const isAdminOrStaff = userRole === "Admin" || userRole === "Staff";

  const {
    order,
    loading,
    updatingStatus,
    completeOrder,
    cancelOrder,
    cancelOrderByAdmin,
    updateStatus,
  } = useOrderDetail({
    orderId,
    isAdmin: isAdminOrStaff,
  });

  if (loading) {
    const LoadingContent = (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-blue-600"></div>
          <p className="mt-6 text-gray-600 text-lg">Đang tải...</p>
        </div>
      </div>
    );

    if (isAdminOrStaff) {
      return <DashboardLayout>{LoadingContent}</DashboardLayout>;
    }

    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <main className="flex-1 flex items-center justify-center">{LoadingContent}</main>
        <Footer />
      </div>
    );
  }

  if (!order) return null;

  const orderContent = (
    <div className={isAdminOrStaff ? "" : "py-12"}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => {
            if (fromPath) {
              navigate(fromPath);
            } else {
              navigate(-1);
            }
          }}
          className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
        >
          ← Quay lại {fromPath === '/payments-management' ? 'quản lý thanh toán' : fromPath === '/orders-management' ? 'quản lý đơn hàng' : 'danh sách đơn hàng'}
        </button>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-gray-100">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Đơn hàng #{order.orderId.slice(0, 8)}
              </h1>
              <p className="text-gray-600">{formatDate(order.createdAt)}</p>
            </div>
            <span className={`px-6 py-2 rounded-full text-base font-bold border-2 ${getOrderStatusColor(order.status)}`}>
              {getOrderStatusText(order.status)}
            </span>
          </div>

          <OrderInfo order={order} showCustomerInfo={isAdminOrStaff} />

          {/* Customer Reviews */}
          {!isAdminOrStaff && <CustomerOrderReviews order={order} />}

          <div className="border-t-2 border-gray-200 pt-6">
            <div className="flex justify-between items-center mb-6">
              <span className="text-xl font-bold text-gray-900">Tổng cộng:</span>
              <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {formatPrice(order.totalAmount)}
              </span>
            </div>

            {/* Customer Actions */}
            {!isAdminOrStaff && (
              <CustomerOrderActions
                status={order.status}
                onComplete={completeOrder}
                onCancel={cancelOrder}
              />
            )}

            {/* Admin/Staff Actions */}
            {isAdminOrStaff && (
              <AdminOrderActions
                status={order.status}
                updating={updatingStatus}
                onUpdateStatus={updateStatus}
                onCancel={cancelOrderByAdmin}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Render with appropriate layout
  if (isAdminOrStaff) {
    return <DashboardLayout>{orderContent}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header />
      <main className="flex-1">{orderContent}</main>
      <Footer />
    </div>
  );
}
