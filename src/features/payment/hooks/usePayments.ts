import { useState, useEffect } from "react";
import { paymentApi } from "../api/paymentApi";
import type { PaymentListItem } from "../types/payment";
import { getErrorMessage } from "../../../shared/utils/errors";

export function usePayments() {
  const [payments, setPayments] = useState<PaymentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await paymentApi.getMyPayments();
      setPayments(data);
    } catch (err) {
      setError(getErrorMessage(err, "Không thể tải danh sách thanh toán"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  return {
    payments,
    loading,
    error,
    refetch: fetchPayments,
  };
}
