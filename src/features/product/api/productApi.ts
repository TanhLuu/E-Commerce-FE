// src/features/product/api/productApi.ts
import axiosClient from "../../../shared/api/axiosClient";
import axiosAuth from "../../../shared/api/axiosAuth";
import type { Product, CreateProductRequest, UpdateProductRequest } from "../types/product";

export const productApi = {
    // Admin/Staff - Get all products (bao gồm cả isActive=false)
    getAllAdmin: async (): Promise<Product[]> => {
      const response = await axiosAuth.get("/products");
      return response.data;
    },
  // Public - Get all products
  getAll: async (): Promise<Product[]> => {
    const response = await axiosClient.get("/products");
    return response.data;
  },

  // Public - Get product detail
  getById: async (id: string): Promise<Product> => {
    const response = await axiosClient.get(`/products/${id}`);
    return response.data;
  },

  // Admin/Staff - Create product
  create: async (data: CreateProductRequest): Promise<void> => {
    await axiosAuth.post("/products", data);
  },

  // Admin/Staff - Update product
  update: async (id: string, data: UpdateProductRequest): Promise<void> => {
    await axiosAuth.put(`/products/${id}`, data);
  },

  // Admin/Staff - Toggle active status (soft delete)
  toggleActive: async (id: string, isActive: boolean): Promise<void> => {
    await axiosAuth.patch(`/products/${id}/active?isActive=${isActive}`);
  },

  // Admin only - Hard delete
  delete: async (id: string): Promise<void> => {
    await axiosAuth.delete(`/products/${id}`);
  },
};
