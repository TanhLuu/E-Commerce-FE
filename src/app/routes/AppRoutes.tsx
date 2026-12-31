// src/app/routes/AppRoutes.tsx
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../../features/auth/pages/LoginPage";

import HomePage from "../../pages/HomePage";

import ProtectedRoute from "./ProtectedRoute";
import RoleProtectedRoute from "./RoleProtectedRoute";

// Loaded when the page is opened, so visitors do not download the management screens.
const ResetPasswordPage = lazy(() => import("../../features/auth/pages/ResetPasswordPage"));
const DashboardPage = lazy(() => import("../../pages/DashboardPage"));
const ProductsManagementPage = lazy(() => import("../../features/product/pages/ProductsManagementPage"));
const CategoriesManagementPage = lazy(() => import("../../features/category/pages/CategoriesManagementPage"));
const ProductsPage = lazy(() => import("../../features/product/pages/ProductsPage"));
const CartPage = lazy(() => import("../../features/cart/pages/CartPage"));
const UsersManagementPage = lazy(() => import("../../features/user/pages/UsersManagementPage"));
const MyOrdersPage = lazy(() => import("../../features/order/pages/MyOrdersPage"));
const OrderDetailPage = lazy(() => import("../../features/order/pages/OrderDetailPage"));
const OrderManagementPage = lazy(() => import("../../features/order/pages/OrderManagementPage"));
const ProductImagesPage = lazy(() => import("../../features/product/pages/ProductImagesPage"));
const ProductDetailPage = lazy(() => import("../../features/product/pages/ProductDetailPage"));
const PaymentSuccessPage = lazy(() => import("../../features/payment/pages/PaymentSuccessPage"));
const PaymentCancelPage = lazy(() => import("../../features/payment/pages/PaymentCancelPage"));
const MyPaymentsPage = lazy(() => import("../../features/payment/pages/MyPaymentsPage"));
const ChatManagementPage = lazy(() => import("../../features/chat/pages/ChatManagementPage"));
const ReviewsManagementPage = lazy(() => import("../../features/review/pages/ReviewsManagementPage"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">Đang tải...</p>}>
      <Routes>
        {/* =====================
            DEFAULT
        ====================== */}
        <Route path="/" element={<HomePage />} />

        {/* =====================
            AUTH (PUBLIC)
        ====================== */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* =====================
            CUSTOMER
        ====================== */}
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={
          <ProtectedRoute>
            <MyOrdersPage />
          </ProtectedRoute>
        } />
        <Route path="/orders/:orderId" element={
          <ProtectedRoute>
            <OrderDetailPage />
          </ProtectedRoute>
        } />
        <Route path="/payments" element={
          <ProtectedRoute>
            <MyPaymentsPage />
          </ProtectedRoute>
        } />
        <Route path="/payment/success" element={
          <ProtectedRoute>
            <PaymentSuccessPage />
          </ProtectedRoute>
        } />
        <Route path="/payment/cancel" element={
          <ProtectedRoute>
            <PaymentCancelPage />
          </ProtectedRoute>
        } />

        {/* =====================
            ADMIN / STAFF
        ====================== */}
        <Route
          path="/dashboard"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <DashboardPage />
            </RoleProtectedRoute>
          }
        />
        
        <Route
          path="/products-management"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <ProductsManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/products/:productId/images"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <ProductImagesPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/categories-management"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <CategoriesManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/users-management"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <UsersManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/orders-management"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <OrderManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/chat-management"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <ChatManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/reviews-management"
          element={
            <RoleProtectedRoute allow={["Admin", "Staff"]}>
              <ReviewsManagementPage />
            </RoleProtectedRoute>
          }
        />

        {/* =====================
            FALLBACK
        ====================== */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}
