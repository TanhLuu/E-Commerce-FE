import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import axiosAuth from "../../../shared/api/axiosAuth";
import { paymentApi } from "../api/paymentApi";
import { getErrorMessage } from "../../../shared/utils/errors";

interface PaymentVerificationResult {
  orderId: string | null;
  loading: boolean;
  verified: boolean;
  error: string | null;
}

export function usePaymentVerification(isCancel: boolean = false): PaymentVerificationResult {
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasRun = useRef(false);

  const orderCode = searchParams.get("orderCode");

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const handlePayment = async () => {
      if (!orderCode) {
        setError("Không tìm thấy mã thanh toán");
        setLoading(false);
        return;
      }

      try {
        // Lookup payment to get orderId
        const lookupResponse = await paymentApi.lookupPayment(Number(orderCode));
        
        const fetchedOrderId = lookupResponse.orderId;
        setOrderId(fetchedOrderId);
        
        // Call appropriate endpoint
        const endpoint = isCancel ? `/payments/${fetchedOrderId}/cancel` : `/payments/${fetchedOrderId}/return`;
        await axiosAuth.post(endpoint);
        
        if (!isCancel) {
          setVerified(true);
        }
      } catch (err) {
        setError(
          getErrorMessage(err, `Có lỗi xảy ra khi ${isCancel ? 'hủy' : 'xác nhận'} thanh toán`)
        );
      } finally {
        setLoading(false);
      }
    };

    handlePayment();
  }, [orderCode, isCancel]);

  return {
    orderId,
    loading,
    verified,
    error,
  };
}
