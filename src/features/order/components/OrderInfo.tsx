import type { OrderDetail, AdminOrderDetail } from "../types/order";
import { formatPrice, formatDate } from "../utils/orderHelpers";

interface OrderInfoProps {
  order: OrderDetail | AdminOrderDetail;
  showCustomerInfo?: boolean;
}

export default function OrderInfo({ order, showCustomerInfo = false }: OrderInfoProps) {
  const isAdminOrder = 'customerName' in order;

  return (
    <div className="space-y-6">
      {/* Customer Info - Admin Only */}
      {showCustomerInfo && isAdminOrder && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
          <h3 className="font-bold text-gray-900 mb-3 text-lg">Thông tin khách hàng</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600 text-sm">Tên khách hàng</p>
              <p className="text-gray-900 font-semibold">{order.customerName}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Email</p>
              <p className="text-gray-900 font-semibold">{order.customerEmail}</p>
            </div>
          </div>
        </div>
      )}

      {/* Shipping Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
          <h3 className="font-bold text-gray-900 mb-3 text-lg">Địa chỉ giao hàng</h3>
          <p className="text-gray-700">{order.address}</p>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
          <h3 className="font-bold text-gray-900 mb-3 text-lg">Số điện thoại</h3>
          <p className="text-gray-700">{order.phoneNumber}</p>
        </div>
      </div>

      {/* Order Items */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">Sản phẩm</h3>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.orderItemId ?? item.id ?? item.productId} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{item.productName}</p>
                <p className="text-gray-600 text-sm">
                  {formatPrice(item.price)} x {item.quantity}
                </p>
              </div>
              <p className="font-bold text-gray-900 text-lg">{formatPrice(item.total)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Info - Admin Only */}
      {showCustomerInfo && isAdminOrder && order.payments.length > 0 && (
        <div className="border-t-2 border-gray-200 pt-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Thông tin thanh toán</h3>
          <div className="space-y-3">
            {order.payments.map((payment) => (
              <div key={payment.paymentId} className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6 border border-purple-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 text-sm">Payment ID</p>
                    <p className="font-mono text-sm font-semibold text-gray-900">{payment.paymentId.slice(0, 13)}...</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Phương thức</p>
                    <p className="font-bold text-gray-900">{payment.method === 1 ? 'PayOS' : 'COD'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Trạng thái</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                      payment.status === 1 ? 'bg-green-100 text-green-700' : 
                      payment.status === 0 ? 'bg-yellow-100 text-yellow-700' : 
                      payment.status === 2 ? 'bg-red-100 text-red-700' : 
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {payment.status === 1 ? 'Đã thanh toán' : payment.status === 0 ? 'Chờ thanh toán' : payment.status === 2 ? 'Thất bại' : 'Đã hủy'}
                    </span>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Số tiền</p>
                    <p className="font-bold text-gray-900">{formatPrice(payment.amount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Order Code</p>
                    <p className="font-mono text-sm font-semibold text-gray-900">{payment.orderCode}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Ngày tạo</p>
                    <p className="text-gray-900">{formatDate(payment.createdAt)}</p>
                  </div>
                  {payment.paidAt && (
                    <div className="col-span-2">
                      <p className="text-gray-600 text-sm">Ngày thanh toán</p>
                      <p className="text-gray-900">{formatDate(payment.paidAt)}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
