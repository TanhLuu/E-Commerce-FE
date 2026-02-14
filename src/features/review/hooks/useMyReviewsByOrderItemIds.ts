import { useCallback, useEffect, useRef, useState } from "react";
import { reviewApi } from "../api/reviewApi";
import type { ReviewResponse } from "../types/review";

export function useMyReviewsByOrderItemIds(orderItemIds: string[], enabled: boolean) {
  const [reviewsById, setReviewsById] = useState<Record<string, ReviewResponse | null>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestSeq = useRef(0);

  const setReviewForId = useCallback((id: string, review: ReviewResponse | null) => {
    setReviewsById((prev) => ({ ...prev, [id]: review }));
  }, []);

  const refetch = useCallback(async () => {
    if (!enabled) return;
    if (orderItemIds.length === 0) return;

    const seq = ++requestSeq.current;
    try {
      setLoading(true);
      setError(null);
      const results = await Promise.all(
        orderItemIds.map(async (id) => {
          const r = await reviewApi.getMyReviewByOrderItem(id);
          return [id, r] as const;
        })
      );
      if (seq === requestSeq.current) setReviewsById(Object.fromEntries(results));
    } catch (e) {
      console.error("Failed to load my reviews:", e);
      if (seq === requestSeq.current) setError("Không thể tải trạng thái đánh giá. Vui lòng thử lại.");
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [enabled, orderItemIds]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { reviewsById, loading, error, refetch, setReviewForId };
}
