// src/features/product/pages/ProductDetailPage.tsx
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import Header from "../../../shared/components/layout/Header";
import Footer from "../../../shared/components/layout/Footer";
import { productApi } from "../api/productApi";
import { cartApi } from "../../cart/api/cartApi";
import { decodeToken } from "../../../shared/utils/jwt";
import { useProductImages } from "../hooks/useProductImages";
import type { ProductCustomerList } from "../types/product";
import ProductReviews from "../../review/components/ProductReviews";
import { notifyError } from "../../../shared/utils/notify";

export default function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductCustomerList | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [chosenImage, setSelectedImage] = useState<string>("");

  const { images, getPrimaryImageUrl, loading: imagesLoading } = useProductImages(productId || "");
  const selectedImage = chosenImage || (images.length > 0 ? getPrimaryImageUrl() : "");

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productApi.getById(productId!);
      setProduct(data);
    } catch (error) {
      notifyError(error);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId, fetchProduct]);



  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const handleAddToCart = async () => {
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
        productId: productId!,
        quantity,
      });
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      notifyError(error);
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
            <p className="mt-6 text-gray-600 text-lg">Đang tải sản phẩm...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">😔</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Không tìm thấy sản phẩm</h2>
            <button
              onClick={() => navigate("/")}
              className="mt-6 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-semibold shadow-lg"
            >
              Về trang chủ
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <Header />

      <main className="flex-1 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="group mb-8 flex items-center gap-2 px-6 py-3 bg-white/80 backdrop-blur-sm hover:bg-white rounded-2xl shadow-md hover:shadow-xl transition-all border border-gray-200 hover:border-blue-300"
          >
            <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-semibold text-gray-700 group-hover:text-blue-600 transition-colors">Quay lại</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Left Column - Images (3 columns) */}
            <div className="lg:col-span-3 space-y-6">
              {/* Main Image */}
              <div className="group relative bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200/50 hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] transition-all duration-500">
                <div className="aspect-square bg-gradient-to-br from-white via-gray-50 to-blue-50 flex items-center justify-center relative">
                  {/* Decorative corners */}
                  <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-blue-500/30 rounded-tl-2xl"></div>
                  <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-purple-500/30 rounded-tr-2xl"></div>
                  <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-purple-500/30 rounded-bl-2xl"></div>
                  <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-blue-500/30 rounded-br-2xl"></div>
                  
                  {imagesLoading ? (
                    <div className="relative">
                      <div className="animate-spin rounded-full h-20 w-20 border-[6px] border-blue-200 border-t-blue-600"></div>
                      <div className="absolute inset-0 animate-ping rounded-full h-20 w-20 border-4 border-purple-300 opacity-30"></div>
                    </div>
                  ) : selectedImage && !selectedImage.includes('placeholder') ? (
                    <img
                      src={selectedImage}
                      alt={product.name}
                      className="w-full h-full object-contain p-12 group-hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getPrimaryImageUrl();
                      }}
                    />
                  ) : (
                    <div className="text-center">
                      <div className="relative inline-block">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 blur-2xl opacity-20 animate-pulse"></div>
                        <svg
                          className="relative w-40 h-40 mx-auto text-gray-300 mb-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <p className="text-gray-400 font-medium text-lg">Chưa có hình ảnh</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnail Images */}
              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-4">
                  {images.map((image) => (
                    <button
                      key={image.id}
                      onClick={() => setSelectedImage(image.imageUrl)}
                      className={`relative aspect-square bg-white rounded-2xl overflow-hidden border-3 transition-all duration-300 hover:scale-110 hover:shadow-2xl ${
                        selectedImage === image.imageUrl
                          ? "border-blue-600 shadow-xl ring-4 ring-blue-200"
                          : "border-gray-200 hover:border-blue-400"
                      }`}
                    >
                      <img
                        src={image.imageUrl}
                        alt="Thumbnail"
                        className="w-full h-full object-contain p-3"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://via.placeholder.com/100?text=?";
                        }}
                      />
                      {image.isPrimary && (
                        <div className="absolute top-1.5 right-1.5 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full p-1 shadow-lg">
                          <span className="text-xs">⭐</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column - Product Info (2 columns) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Category Badge */}
              {product.categoryName && (
                <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-full text-sm shadow-lg hover:shadow-xl transition-all">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                  </svg>
                  <span>{product.categoryName}</span>
                </div>
              )}

              {/* Product Name */}
              <h1 className="text-5xl font-black text-gray-900 leading-tight tracking-tight">
                {product.name}
              </h1>

              {/* Price Card */}
              <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-3xl p-8 shadow-2xl overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16"></div>
                <div className="relative">
                  <p className="text-blue-100 font-semibold mb-2 tracking-wide uppercase text-sm">Giá bán</p>
                  <p className="text-6xl font-black text-white mb-2">
                    {formatPrice(product.price)}
                  </p>
                  <div className="flex items-center gap-2 text-blue-100">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">Giá đã bao gồm VAT</span>
                  </div>
                </div>
              </div>

              {/* Stock Status */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-bold text-lg">Tình trạng kho:</span>
                  {product.stock > 0 ? (
                    <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-xl font-bold shadow-md">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Còn {product.stock} sản phẩm</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-xl font-bold shadow-md">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <span>Hết hàng</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-8 shadow-lg border border-gray-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-purple-600 rounded-full"></div>
                    <h3 className="text-xl font-black text-gray-900">Mô tả sản phẩm</h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed text-base">{product.description}</p>
                </div>
              )}

              {/* Quantity & Add to Cart */}
              <div className="sticky top-6 bg-white rounded-3xl p-8 shadow-2xl border-2 border-gray-100 space-y-6">
                <div>
                  <label className="block text-gray-900 font-bold mb-4 text-lg">Chọn số lượng</label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 rounded-2xl font-bold text-2xl transition-all shadow-md hover:shadow-xl active:scale-95"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-24 h-14 text-center text-2xl font-black border-2 border-gray-300 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 transition-all"
                      min="1"
                    />
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                      className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-bold text-2xl transition-all shadow-md hover:shadow-xl active:scale-95"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart || product.stock === 0}
                  className="group relative w-full py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-2xl hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all font-black text-xl shadow-2xl hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-4 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                  {addingToCart ? (
                    <>
                      <div className="animate-spin rounded-full h-7 w-7 border-4 border-white border-t-transparent"></div>
                      <span className="relative">Đang thêm...</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCartIcon className="h-7 w-7 relative" />
                      <span className="relative">Thêm vào giỏ hàng</span>
                    </>
                  )}
                </button>

                {/* Trust Badges */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t-2 border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-semibold">Giao hàng nhanh</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-semibold">Chính hãng 100%</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                      <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                    </svg>
                    <span className="font-semibold">Miễn phí vận chuyển</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-5 h-5 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                      <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-semibold">Đổi trả 30 ngày</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {productId && <ProductReviews productId={productId} />}

        </div>
      </main>

      <Footer />
    </div>
  );
}
