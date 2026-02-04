// src/features/product/components/ProductTable.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ProductAdminList } from "../types/product";

interface ProductTableProps {
  products: ProductAdminList[];
  onEdit: (product: ProductAdminList) => void;
  onToggleActive: (id: string, isActive: boolean) => void;
  onDelete: (id: string) => void;
}

export default function ProductTable({ products, onEdit, onToggleActive, onDelete }: ProductTableProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const navigate = useNavigate();

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-slate-100 border-b border-slate-200">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>
              Tên sản phẩm
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>
              Danh mục
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>
              Giá
            </th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>
              Tồn kho
            </th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>
              Trạng thái
            </th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(15, 23, 42)' }}>
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-200">
          {products.map((product) => (
            <tr 
              key={product.id} 
              onClick={() => navigate(`/products/${product.id}`)}
              className="hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <td className="px-4 py-4 text-sm font-medium" style={{ color: 'rgb(15, 23, 42)' }}>
                {product.name}
              </td>
              <td className="px-4 py-4 text-sm" style={{ color: 'rgb(51, 65, 85)' }}>
                {product.categoryName}
              </td>
              <td className="px-4 py-4 text-sm text-right font-semibold" style={{ color: 'rgb(15, 23, 42)' }}>
                {product.price.toLocaleString('vi-VN')}₫
              </td>
              <td className="px-4 py-4 text-sm text-center">
                <span className={`px-2 py-1 rounded ${
                  product.stock > 10
                    ? 'bg-green-100'
                    : product.stock > 0
                    ? 'bg-yellow-100'
                    : 'bg-red-100'
                }`} style={{ color: product.stock > 10 ? 'rgb(22, 101, 52)' : product.stock > 0 ? 'rgb(133, 77, 14)' : 'rgb(153, 27, 27)' }}>
                  {product.stock}
                </span>
              </td>
              <td className="px-4 py-4 text-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleActive(product.id, !product.isActive);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    product.isActive
                      ? 'bg-green-100 hover:bg-green-200'
                      : 'bg-red-100 hover:bg-red-200'
                  }`}
                  style={{ color: product.isActive ? 'rgb(22, 101, 52)' : 'rgb(153, 27, 27)' }}
                >
                  {product.isActive ? 'Hoạt động' : 'Ẩn'}
                </button>
              </td>
              <td className="px-4 py-4 text-center">
                <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => navigate(`/products/${product.id}/images`)}
                    className="px-3 py-1 text-sm font-medium bg-purple-50 hover:bg-purple-100 rounded transition-colors text-purple-700"
                  >
                    🖼️ Hình ảnh
                  </button>
                  
                  <button
                    onClick={() => onEdit(product)}
                    className="px-3 py-1 text-sm font-medium hover:bg-blue-50 rounded transition-colors"
                    style={{ color: 'rgb(29, 78, 216)' }}
                  >
                    Chi tiết
                  </button>
                  
                  {deleteConfirm === product.id ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          onDelete(product.id);
                          setDeleteConfirm(null);
                        }}
                        className="px-3 py-1 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
                      >
                        Xác nhận
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-3 py-1 text-sm font-medium hover:bg-slate-100 rounded transition-colors"
                        style={{ color: 'rgb(51, 65, 85)' }}
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(product.id)}
                      className="px-3 py-1 text-sm font-medium hover:bg-red-50 rounded transition-colors"
                      style={{ color: 'rgb(185, 28, 28)' }}
                    >
                      Xóa
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {products.length === 0 && (
        <div className="text-center py-12" style={{ color: 'rgb(51, 65, 85)' }}>
          Chưa có sản phẩm nào
        </div>
      )}
    </div>
  );
}
