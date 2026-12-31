// src/features/product/hooks/useProductImages.ts
import { useState, useEffect, useCallback } from "react";
import { productImageApi } from "../api/productImageApi";
import type { ProductImage } from "../types/productImage";

export const useProductImages = (productId: string) => {
  const [images, setImages] = useState<ProductImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchImages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productImageApi.getByProductId(productId);
      setImages(data);
    } catch {
      setError("Không thể tải hình ảnh");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);


  const getPrimaryImage = (): ProductImage | undefined => {
    return images.find((img) => img.isPrimary);
  };

  const getPrimaryImageUrl = (): string => {
    const primary = getPrimaryImage();
    return primary?.imageUrl || "https://via.placeholder.com/400?text=No+Image";
  };

  return {
    images,
    loading,
    error,
    refetch: fetchImages,
    getPrimaryImage,
    getPrimaryImageUrl,
  };
};
