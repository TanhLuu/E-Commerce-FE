// src/features/product/components/ProductImageManager.tsx
import { useState, useEffect, useCallback } from "react";
import { productImageApi } from "../api/productImageApi";
import type { ProductImage } from "../types/productImage";
import { notifyError } from "../../../shared/utils/notify";

interface ProductImageManagerProps {
  productId: string;
  readOnly?: boolean; // For customer/guest view
}

export default function ProductImageManager({ productId, readOnly = false }: ProductImageManagerProps) {
  const [images, setImages] = useState<ProductImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [setAsPrimary, setSetAsPrimary] = useState(false);

  const fetchImages = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productImageApi.getByProductId(productId);
      setImages(data);
    } catch (error) {
      notifyError(error);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);


  const handleAddImage = async () => {
    if (!newImageUrl.trim()) {
      return;
    }

    try {
      setUploading(true);
      await productImageApi.create({
        productId,
        imageUrl: newImageUrl,
        isPrimary: setAsPrimary,
      });
      setNewImageUrl("");
      setSetAsPrimary(false);
      fetchImages();
    } catch (error) {
      notifyError(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa hình ảnh này?")) {
      return;
    }

    try {
      await productImageApi.delete(imageId);
      fetchImages();
    } catch (error) {
      notifyError(error);
    }
  };

  const handleSetPrimary = async (imageId: string, currentPrimary: boolean) => {
    if (currentPrimary) {
      return;
    }

    try {
      await productImageApi.updatePrimary(imageId, true);
      fetchImages();
    } catch (error) {
      notifyError(error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600"></div>
        <p className="mt-4 text-gray-600">Đang tải hình ảnh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">
          Hình ảnh sản phẩm
          <span className="ml-3 text-lg text-gray-500">({images.length})</span>
        </h3>
      </div>

      {/* Add Image Form - Admin/Staff only */}
      {!readOnly && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-blue-200">
          <h4 className="font-bold text-gray-900 mb-4 text-lg">Thêm hình ảnh mới</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                URL hình ảnh *
              </label>
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="setPrimary"
                checked={setAsPrimary}
                onChange={(e) => setSetAsPrimary(e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <label htmlFor="setPrimary" className="font-medium text-gray-700 cursor-pointer">
                Đặt làm ảnh chính
              </label>
            </div>
            <button
              onClick={handleAddImage}
              disabled={uploading}
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? "Đang thêm..." : "➕ Thêm hình ảnh"}
            </button>
          </div>
        </div>
      )}

      {/* Images Grid */}
      {images.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
          <div className="text-6xl mb-4">🖼️</div>
          <p className="text-xl font-bold text-gray-900 mb-2">Chưa có hình ảnh nào</p>
          <p className="text-gray-600">
            {readOnly ? "Sản phẩm này chưa có hình ảnh" : "Thêm hình ảnh đầu tiên cho sản phẩm"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {images.map((image) => (
            <div
              key={image.id}
              className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden border-2 border-gray-100"
            >
              {/* Primary Badge */}
              {image.isPrimary && (
                <div className="absolute top-3 left-3 z-10">
                  <span className="px-3 py-1.5 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
                    <span>⭐</span>
                    <span>Ảnh chính</span>
                  </span>
                </div>
              )}

              {/* Image */}
              <div className="aspect-square overflow-hidden bg-gray-100">
                <img
                  src={image.imageUrl}
                  alt="Product"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/300?text=Image+Error";
                  }}
                />
              </div>

              {/* Actions - Admin/Staff only */}
              {!readOnly && (
                <div className="p-3 space-y-2">
                  {!image.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(image.id, image.isPrimary)}
                      className="w-full px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <span>⭐</span>
                      <span>Đặt làm ảnh chính</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <span>🗑️</span>
                    <span>Xóa</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
