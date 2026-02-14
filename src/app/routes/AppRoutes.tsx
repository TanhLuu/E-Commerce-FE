// src/app/routes/AppRoutes.tsx
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../../features/auth/pages/LoginPage";
import ResetPasswordPage from "../../features/auth/pages/ResetPasswordPage";

import HomePage from "../../pages/HomePage";
import DashboardPage from "../../pages/DashboardPage";
import ProductsManagementPage from "../../features/product/pages/ProductsManagementPage";
import CategoriesManagementPage from "../../features/category/pages/CategoriesManagementPage";
import ProductsPage from "../../features/product/pages/ProductsPage";
import CartPage from "../../features/cart/pages/CartPage";
import UsersManagementPage from "../../features/user/pages/UsersManagementPage";
import MyOrdersPage from "../../features/order/pages/MyOrdersPage";
import OrderDetailPage from "../../features/order/pages/OrderDetailPage";
import OrderManagementPage from "../../features/order/pages/OrderManagementPage";
import ProductImagesPage from "../../features/product/pages/ProductImagesPage";
import ProductDetailPage from "../../features/product/pages/ProductDetailPage";
import PaymentSuccessPage from "../../features/payment/pages/PaymentSuccessPage";
import PaymentCancelPage from "../../features/payment/pages/PaymentCancelPage";
import MyPaymentsPage from "../../features/payment/pages/MyPaymentsPage";
import ChatManagementPage from "../../features/chat/pages/ChatManagementPage";
import ReviewsManagementPage from "../../features/review/pages/ReviewsManagementPage";

import ProtectedRoute from "./ProtectedRoute";
import RoleProtectedRoute from "./RoleProtectedRoute";

export default function AppRoutes() {
  return (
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
  );
}
