// src/features/product/pages/ProductsPage.tsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { getEmailFromPayload, decodeToken } from "../../../shared/utils/jwt";
import { productApi } from "../api/productApi";
import ProductCard from "../components/ProductCard";
import type { ProductCustomerList } from "../types/product";
import { getErrorMessage } from "../../../shared/utils/errors";

export default function ProductsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  
  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const [products, setProducts] = useState<ProductCustomerList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productApi.getAll();
      setProducts(data as ProductCustomerList[]);
    } catch (err) {
      setError(getErrorMessage(err, "Không thể tải sản phẩm"));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            E-Commerce
          </h1>
          
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-slate-900">
                Xin chào, <span className="font-semibold">{getEmailFromPayload(user) || "User"}</span>
              </span>
              {(user.role === "Admin" || user.role === "Staff") && (
                <Link
                  to="/dashboard"
                  className="px-4 py-2 rounded-lg font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  Quản lý
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-6 py-2 rounded-lg font-semibold text-white bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 transition-all shadow-md hover:shadow-lg"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-slate-900 dark:bg-slate-800 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            Chào mừng đến với E-Commerce
          </h2>
          <p className="text-xl text-white max-w-2xl mx-auto">
            Khám phá hàng ngàn sản phẩm chất lượng với giá tốt nhất
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-slate-900">
            Sản phẩm nổi bật
          </h2>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center text-red-800">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-20 text-slate-700">
            <p className="text-xl">Chưa có sản phẩm nào</p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-slate-700">
          <p>&copy; 2026 E-Commerce. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
