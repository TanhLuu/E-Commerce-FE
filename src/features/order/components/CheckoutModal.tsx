import { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { orderApi } from "../api/orderApi";
import { paymentApi } from "../../payment/api/paymentApi";
import type { CheckoutRequest, PaymentMethod } from "../types/order";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  selectedTotal: number;
}

export default function CheckoutModal({ isOpen, onClose, onSuccess, selectedTotal }: CheckoutModalProps) {
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(2); // COD mặc định (2)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!address.trim() || !phoneNumber.trim()) {
      return;
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      return;
    }

    setError("");
    try {
      setLoading(true);
      const data: CheckoutRequest = { address, phoneNumber, paymentMethod };
      
      const response = await orderApi.checkout(data);
      
      if (!response || !response.orderId) {
        return;
      }
      
      // Nếu chọn PayOS → Tạo payment và redirect
      if (paymentMethod === 1) { // PayOS = 1
        
        try {
          const paymentResponse = await paymentApi.createPayOSPayment(response.orderId);
          
          if (!paymentResponse || !paymentResponse.checkoutUrl) {
            setError("Không nhận được link thanh toán từ PayOS. Vui lòng thử lại.");
            return;
          }
          
          // Redirect tới trang thanh toán PayOS (tránh popup blocker khi dùng window.open)
          window.location.href = paymentResponse.checkoutUrl;
          onClose();
        } catch (paymentError: any) {
          setError(
            paymentError?.response?.data?.message ||
            "Tạo thanh toán PayOS thất bại. Vui lòng thử lại."
          );
        }
      } else {
        // COD → Đóng modal và thông báo thành công
        setAddress("");
        setPhoneNumber("");
        setPaymentMethod(2); // Reset về COD
        onSuccess();
        onClose();
      }
    } catch (error: any) {
      setError(
        error?.response?.data?.message ||
        "Đặt hàng thất bại. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl w-full max-w-md p-8 relative border border-gray-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-2 transition-all"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>

        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
          Xác nhận đặt hàng
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-700 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">
              Địa chỉ giao hàng <span className="text-red-500">*</span>
            </label>
            <textarea
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
              placeholder="Nhập địa chỉ giao hàng"
              required
            />
          </div>

          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-semibold text-gray-700 mb-2">
              Số điện thoại <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="phoneNumber"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              placeholder="Nhập số điện thoại (10 chữ số)"
              pattern="\d{10}"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Phương thức thanh toán <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod(2)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  paymentMethod === 2
                    ? "border-blue-600 bg-blue-50 shadow-lg"
                    : "border-gray-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 2 ? "border-blue-600" : "border-gray-300"
                  }`}>
                    {paymentMethod === 2 && (
                      <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">COD</div>
                    <div className="text-xs text-gray-500">Thanh toán khi nhận hàng</div>
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod(1)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  paymentMethod === 1
                    ? "border-purple-600 bg-purple-50 shadow-lg"
                    : "border-gray-200 bg-white hover:border-purple-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 1 ? "border-purple-600" : "border-gray-300"
                  }`}>
                    {paymentMethod === 1 && (
                      <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">PayOS</div>
                    <div className="text-xs text-gray-500">Thanh toán online</div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-700">Tổng thanh toán:</span>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedTotal)}
              </span>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all font-medium border-2 border-gray-200"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transform hover:scale-105 active:scale-95"
            >
              {loading ? "Đang xử lý..." : "Đặt hàng"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
