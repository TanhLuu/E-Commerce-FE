import { TrashIcon, PlusIcon, MinusIcon } from "@heroicons/react/24/outline";
import type { CartItem } from "../types/cart";
import { useProductImages } from "../../product/hooks/useProductImages";

interface CartItemCardProps {
  item: CartItem;
  onUpdateQuantity: (cartItemId: string, quantity: number) => void;
  onRemove: (cartItemId: string) => void;
  onToggleSelection: (cartItemId: string, isSelected: boolean) => void;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
};

export default function CartItemCard({
  item,
  onUpdateQuantity,
  onRemove,
  onToggleSelection,
}: CartItemCardProps) {
  const { getPrimaryImageUrl, loading: imageLoading } = useProductImages(item.productId);

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 flex items-center space-x-4 border border-gray-100 hover:border-blue-200 group">
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={item.isSelected}
        onChange={(e) => onToggleSelection(item.cartItemId, e.target.checked)}
        className="h-5 w-5 text-blue-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer transition-transform hover:scale-110"
      />

      {/* Product Image */}
      <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 shadow-md group-hover:shadow-lg transition-shadow bg-gray-100">
        {imageLoading ? (
          <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-200 border-t-blue-600"></div>
          </div>
        ) : (
          <img
            src={getPrimaryImageUrl()}
            alt={item.productName}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://via.placeholder.com/96?text=No+Image";
            }}
          />
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
          {item.productName}
        </h3>
        <p className="text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text font-bold mt-2 text-lg">
          {formatPrice(item.price)}
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center space-x-2 bg-gray-50 rounded-xl p-2">
        <button
          onClick={() => onUpdateQuantity(item.cartItemId, item.quantity - 1)}
          disabled={item.quantity <= 1}
          className="p-2 rounded-lg bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md active:scale-95"
        >
          <MinusIcon className="h-4 w-4 text-gray-700" />
        </button>
        <span className="text-lg font-bold w-12 text-center text-gray-900">
          {item.quantity}
        </span>
        <button
          onClick={() => onUpdateQuantity(item.cartItemId, item.quantity + 1)}
          className="p-2 rounded-lg bg-white border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all shadow-sm hover:shadow-md active:scale-95"
        >
          <PlusIcon className="h-4 w-4 text-gray-700" />
        </button>
      </div>

      {/* Total Price */}
      <div className="text-right">
        <p className="text-sm text-gray-500 font-medium">Tổng</p>
        <p className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          {formatPrice(item.total)}
        </p>
      </div>

      {/* Remove Button */}
      <button
        onClick={() => onRemove(item.cartItemId)}
        className="p-2.5 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all hover:scale-110 active:scale-95 shadow-sm hover:shadow-md"
        title="Xóa sản phẩm"
      >
        <TrashIcon className="h-5 w-5" />
      </button>
    </div>
  );
}
