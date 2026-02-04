import type { Category } from '../types/category';

interface CategoryTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onToggleActive: (id: string, isActive: boolean) => void;
  onDelete: (id: string) => void;
}

export default function CategoryTable({ categories, onEdit, onToggleActive, onDelete }: CategoryTableProps) {
  return (
    <table className="min-w-full divide-y divide-slate-200">
      <thead>
        <tr>
          <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>Tên danh mục</th>
          <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>Trạng thái</th>
          <th className="px-6 py-3 text-right text-xs font-bold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>Hành động</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-slate-100">
        {categories.map((category) => (
          <tr key={category.id}>
            <td className="px-6 py-4 whitespace-nowrap" style={{ color: 'rgb(15, 23, 42)' }}>{category.name}</td>
            <td className="px-6 py-4 whitespace-nowrap">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${category.isActive ? 'bg-green-100' : 'bg-red-100'}`}
                style={{ color: category.isActive ? 'rgb(21, 128, 61)' : 'rgb(185, 28, 28)' }}
              >
                {category.isActive ? 'Đang hoạt động' : 'Đã tắt'}
              </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right flex gap-2 justify-end">
              <button
                className="px-3 py-1 rounded bg-blue-100 hover:bg-blue-200 font-semibold"
                style={{ color: 'rgb(30, 64, 175)' }}
                onClick={() => onEdit(category)}
              >
                Sửa
              </button>
              <button
                className="px-3 py-1 rounded bg-yellow-100 hover:bg-yellow-200 font-semibold"
                style={{ color: 'rgb(202, 138, 4)' }}
                onClick={() => onToggleActive(category.id, !category.isActive)}
              >
                {category.isActive ? 'Tắt' : 'Bật'}
              </button>
              <button
                className="px-3 py-1 rounded bg-red-100 hover:bg-red-200 font-semibold"
                style={{ color: 'rgb(185, 28, 28)' }}
                onClick={() => onDelete(category.id)}
              >
                Xóa
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
