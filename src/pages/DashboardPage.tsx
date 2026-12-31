// src/pages/DashboardPage.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { decodeToken } from "../shared/utils/jwt";
import CreateUserModal from "../features/user/components/CreateUserModal";
import { DashboardLayout } from "../shared/components";
import { orderApi } from "../features/order/api/orderApi";
import { OrderStatus } from "../features/order/types/order";
import type { OrderListItem } from "../features/order/types/order";
import { notifyError } from "../shared/utils/notify";

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  completedOrders: number;
  cancelledOrders: number;
}

export default function DashboardPage() {
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem("accessToken");
  const role = token ? decodeToken(token).role : null;

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      
      // Fetch orders
      const orders = await orderApi.getAllOrders();
      
      // Calculate stats
      const totalRevenue = orders
        .filter(o => o.status === OrderStatus.Completed)
        .reduce((sum, o) => sum + o.totalAmount, 0);
      
      const pendingOrders = orders.filter(o => o.status === OrderStatus.Pending).length;
      const processingOrders = orders.filter(o => o.status === OrderStatus.Processing).length;
      const shippedOrders = orders.filter(o => o.status === OrderStatus.Shipped).length;
      const deliveredOrders = orders.filter(o => o.status === OrderStatus.Delivered).length;
      const completedOrders = orders.filter(o => o.status === OrderStatus.Completed).length;
      const cancelledOrders = orders.filter(o => o.status === OrderStatus.Cancelled).length;
      
      setStats({
        totalOrders: orders.length,
        totalRevenue,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        completedOrders,
        cancelledOrders,
      });
      
      // Get recent 5 orders
      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      notifyError(error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full border-8 border-blue-200 animate-pulse"></div>
              <div className="absolute inset-0 rounded-full border-8 border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            </div>
            <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Đang tải dữ liệu...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const getStatusColor = (status: number) => {
    switch (status) {
      case OrderStatus.Pending: return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case OrderStatus.Processing: return "bg-blue-100 text-blue-700 border-blue-300";
      case OrderStatus.Shipped: return "bg-purple-100 text-purple-700 border-purple-300";
      case OrderStatus.Delivered: return "bg-green-100 text-green-700 border-green-300";
      case OrderStatus.Completed: return "bg-gray-100 text-gray-700 border-gray-300";
      case OrderStatus.Cancelled: return "bg-red-100 text-red-700 border-red-300";
      default: return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case OrderStatus.Pending: return "Chờ xác nhận";
      case OrderStatus.Processing: return "Đang xử lý";
      case OrderStatus.Shipped: return "Đang giao";
      case OrderStatus.Delivered: return "Đã giao";
      case OrderStatus.Completed: return "Hoàn thành";
      case OrderStatus.Cancelled: return "Đã hủy";
      default: return "Không xác định";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-[1600px]">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-black mb-2">
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Welcome Back
              </span>
            </h1>
            <p className="text-xl text-gray-600">
              Xin chào <span className="font-bold text-gray-900">{role}</span>, đây là tổng quan hệ thống của bạn
            </p>
          </div>
          {role === "Admin" && (
            <button
              onClick={() => setShowCreateUser(true)}
              className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center gap-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span>Tạo Staff</span>
              </div>
            </button>
          )}
        </div>

        {/* Main Stats Grid - 2 Large Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Total Orders Card */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 p-8 shadow-2xl transition-all hover:shadow-blue-500/50 hover:scale-[1.02]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 group-hover:scale-150 transition-transform duration-700"></div>
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-blue-100 text-sm font-semibold uppercase tracking-wider mb-2">Tổng đơn hàng</p>
                  <h2 className="text-7xl font-black text-white">{stats?.totalOrders || 0}</h2>
                </div>
                <div className="bg-white/20 backdrop-blur-md p-5 rounded-2xl">
                  <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
              </div>
              <div className="flex items-center gap-2 text-blue-100">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">Tất cả trạng thái</span>
              </div>
            </div>
          </div>

          {/* Total Revenue Card */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-600 p-8 shadow-2xl transition-all hover:shadow-orange-500/50 hover:scale-[1.02]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 group-hover:scale-150 transition-transform duration-700"></div>
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-orange-100 text-sm font-semibold uppercase tracking-wider mb-2">Tổng doanh thu</p>
                  <h2 className="text-5xl font-black text-white">{formatPrice(stats?.totalRevenue || 0)}</h2>
                </div>
                <div className="bg-white/20 backdrop-blur-md p-5 rounded-2xl">
                  <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="flex items-center gap-2 text-orange-100">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">Đơn hàng hoàn thành</span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Status Grid - 6 Cards */}
        <div>
          <h2 className="text-3xl font-black text-gray-900 mb-6 flex items-center gap-3">
            <div className="w-2 h-10 bg-gradient-to-b from-blue-600 to-purple-600 rounded-full"></div>
            Phân tích trạng thái đơn hàng
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {[
              { status: OrderStatus.Pending, count: stats?.pendingOrders || 0, color: "from-yellow-400 to-orange-400", icon: "⏳" },
              { status: OrderStatus.Processing, count: stats?.processingOrders || 0, color: "from-blue-400 to-cyan-400", icon: "⚙️" },
              { status: OrderStatus.Shipped, count: stats?.shippedOrders || 0, color: "from-purple-400 to-pink-400", icon: "🚚" },
              { status: OrderStatus.Delivered, count: stats?.deliveredOrders || 0, color: "from-green-400 to-emerald-400", icon: "📦" },
              { status: OrderStatus.Completed, count: stats?.completedOrders || 0, color: "from-gray-400 to-slate-400", icon: "✅" },
              { status: OrderStatus.Cancelled, count: stats?.cancelledOrders || 0, color: "from-red-400 to-rose-400", icon: "❌" },
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => navigate(`/orders-management?status=${item.status}`)}
                className="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 border-2 border-gray-100 hover:border-gray-200"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                <div className="relative">
                  <div className="text-5xl mb-3 group-hover:scale-125 transition-transform duration-300">{item.icon}</div>
                  <p className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">{getStatusText(item.status)}</p>
                  <p className="text-4xl font-black text-gray-900">{item.count}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Section - Recent Orders & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Orders - Takes 2 columns */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-8 border-2 border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                <div className="w-2 h-8 bg-gradient-to-b from-blue-600 to-purple-600 rounded-full"></div>
                Đơn hàng gần đây
              </h3>
              <button
                onClick={() => navigate("/orders-management")}
                className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-2 hover:gap-3 transition-all"
              >
                <span>Xem tất cả</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <div
                    key={order.orderId}
                    onClick={() => navigate(`/orders-management`)}
                    className="group flex items-center justify-between p-5 bg-gradient-to-r from-gray-50 to-blue-50 hover:from-blue-50 hover:to-purple-50 rounded-2xl cursor-pointer transition-all hover:shadow-lg border-2 border-transparent hover:border-blue-200"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                        #{order.orderId.substring(0, 6)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-lg">Đơn hàng #{order.orderId.substring(0, 8)}</p>
                        <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString("vi-VN")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                      <p className="text-lg font-black text-gray-900">{formatPrice(order.totalAmount)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <svg className="w-20 h-20 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p className="text-xl font-bold">Chưa có đơn hàng nào</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl shadow-xl p-8 text-white">
            <h3 className="text-2xl font-black mb-6">Truy cập nhanh</h3>
            <div className="space-y-3">
              {[
                { icon: "🛒", label: "Quản lý đơn hàng", path: "/orders-management" },
                { icon: "📦", label: "Quản lý sản phẩm", path: "/products-management" },
                { icon: "📂", label: "Quản lý danh mục", path: "/categories-management" },
                { icon: "👥", label: "Quản lý người dùng", path: "/users-management" },
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => navigate(item.path)}
                  className="w-full group flex items-center gap-4 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl transition-all hover:scale-105 border-2 border-white/20 hover:border-white/40"
                >
                  <div className="text-4xl group-hover:scale-110 transition-transform">{item.icon}</div>
                  <span className="font-bold text-lg">{item.label}</span>
                  <svg className="w-5 h-5 ml-auto group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showCreateUser && (
        <CreateUserModal 
          isOpen={showCreateUser}
          onClose={() => setShowCreateUser(false)}
          onSuccess={() => {
            setShowCreateUser(false);
            fetchDashboardStats();
          }}
        />
      )}
    </DashboardLayout>
  );
}
