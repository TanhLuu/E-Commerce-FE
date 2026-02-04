import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePaymentVerification, useCountdownRedirect } from "../hooks";
import { PaymentResultLayout } from "../components";

export default function PaymentCancelPage() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);

  const { orderId, loading, error } = usePaymentVerification(true);

  useCountdownRedirect({
    enabled: !loading,
    initialCount: 5,
    redirectPath: "/cart",
    onCountdownChange: setCountdown,
  });

  return (
    <PaymentResultLayout
      loading={loading}
      error={error}
      onReturnClick={() => navigate("/cart")}
      returnButtonText="Quay lại giỏ hàng"
      loadingText="Đang xử lý hủy thanh toán..."
      gradientClass="from-red-50 via-orange-50 to-yellow-50"
    >
      <div className="bg-white rounded-3xl shadow-2xl p-12 text-center border border-gray-200">
              {/* Cancel Icon */}
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-orange-500 blur-3xl opacity-30 animate-pulse"></div>
                <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-red-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl">
                  <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              </div>

              {/* Cancel Message */}
              <h1 className="text-4xl font-black text-gray-900 mb-4">
                Thanh toán đã bị hủy
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Đơn hàng của bạn đã bị hủy
              </p>

              {/* Order Info */}
              {orderId && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl p-6 mb-8 border border-red-200">
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-red-200">
                    <span className="text-gray-600 font-semibold">Mã đơn hàng:</span>
                    <span className="text-gray-900 font-bold font-mono">{orderId.slice(0, 8)}</span>
                  </div>
                </div>
              )}

              {/* Reasons */}
              <div className="text-left bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 mb-8 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-4">Có thể bạn muốn:</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Quay lại giỏ hàng để kiểm tra lại đơn hàng</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Chọn phương thức thanh toán khác (COD)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Tiếp tục mua sắm để tìm thêm sản phẩm</span>
                  </li>
                </ul>
              </div>

              {/* Countdown */}
              <div className="mb-6">
                <p className="text-gray-500 text-sm">
                  Tự động quay lại giỏ hàng sau{" "}
                  <span className="font-bold text-red-600">{countdown}</span> giây
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => navigate("/cart")}
                  className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-bold shadow-lg hover:shadow-xl"
                >
                  Quay lại giỏ hàng
                </button>
                <button
                  onClick={() => navigate("/")}
                  className="flex-1 py-4 bg-white text-gray-700 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-bold"
                >
                  Về trang chủ
                </button>
              </div>
            </div>
    </PaymentResultLayout>
  );
}
