import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { decodeToken } from "../../../shared/utils/jwt";
import { useCart } from "../hooks/useCart";
import CartItemCard from "../components/CartItemCard";
import EmptyCart from "../components/EmptyCart";
import OrderSummary from "../components/OrderSummary";
import CheckoutModal from "../../order/components/CheckoutModal";

export default function CartPage() {
  const navigate = useNavigate();
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const customerId = user?.sub;

  const {
    cart,
    loading,
    updateQuantity,
    removeItem,
    toggleSelection,
    selectedItems,
    selectedTotal,
    refetch,
  } = useCart(customerId);

  useEffect(() => {
    if (!customerId) {
      navigate("/login");
    }
  }, [customerId, navigate]);

  const handleCheckoutSuccess = () => {
    refetch();
    navigate("/orders");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="group mb-6 flex items-center gap-2 px-5 py-2.5 bg-white/80 backdrop-blur-sm hover:bg-white rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 hover:border-blue-300"
        >
          <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="font-semibold text-gray-700 group-hover:text-blue-600 transition-colors">Quay lại</span>
        </button>

        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Giỏ hàng của bạn
          </h1>
          <p className="text-gray-600 mt-3 text-lg flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-sm font-bold">
              {cart?.items.length || 0}
            </span>
            <span>sản phẩm trong giỏ</span>
          </p>
        </div>

        {/* Empty State */}
        {isEmpty ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <CartItemCard
                  key={item.cartItemId}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                  onToggleSelection={toggleSelection}
                />
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <OrderSummary
                selectedItems={selectedItems}
                selectedTotal={selectedTotal}
                onCheckout={() => setIsCheckoutModalOpen(true)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        onSuccess={handleCheckoutSuccess}
        selectedTotal={selectedTotal}
      />
    </div>
  );
}
