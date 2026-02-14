import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reviewApi } from "../api/reviewApi";
import type { ReviewResponse } from "../types/review";

export function useProductReviews(productId: string) {
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestSeq = useRef(0);

  const refetch = useCallback(async () => {
    const seq = ++requestSeq.current;
    try {
      setLoading(true);
      setError(null);
      const data = await reviewApi.getByProduct(productId);
      if (seq === requestSeq.current) setReviews(data);
    } catch (e) {
      console.error("Failed to load product reviews:", e);
      if (seq === requestSeq.current) setError("Không thể tải đánh giá. Vui lòng thử lại.");
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (!productId) return;
    void refetch();
  }, [productId, refetch]);

  const summary = useMemo(() => {
    if (reviews.length === 0) return { average: 0, count: 0 };
    const total = reviews.reduce((acc, r) => acc + (r.rating ?? 0), 0);
    return { average: total / reviews.length, count: reviews.length };
  }, [reviews]);

  return { reviews, loading, error, summary, refetch };
}
