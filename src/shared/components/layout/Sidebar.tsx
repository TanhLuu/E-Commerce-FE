import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { decodeToken } from "../../utils/jwt";
import {
  PresentationChartBarIcon,
  ShoppingBagIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  PowerIcon,
  UsersIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/solid";
import ChangePasswordModal from "../../../features/auth/components/ChangePasswordModal";
import UpdateProfileModal from "../../../features/user/components/UpdateProfileModal";
import ChatManagementPanel from "../../../features/chat/components/ChatManagementPanel";
import { chatSignalRService } from "../../../features/chat/services/chatSignalRService";

const Sidebar = () => {
    const navRef = useRef<HTMLDivElement | null>(null);
  const [openAccordion, setOpenAccordion] = useState<number>(() => {
    const saved = localStorage.getItem("sidebarOpenAccordion");
    return saved ? Number(saved) : 0;
  });
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isUpdateProfileModalOpen, setIsUpdateProfileModalOpen] = useState(false);
  const [isChatPanelOpen, setIsChatPanelOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const location = useLocation();
  const { logout } = useAuth();

  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const role = user?.role || null;

  const handleAccordion = (value: number) => {
    if (openAccordion === value) {
      setOpenAccordion(0);
      localStorage.setItem("sidebarOpenAccordion", "0");
    } else {
      setOpenAccordion(value);
      localStorage.setItem("sidebarOpenAccordion", String(value));
      // Scroll to top of navigation when opening an accordion
      if (navRef.current) {
        navRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };
  // Đảm bảo khi component mount lại (chuyển route), state đồng bộ với localStorage
  useEffect(() => {
    const saved = localStorage.getItem("sidebarOpenAccordion");
    if (saved && Number(saved) !== openAccordion) {
      setOpenAccordion(Number(saved));
    }
  }, []);

  // Track SignalR connection status for online indicator
  useEffect(() => {
    const checkConnection = () => {
      setIsOnline(chatSignalRService.isConnected());
    };

    // Check initially
    checkConnection();

    // Check periodically
    const interval = setInterval(checkConnection, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const isActive = (path: string) => location.pathname === path;

  const hasAccess = (roles: string[]) => {
    return role && roles.includes(role);
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-full max-w-xs bg-gradient-to-b from-blue-50 via-white to-blue-100 shadow-2xl flex flex-col transition-colors duration-300 z-40">
      {/* Header */}
      <div className="p-6 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-blue-600">Thương mại điện tử</h2>
            {hasAccess(["Admin", "Staff"]) && (
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${
                  isOnline ? "bg-green-500 animate-pulse" : "bg-gray-400"
                }`} />
                <span className={`text-xs font-medium ${
                  isOnline ? "text-green-600" : "text-gray-500"
                }`}>
                  {isOnline ? "Trực tuyến" : "Ngoại tuyến"}
                </span>
              </div>
            )}
          </div>
          {user && (
            <div className="mt-3">
              <p className="text-xs text-slate-600">Chào mừng trở lại</p>
              <p className="text-sm font-semibold text-slate-900 truncate">{user.email || user.username}</p>
              <span className="inline-block mt-1 px-2 py-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-xs rounded-full">{role || "Khách"}</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav ref={navRef} className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {/* Dashboard Link */}
          {hasAccess(["Admin", "Staff"]) && (
            <li>
              <Link
                to="/dashboard"
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive("/dashboard")
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-900 hover:bg-blue-50"
                }`}
              >
                <PresentationChartBarIcon className={`h-5 w-5 ${isActive("/dashboard") ? "text-blue-600" : "text-blue-600"}`} />
                <span className="font-medium">Bảng điều khiển</span>
              </Link>
            </li>
          )}

          {/* E-Commerce Accordion */}
          {hasAccess(["Admin", "Staff"]) && (
            <li>
              <button
                onClick={() => handleAccordion(2)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <ShoppingBagIcon className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-slate-900">
                    Quản lý bán hàng
                  </span>
                </div>
                <ChevronDownIcon
                  className={`h-4 w-4 text-slate-700 transition-transform ${
                    openAccordion === 2 ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === 2 && (
                <ul className="mt-1 ml-4 space-y-1">
                  <li>
                    <Link
                      to="/orders-management"
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                        isActive("/orders-management")
                          ? "bg-blue-50 text-blue-600"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <ChevronRightIcon className={`h-3 w-3 ${isActive("/orders-management") ? "text-blue-600" : "text-slate-700"}`} />
                      <span className="text-sm">Đơn hàng</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/products-management"
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                        isActive("/products-management")
                          ? "bg-blue-50 text-blue-600"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <ChevronRightIcon className={`h-3 w-3 ${isActive("/products-management") ? "text-blue-600" : "text-slate-700"}`} />
                      <span className="text-sm">Sản phẩm</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/categories-management"
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                        isActive("/categories-management")
                          ? "bg-blue-50 text-blue-600"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <ChevronRightIcon className={`h-3 w-3 ${isActive("/categories-management") ? "text-blue-600" : "text-slate-700"}`} />
                      <span className="text-sm">Danh mục</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/reviews-management"
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                        isActive("/reviews-management")
                          ? "bg-blue-50 text-blue-600"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <ChevronRightIcon className={`h-3 w-3 ${isActive("/reviews-management") ? "text-blue-600" : "text-slate-700"}`} />
                      <span className="text-sm">Đánh giá</span>
                    </Link>
                  </li>
                </ul>
              )}
            </li>
          )}

          {/* Divider */}
          <li>
            <hr className="my-2 border-slate-200" />
          </li>

          {/* Users - Admin/Staff */}
          {hasAccess(["Admin", "Staff"]) && (
            <li>
              <Link
                to="/users-management"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive("/users-management")
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-700 hover:bg-blue-50"
                }`}
              >
                <UsersIcon className={`h-5 w-5 ${isActive("/users-management") ? "text-blue-600" : "text-slate-700"}`} />
                <span className="font-medium">Người dùng</span>
              </Link>
            </li>
          )}

          {/* Chat Support - Admin/Staff */}
          {hasAccess(["Admin", "Staff"]) && (
            <li>
              <button
                onClick={() => setIsChatPanelOpen(true)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isChatPanelOpen
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-700 hover:bg-blue-50"
                }`}
              >
                <ChatBubbleLeftRightIcon className={`h-5 w-5 ${isChatPanelOpen ? "text-blue-600" : "text-purple-600"}`} />
                <span className="font-medium">Hỗ trợ chat</span>
              </button>
            </li>
          )}

          {/* Profile */}
          <li>
            <button
              onClick={() => setIsUpdateProfileModalOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-blue-50 transition-colors"
            >
              <UserCircleIcon className="h-5 w-5 text-slate-700" />
              <span className="font-medium text-slate-700">Hồ sơ</span>
            </button>
          </li>

          {/* Settings (hide for Admin) */}
          {role !== "Admin" && (
            <li>
              <button 
                onClick={() => setIsChangePasswordModalOpen(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-blue-50 transition-colors"
              >
                <Cog6ToothIcon className="h-5 w-5 text-slate-700" />
                <span className="font-medium text-slate-700">Cài đặt</span>
              </button>
            </li>
          )}

          {/* Divider */}
          <li>
            <hr className="my-2 border-slate-200" />
          </li>

        </ul>
      </nav>

      {/* Logout button dưới cùng */}
      <div className="w-full px-4 pb-4 mt-auto">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors font-medium justify-center"
        >
          <PowerIcon className="h-5 w-5 text-red-600" />
          <span className="text-red-600">Đăng xuất</span>
        </button>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />

      {/* Update Profile Modal */}
      <UpdateProfileModal
        isOpen={isUpdateProfileModalOpen}
        onClose={() => setIsUpdateProfileModalOpen(false)}
      />

      {/* Chat Management Panel */}
      <ChatManagementPanel
        isOpen={isChatPanelOpen}
        onClose={() => setIsChatPanelOpen(false)}
      />
    </aside>
  );
};

export default Sidebar;
