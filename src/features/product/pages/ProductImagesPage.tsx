// src/features/product/pages/ProductImagesPage.tsx
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "../../../shared/components";
import ProductImageManager from "../components/ProductImageManager";
import axiosAuth from "../../../shared/api/axiosAuth";
import { notifyError } from "../../../shared/utils/notify";

export default function ProductImagesPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [productName, setProductName] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchProductInfo = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axiosAuth.get(`/products/${productId}`);
      setProductName(response.data.name);
    } catch (error) {
      notifyError(error);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (productId) {
      fetchProductInfo();
    }
  }, [productId, fetchProductInfo]);


  if (!productId) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <p className="text-red-600 text-xl font-bold">Product ID không hợp lệ</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/products-management")}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-xl transition-all font-semibold"
          >
            ← Quay lại
          </button>
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Quản lý hình ảnh
            </h1>
            {loading ? (
              <p className="text-gray-600 mt-2">Đang tải...</p>
            ) : (
              <p className="text-gray-600 mt-2 text-lg">
                Sản phẩm: <span className="font-bold text-gray-900">{productName}</span>
              </p>
            )}
          </div>
        </div>

        {/* Image Manager */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-gray-100">
          <ProductImageManager productId={productId} readOnly={false} />
        </div>
      </div>
    </DashboardLayout>
  );
}
