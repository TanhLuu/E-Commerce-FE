// src/features/product/pages/ProductsManagementPage.tsx
import { useState, useEffect } from "react";
import DashboardLayout from "../../../shared/components/layout/DashboardLayout";
import { productApi } from "../api/productApi";
import ProductTable from "../components/ProductTable";
import ProductModal from "../components/ProductModal";
import type { ProductAdminList, CreateProductRequest } from "../types/product";
import { getErrorMessage } from "../../../shared/utils/errors";
import { notifyError } from "../../../shared/utils/notify";

export default function ProductsManagementPage() {
  const [products, setProducts] = useState<ProductAdminList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductAdminList | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productApi.getAllAdmin();
      setProducts(data as ProductAdminList[]);
    } catch (err) {
      setError(getErrorMessage(err, "Không thể tải danh sách sản phẩm"));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data: CreateProductRequest) => {
    await productApi.create(data);
    await loadProducts();
  };

  const handleUpdate = async (data: CreateProductRequest) => {
    if (editingProduct) {
      await productApi.update(editingProduct.id, data);
      await loadProducts();
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await productApi.toggleActive(id, isActive);
      await loadProducts();
    } catch (error) {
      notifyError(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await productApi.delete(id);
      await loadProducts();
    } catch (error) {
      notifyError(error);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: ProductAdminList) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'rgb(15, 23, 42)' }}>
              Quản lý sản phẩm
            </h1>
            <p className="mt-1" style={{ color: 'rgb(51, 65, 85)' }}>
              Thêm, sửa, xóa và quản lý sản phẩm
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="px-6 py-3 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            style={{ backgroundColor: '#3b82f6', color: '#111827', border: 'none' }}
          >
            + Thêm sản phẩm
          </button>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 overflow-hidden">
          {loading && (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            </div>
          )}

          {error && (
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center" style={{ color: 'rgb(153, 27, 27)' }}>
                {error}
              </div>
            </div>
          )}

          {!loading && !error && (
            <ProductTable
              products={products}
              onEdit={openEditModal}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          )}
        </div>

        {/* Modal */}
        <ProductModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          product={editingProduct}
        />
      </div>
    </DashboardLayout>
  );
}
