// src/utils/jwt.ts
import { jwtDecode } from "jwt-decode";

export interface JwtPayload {
  sub: string;
  role: string;
  exp: number;
  iss: string;
  aud: string;
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"?: string;
  username?: string;
  [claim: string]: unknown;
}

export const decodeToken = (token: string): JwtPayload => {
  return jwtDecode<JwtPayload>(token);
};

// ASP.NET Core writes the email under its long claim name.
export const getEmailFromPayload = (payload: JwtPayload): string =>
  payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ?? "";

export const getAccessToken = (): string | null => {
  return localStorage.getItem('accessToken');
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem('refreshToken');
};
