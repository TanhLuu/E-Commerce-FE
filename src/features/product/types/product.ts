// src/features/product/types/product.ts

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryName: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductAdminList {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryName: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductCustomerList {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryName: string;
  imageUrl?: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: string;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: string;
}
