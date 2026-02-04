import { useNavigate } from "react-router-dom";
import type { CartItem } from "../types/cart";

interface OrderSummaryProps {
  selectedItems: CartItem[];
  selectedTotal: number;
  onContinueShopping?: () => void;
  onCheckout?: () => void;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
};

export default function OrderSummary({
  selectedItems,
  selectedTotal,
  onContinueShopping,
  onCheckout,
}: OrderSummaryProps) {
  const navigate = useNavigate();

  const handleContinue = () => {
    if (onContinueShopping) {
      onContinueShopping();
    } else {
      navigate("/");
    }
  };

  const handleCheckout = () => {
    if (onCheckout) {
      onCheckout();
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 sticky top-20 border border-gray-100">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
        Tóm tắt đơn hàng
      </h2>

      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-gray-600">
          <span>Sản phẩm đã chọn:</span>
          <span className="font-semibold">{selectedItems.length}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Tạm tính:</span>
          <span className="font-semibold">
            {formatPrice(selectedTotal)}
          </span>
        </div>
        <div className="border-t pt-3 flex justify-between text-lg font-bold text-gray-900">
          <span>Tổng cộng:</span>
          <span className="text-blue-600">
            {formatPrice(selectedTotal)}
          </span>
        </div>
      </div>

      <button
        disabled={selectedItems.length === 0}
        onClick={handleCheckout}
        className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-400 transform hover:scale-105 active:scale-95 text-lg"
      >
        Thanh toán ({selectedItems.length})
      </button>

      <button
        onClick={handleContinue}
        className="w-full mt-4 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all border-2 border-gray-200 hover:border-gray-300 transform hover:scale-105 active:scale-95"
      >
        Tiếp tục mua sắm
      </button>
    </div>
  );
}
