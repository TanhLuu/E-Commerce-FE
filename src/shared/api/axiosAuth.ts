// src/api/axiosAuth.ts
import axios from "axios";
import axiosClient from "./axiosClient";

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const axiosAuth = axios.create({
  baseURL: "https://localhost:7019/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Gắn access token vào request
axiosAuth.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ✅ Handle 401 → refresh token
axiosAuth.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;

        try {
          const refreshToken = localStorage.getItem("refreshToken");

          const res = await axiosClient.post(
            "/auth/refresh-token",
            { refreshToken }
          );

          const { accessToken, refreshToken: newRefreshToken } = res.data;

          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("refreshToken", newRefreshToken);
          // Update default Authorization header for axiosAuth
          axiosAuth.defaults.headers["Authorization"] = `Bearer ${accessToken}`;

          isRefreshing = false;
          onRefreshed(accessToken);
        } catch (err) {
          isRefreshing = false;
          localStorage.clear();
          window.location.href = "/login";
          return Promise.reject(err);
        }
      }

      return new Promise((resolve) => {
        addRefreshSubscriber((token: string) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(axiosAuth(originalRequest));
        });
      });
    }

    return Promise.reject(error);
  }
);

export default axiosAuth;
