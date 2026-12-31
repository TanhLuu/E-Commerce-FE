// src/features/product/components/ProductModal.tsx
import { useState, useEffect } from "react";
import type { ProductAdminList, CreateProductRequest } from "../types/product";
import { useEffect as useEffectCategory, useState as useStateCategory } from "react";
import { categoryApi } from "../../category/api/categoryApi";
import { productApi } from "../api/productApi";
import { formatDateTime } from "../../../shared/utils/format";
import type { Category } from "../../category/types/category";
import { getErrorMessage } from "../../../shared/utils/errors";
import { notifyError } from "../../../shared/utils/notify";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProductRequest) => Promise<void>;
  product?: ProductAdminList | null;
}

export default function ProductModal({ isOpen, onClose, onSubmit, product }: ProductModalProps) {
    const [categories, setCategories] = useStateCategory<Category[]>([]);
    const [catLoading, setCatLoading] = useStateCategory(true);
    const [catError, setCatError] = useStateCategory("");

    useEffectCategory(() => {
      if (!isOpen) return;
      setCatLoading(true);
      categoryApi.getActive()
        .then(setCategories)
        .catch(() => setCatError("Không thể tải danh mục"))
        .finally(() => setCatLoading(false));
    }, [isOpen]);
  const [formData, setFormData] = useState<CreateProductRequest>({
    name: "",
    description: "",
    price: 0,
    stock: 0,
    categoryId: "00000000-0000-0000-0000-000000000000",
  });
  const [createdAt, setCreatedAt] = useState<string>("");
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function fillDetail() {
      if (product) {
        const { description: desc, createdAt: created, updatedAt: updated } = product;
        // Nếu thiếu thông tin, fetch chi tiết
        if (!desc || !created || !updated) {
          try {
            const detail = await productApi.getById(product.id);
            if (!ignore) {
              setFormData({
                name: detail.name,
                description: detail.description || "",
                price: detail.price,
                stock: detail.stock,
                categoryId: categories.find(c => c.name === detail.categoryName)?.id || "",
              });
              setCreatedAt(detail.createdAt || "");
              setUpdatedAt(detail.updatedAt || "");
            }
            return;
          } catch (error) {
            notifyError(error);
          }
        }
        setFormData({
          name: product.name,
          description: desc || "",
          price: product.price,
          stock: product.stock,
          categoryId: categories.find(c => c.name === product.categoryName)?.id || "",
        });
        setCreatedAt(created || "");
        setUpdatedAt(updated || "");
      } else {
        setFormData({
          name: "",
          description: "",
          price: 0,
          stock: 0,
          categoryId: categories[0]?.id || "",
        });
        setCreatedAt("");
        setUpdatedAt("");
      }
      setError("");
    }
    fillDetail();
    return () => { ignore = true; };
  }, [product, isOpen, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!formData.name || formData.price <= 0) {
      setError("Vui lòng điền đầy đủ thông tin hợp lệ");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Có lỗi xảy ra"));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl">
          <div className="h-1 bg-slate-900 dark:bg-slate-700" />
          
          <div className="border-b border-slate-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold" style={{ color: 'rgb(15, 23, 42)' }}>
                {product ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
              </h3>
              <button
                onClick={onClose}
                className="text-2xl hover:text-red-600 transition-colors font-light"
                style={{ color: 'rgb(148, 163, 184)' }}
              >
                ×
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {(createdAt || updatedAt) && (
              <div className="flex gap-6 mb-2 text-sm" style={{ color: 'rgb(15, 23, 42)' }}>
                {createdAt && <div>Ngày tạo: <span className="font-semibold">{formatDateTime(createdAt)}</span></div>}
                {updatedAt && <div>Cập nhật: <span className="font-semibold">{formatDateTime(updatedAt)}</span></div>}
              </div>
            )}
                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: 'rgb(15, 23, 42)' }}>
                            Danh mục <span className="text-red-500">*</span>
                          </label>
                          {catLoading ? (
                            <div className="text-sm text-slate-500">Đang tải danh mục...</div>
                          ) : catError ? (
                            <div className="text-sm text-red-500">{catError}</div>
                          ) : (
                            <select
                              value={formData.categoryId}
                              onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                              className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                              style={{ color: 'rgb(15, 23, 42)' }}
                              disabled={loading}
                              required
                            >
                              <option value="" disabled>Chọn danh mục</option>
                              {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                              ))}
                            </select>
                          )}
                        </div>
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm" style={{ color: 'rgb(153, 27, 27)' }}>
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'rgb(15, 23, 42)' }}>
                Tên sản phẩm <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                style={{ color: 'rgb(15, 23, 42)' }}
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'rgb(15, 23, 42)' }}>
                Mô tả
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                style={{ color: 'rgb(15, 23, 42)' }}
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'rgb(15, 23, 42)' }}>
                  Giá (₫) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  min="0"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  style={{ color: 'rgb(15, 23, 42)' }}
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'rgb(15, 23, 42)' }}>
                  Số lượng <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                  min="0"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  style={{ color: 'rgb(15, 23, 42)' }}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-5 py-3 rounded-xl font-semibold bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
                style={{ color: 'rgb(15, 23, 42)' }}
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-5 py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
                style={{ backgroundColor: '#22c55e', color: 'white', border: 'none' }}
              >
                {loading ? "Đang xử lý..." : product ? "Cập nhật" : "Thêm mới"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
