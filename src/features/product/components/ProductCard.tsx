// src/features/product/components/ProductCard.tsx
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import { cartApi } from "../../cart/api/cartApi";
import { decodeToken } from "../../../shared/utils/jwt";
import type { ProductCustomerList } from "../types/product";
import { useState } from "react";
import { useProductImages } from "../hooks/useProductImages";
import { notifyError } from "../../../shared/utils/notify";

interface ProductCardProps {
  product: ProductCustomerList;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [addingToCart, setAddingToCart] = useState(false);
  const [imageError, setImageError] = useState(false);
  const navigate = useNavigate();
  const { getPrimaryImageUrl, loading: imageLoading } = useProductImages(product.id);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation to product detail

    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login?mode=login");
      return;
    }

    const user = decodeToken(token);
    const customerId = user?.sub;

    if (!customerId) {
      navigate("/login?mode=login");
      return;
    }

    try {
      setAddingToCart(true);
      await cartApi.addToCart({
        productId: product.id,
        quantity: 1,
      });
      // Dispatch event để cập nhật cart count
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      notifyError(error);
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <div className="group bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden relative">
      <Link to={`/products/${product.id}`}>
        {/* Image */}
        <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden relative">
          {imageLoading ? (
            <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
            </div>
          ) : imageError || getPrimaryImageUrl().includes('placeholder') ? (
            <div className="w-full h-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
              <div className="text-center">
                <svg
                  className="w-24 h-24 mx-auto text-gray-400 mb-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-gray-500 text-sm font-medium">Chưa có hình ảnh</p>
              </div>
            </div>
          ) : (
            <img
              src={getPrimaryImageUrl()}
              alt={product.name}
              className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          )}
          
          {/* Add to Cart Button on Image */}
          <button
            onClick={handleAddToCart}
            disabled={addingToCart || product.stock === 0}
            className="absolute bottom-2 right-2 p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {addingToCart ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <ShoppingCartIcon className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Category Badge */}
          {product.categoryName && (
            <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded mb-2">
              {product.categoryName}
            </span>
          )}

          {/* Product Name */}
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
            {product.name}
          </h3>

          {/* Description */}
          {product.description && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
              {product.description}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-blue-600">
              {formatPrice(product.price)}
            </span>
            {product.stock !== undefined && (
              <span className={`text-sm ${product.stock > 0 ? "text-green-600" : "text-red-600"}`}>
                {product.stock > 0 ? `Còn ${product.stock}` : "Hết hàng"}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
