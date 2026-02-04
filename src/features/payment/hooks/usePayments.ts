import { useState, useEffect } from "react";
import { paymentApi } from "../api/paymentApi";
import type { PaymentListItem } from "../types/payment";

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
    } catch (err: any) {
      setError(err.message || "Không thể tải danh sách thanh toán");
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
