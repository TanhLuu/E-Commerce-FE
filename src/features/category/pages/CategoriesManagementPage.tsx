import { useEffect, useState } from 'react';
import DashboardLayout from '../../../shared/components/layout/DashboardLayout';
import { categoryApi } from '../api/categoryApi';
import CategoryTable from '../../category/components/CategoryTable';
import CategoryModal from '../../category/components/CategoryModal';
import type { Category, CreateCategoryRequest } from '../types/category';
import { getErrorMessage } from "../../../shared/utils/errors";
import { notifyError } from "../../../shared/utils/notify";

export default function CategoriesManagementPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryApi.getAll();
      setCategories(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải danh mục'));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data: CreateCategoryRequest) => {
    await categoryApi.create(data);
    await loadCategories();
  };

  const handleUpdate = async (data: CreateCategoryRequest) => {
    if (editingCategory) {
      await categoryApi.update(editingCategory.id, data);
      await loadCategories();
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await categoryApi.toggleActive(id, isActive);
      await loadCategories();
    } catch (error) {
      notifyError(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await categoryApi.delete(id);
      await loadCategories();
    } catch (error) {
      notifyError(error);
    }
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'rgb(15, 23, 42)' }}>
              Quản lý danh mục
            </h1>
            <p className="mt-1" style={{ color: 'rgb(51, 65, 85)' }}>
              Thêm, sửa, xóa và quản lý danh mục
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="px-6 py-3 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            style={{ backgroundColor: '#3b82f6', color: '#111827', border: 'none' }}
          >
            + Thêm danh mục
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
            <CategoryTable
              categories={categories}
              onEdit={openEditModal}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          )}
        </div>
        {/* Modal */}
        <CategoryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={editingCategory ? handleUpdate : handleCreate}
          category={editingCategory}
        />
      </div>
    </DashboardLayout>
  );
}
