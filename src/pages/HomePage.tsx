import { useEffect, useState } from "react";
import { categoryApi } from "../features/category/api/categoryApi";
import type { ProductCustomerList } from "../features/product/types/product";
import type { Category } from "../features/category/types/category";
import Header from "../shared/components/layout/Header";
import Footer from "../shared/components/layout/Footer";
import ProductCard from "../features/product/components/ProductCard";
import axiosClient from "../shared/api/axiosClient";

export default function HomePage() {
  const [products, setProducts] = useState<ProductCustomerList[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductCustomerList[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [selectedCategory, searchQuery, products]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch active products for public
      const productsRes = await axiosClient.get<ProductCustomerList[]>("/products");
      setProducts(productsRes.data);
      setFilteredProducts(productsRes.data);
      
      // Fetch active categories
      const categoriesRes = await categoryApi.getActive();
      setCategories(categoriesRes);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter((p) => p.categoryName === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
      );
    }

    setFilteredProducts(filtered);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryChange = (categoryName: string) => {
    setSelectedCategory(categoryName === selectedCategory ? "" : categoryName);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header onSearch={handleSearch} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white py-24 overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse animation-delay-2000"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 animate-fade-in">
              Chào mừng đến <span className="text-transparent bg-gradient-to-r from-yellow-200 to-pink-200 bg-clip-text">E-Commerce</span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Khám phá hàng ngàn sản phẩm chất lượng với giá tốt nhất
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-8 py-4 border border-white/30 hover:bg-white/30 transition-all">
                <p className="text-3xl font-bold">{products.length}+</p>
                <p className="text-sm text-blue-100">Sản phẩm</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-8 py-4 border border-white/30 hover:bg-white/30 transition-all">
                <p className="text-3xl font-bold">{categories.length}+</p>
                <p className="text-sm text-blue-100">Danh mục</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-8 py-4 border border-white/30 hover:bg-white/30 transition-all">
                <p className="text-3xl font-bold">⭐ 4.8</p>
                <p className="text-sm text-blue-100">Đánh giá</p>
              </div>
            </div>
          </div>
        </section>

        {/* Products Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar - Categories Filter */}
            <aside className="md:w-72 flex-shrink-0">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 sticky top-20 border border-gray-100">
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">Danh mục</h2>
                <ul className="space-y-2">
                  <li>
                    <button
                      onClick={() => setSelectedCategory("")}
                      className={`w-full text-left px-5 py-3 rounded-xl transition-all font-medium ${
                        selectedCategory === ""
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105"
                          : "text-gray-700 hover:bg-gray-100 hover:scale-102"
                      }`}
                    >
                      Tất cả
                    </button>
                  </li>
                  {categories.map((category) => (
                    <li key={category.id}>
                      <button
                        onClick={() => handleCategoryChange(category.name)}
                        className={`w-full text-left px-5 py-3 rounded-xl transition-all font-medium ${
                          selectedCategory === category.name
                            ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105"
                            : "text-gray-700 hover:bg-gray-100 hover:scale-102"
                        }`}
                      >
                        {category.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {/* Results Info */}
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {selectedCategory || "Tất cả sản phẩm"}
                  </h2>
                  <p className="text-gray-600 mt-2 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-sm font-bold">
                      {filteredProducts.length}
                    </span>
                    <span>sản phẩm được tìm thấy</span>
                  </p>
                </div>
              </div>

              {/* Loading State */}
              {loading && (
                <div className="text-center py-20">
                  <div className="relative inline-block">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200"></div>
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-t-blue-600 border-r-purple-600 absolute inset-0"></div>
                  </div>
                  <p className="mt-6 text-gray-600 text-lg font-medium">Đang tải sản phẩm...</p>
                </div>
              )}

              {/* Products Grid */}
              {!loading && filteredProducts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {/* Empty State */}
              {!loading && filteredProducts.length === 0 && (
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-16 text-center border border-gray-100">
                  <div className="relative inline-block">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-3xl opacity-20 animate-pulse"></div>
                    <svg
                      className="mx-auto h-32 w-32 text-gray-300 relative z-10"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                      />
                    </svg>
                  </div>
                  <h3 className="mt-6 text-2xl font-bold text-gray-900">
                    Không tìm thấy sản phẩm
                  </h3>
                  <p className="mt-3 text-gray-600 text-lg">
                    Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
