// src/features/product/types/productImage.ts
export interface ProductImage {
  id: string;
  imageUrl: string;
  isPrimary: boolean;
}

export interface CreateProductImageRequest {
  productId: string;
  imageUrl: string;
  isPrimary: boolean;
}

export interface UpdateProductImageRequest {
  isPrimary: boolean;
}
