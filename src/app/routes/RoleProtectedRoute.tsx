// src/routes/RoleProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import type { JSX } from "react";
import { decodeToken } from "../../shared/utils/jwt";

interface Props {
  allow: string[];
  children: JSX.Element;
}

export default function RoleProtectedRoute({ allow, children }: Props) {
  const token = localStorage.getItem("accessToken");

  // Chưa login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = decodeToken(token);

    // Sai role
    if (!allow.includes(decoded.role)) {
      return <Navigate to="/home" replace />;
    }

    // OK
    return children;
  } catch {
    // Token lỗi
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }
}
