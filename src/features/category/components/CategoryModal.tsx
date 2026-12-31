import { useEffect, useState } from 'react';
import type { Category, CreateCategoryRequest } from '../types/category';
import { getErrorMessage } from "../../../shared/utils/errors";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCategoryRequest) => Promise<void>;
  category?: Category | null;
}

export default function CategoryModal({ isOpen, onClose, onSubmit, category }: CategoryModalProps) {
  const [formData, setFormData] = useState<CreateCategoryRequest>({ name: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (category) {
      setFormData({ name: category.name });
    } else {
      setFormData({ name: '' });
    }
    setError('');
  }, [category, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!formData.name.trim()) {
      setError('Vui lòng nhập tên danh mục');
      return;
    }
    setLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Có lỗi xảy ra'));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl">
          <div className="h-1 bg-slate-900" />
          <div className="border-b border-slate-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold" style={{ color: 'rgb(15, 23, 42)' }}>
                {category ? 'Cập nhật danh mục' : 'Thêm danh mục mới'}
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
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm" style={{ color: 'rgb(153, 27, 27)' }}>
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'rgb(15, 23, 42)' }}>
                Tên danh mục <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ name: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                style={{ color: 'rgb(15, 23, 42)' }}
                disabled={loading}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-5 py-3 rounded-xl font-semibold bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
                style={{ color: 'rgb(15, 23, 42)' }}
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-5 py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
                style={{ backgroundColor: '#22c55e', color: 'white', border: 'none' }}
              >
                {loading ? 'Đang xử lý...' : category ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
