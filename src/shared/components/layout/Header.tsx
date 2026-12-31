import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MagnifyingGlassIcon, ShoppingCartIcon, UserCircleIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { cartApi } from "../../../features/cart/api/cartApi";
import { getEmailFromPayload, decodeToken } from "../../utils/jwt";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import ChangePasswordModal from "../../../features/auth/components/ChangePasswordModal";
import UpdateProfileModal from "../../../features/user/components/UpdateProfileModal.tsx";

interface HeaderProps {
  onSearch?: (query: string) => void;
}

export default function Header({ onSearch }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isUpdateProfileModalOpen, setIsUpdateProfileModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { logout } = useAuth();
  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const customerId = user?.sub;
  const role = user?.role ?? null;

  const fetchCartCount = useCallback(
    () =>
      cartApi
        .getCart()
        .then((cart) => setCartCount(cart.items.length))
        .catch((error) => {
          // The badge is only a hint; a missing count must not interrupt the page.
          console.error("Failed to load the cart count:", error);
        }),
    []
  );

  useEffect(() => {
    if (customerId && role === "Customer") {
      fetchCartCount();
    }
  }, [customerId, role, fetchCartCount]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    const handleCartUpdated = () => {
      if (customerId && role === "Customer") {
        fetchCartCount();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("cartUpdated", handleCartUpdated);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("cartUpdated", handleCartUpdated);
    };
  }, [customerId, role, fetchCartCount]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    }
  };

  const handleLoginClick = () => {
    navigate("/login?mode=login");
  };

  const handleRegisterClick = () => {
    navigate("/login?mode=register");
  };

  const handleCartClick = () => {
    if (!token) {
      navigate("/login?mode=login");
    } else {
      navigate("/cart");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
    setIsDropdownOpen(false);
  };

  const getUserDisplayName = () => {
    if (!user) return "";
    const email = getEmailFromPayload(user);
    return email.split("@")[0];
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">E</span>
            </div>
            <span className="text-xl font-bold text-gray-900">E-Commerce</span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm sản phẩm..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center space-x-4">
            {/* Cart - Only for Customer */}
            {token && role === "Customer" && (
              <button 
                onClick={handleCartClick}
                className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ShoppingCartIcon className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Auth Buttons */}
            {token ? (
              <>
                {/* Admin/Staff - Go to Dashboard */}
                {(role === "Admin" || role === "Staff") && (
                  <Link
                    to="/dashboard"
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <UserCircleIcon className="h-6 w-6" />
                    <span className="hidden lg:inline">Dashboard</span>
                  </Link>
                )}

                {/* Customer - User Dropdown */}
                {role === "Customer" && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-blue-600 transition-colors"
                    >
                      <UserCircleIcon className="h-6 w-6" />
                      <span className="hidden lg:inline">{getUserDisplayName()}</span>
                      <ChevronDownIcon className="h-4 w-4" />
                    </button>

                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-xl shadow-xl py-2 border border-gray-200">
                        <button
                          onClick={() => {
                            setIsUpdateProfileModalOpen(true);
                            setIsDropdownOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all font-medium"
                        >
                          Thông tin cá nhân
                        </button>
                        <button
                          onClick={() => {
                            navigate("/orders");
                            setIsDropdownOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all font-medium"
                        >
                          Đơn hàng của tôi
                        </button>
                        <button
                          onClick={() => {
                            navigate("/payments");
                            setIsDropdownOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all font-medium"
                        >
                          Lịch sử thanh toán
                        </button>
                        <button
                          onClick={() => {
                            setIsChangePasswordModalOpen(true);
                            setIsDropdownOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all font-medium"
                        >
                          Đổi mật khẩu
                        </button>
                        <hr className="my-2 border-gray-200" />
                        <button
                          onClick={handleLogout}
                          className="w-full px-4 py-2.5 text-left text-red-600 hover:bg-red-50 transition-all font-medium"
                        >
                          Đăng xuất
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleLoginClick}
                  className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={handleRegisterClick}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
                >
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearch} className="md:hidden pb-4">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="TÃ¬m kiáº¿m sáº£n pháº©m..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </form>
      </div>

      {/* Modals */}
      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
      <UpdateProfileModal
        isOpen={isUpdateProfileModalOpen}
        onClose={() => setIsUpdateProfileModalOpen(false)}
      />
    </header>
  );
}

