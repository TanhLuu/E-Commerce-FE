import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { usePaymentVerification, useCountdownRedirect } from "../hooks";
import { PaymentResultLayout } from "../components";

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [countdown, setCountdown] = useState(5);

  const orderCode = searchParams.get("orderCode");
  const { orderId, loading, verified, error } = usePaymentVerification(false);

  useCountdownRedirect({
    enabled: !loading,
    initialCount: 5,
    redirectPath: "/orders",
    onCountdownChange: setCountdown,
  });

  return (
    <PaymentResultLayout
      loading={loading}
      error={error}
      onReturnClick={() => navigate("/orders")}
      returnButtonText="Xem đơn hàng"
      loadingText="Đang xác nhận thanh toán..."
      gradientClass="from-green-50 via-emerald-50 to-teal-50"
    >
      <div className="bg-white rounded-3xl shadow-2xl p-12 text-center border border-gray-200">
              {/* Success Icon */}
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 blur-3xl opacity-30 animate-pulse"></div>
                <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-2xl">
                  <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

              {/* Success Message */}
              <h1 className="text-4xl font-black text-gray-900 mb-4">
                Thanh toán thành công! 🎉
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Đơn hàng của bạn đã được xác nhận và đang được xử lý
              </p>

              {/* Order Info */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 mb-8 border border-green-200">
                {orderId && (
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-green-200">
                    <span className="text-gray-600 font-semibold">Mã đơn hàng:</span>
                    <span className="text-gray-900 font-bold font-mono">{orderId.slice(0, 8)}</span>
                  </div>
                )}
                {orderCode && (
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-green-200">
                    <span className="text-gray-600 font-semibold">Mã thanh toán:</span>
                    <span className="text-gray-900 font-bold font-mono">{orderCode}</span>
                  </div>
                )}
                {verified && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 font-semibold">Trạng thái:</span>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                      Đã xác thực qua PayOS
                    </span>
                  </div>
                )}
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                    <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Đã xác nhận</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                    <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                      <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Đang xử lý</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-2">
                    <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Chuẩn bị giao</span>
                </div>
              </div>

              {/* Countdown */}
              <div className="mb-6">
                <p className="text-gray-500 text-sm">
                  Tự động chuyển đến trang đơn hàng sau{" "}
                  <span className="font-bold text-green-600">{countdown}</span> giây
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => navigate("/orders")}
                  className="flex-1 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all font-bold shadow-lg hover:shadow-xl"
                >
                  Xem đơn hàng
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
