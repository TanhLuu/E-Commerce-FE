import { useCallback, useEffect, useState } from "react";
import { reviewApi } from "../api/reviewApi";
import type { ReviewResponse } from "../types/review";

export function useReviewsForAdmin(replied: boolean | null) {
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reviewApi.getForAdmin(replied);
      setReviews(data);
    } catch (e) {
      console.error("Failed to load reviews for admin:", e);
      setError("Không thể tải danh sách đánh giá. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, [replied]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { reviews, loading, error, refetch };
}

