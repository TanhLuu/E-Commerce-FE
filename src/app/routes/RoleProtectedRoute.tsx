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

  const role = readRole(token);

  // Unreadable token
  if (role === null) {
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }

  return allow.includes(role) ? children : <Navigate to="/home" replace />;
}

const readRole = (token: string): string | null => {
  try {
    return decodeToken(token).role;
  } catch {
    return null;
  }
};
