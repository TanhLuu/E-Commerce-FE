import { useNavigate } from "react-router-dom";

interface EmptyCartProps {
  onContinueShopping?: () => void;
}

export default function EmptyCart({ onContinueShopping }: EmptyCartProps) {
  const navigate = useNavigate();

  const handleContinue = () => {
    if (onContinueShopping) {
      onContinueShopping();
    } else {
      navigate("/");
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-16 text-center border border-gray-100 animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <svg
          className="mx-auto h-32 w-32 text-gray-300 relative z-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      </div>
      <h2 className="mt-6 text-2xl font-bold text-gray-900">
        Giỏ hàng trống
      </h2>
      <p className="mt-3 text-gray-600 text-lg">
        Hãy thêm sản phẩm vào giỏ hàng để bắt đầu mua sắm
      </p>
      <button
        onClick={handleContinue}
        className="mt-8 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-semibold text-lg transform hover:scale-105 active:scale-95"
      >
        Tiếp tục mua sắm
      </button>
    </div>
  );
}
