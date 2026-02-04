// src/features/product/api/productImageApi.ts
import axiosClient from "../../../shared/api/axiosClient";
import axiosAuth from "../../../shared/api/axiosAuth";
import type { ProductImage, CreateProductImageRequest } from "../types/productImage";

export const productImageApi = {
  // GET /api/product-images/product/{productId} - Public
  getByProductId: async (productId: string): Promise<ProductImage[]> => {
    const response = await axiosClient.get(`/product-images/product/${productId}`);
    return response.data;
  },

  // POST /api/product-images - Admin/Staff only
  create: async (request: CreateProductImageRequest): Promise<void> => {
    await axiosAuth.post("/product-images", request);
  },

  // DELETE /api/product-images/{id} - Admin/Staff only
  delete: async (imageId: string): Promise<void> => {
    await axiosAuth.delete(`/product-images/${imageId}`);
  },

  // PATCH /api/product-images/{id}/primary?isPrimary=true - Admin/Staff only
  updatePrimary: async (imageId: string, isPrimary: boolean): Promise<void> => {
    await axiosAuth.patch(`/product-images/${imageId}/primary?isPrimary=${isPrimary}`);
  },
};
