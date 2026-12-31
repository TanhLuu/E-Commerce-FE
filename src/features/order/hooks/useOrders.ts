import { useState, useEffect, useCallback } from "react";
import { orderApi } from "../api/orderApi";
import { notifyError } from "../../../shared/utils/notify";
import type { OrderListItem, OrderStatus } from "../types/order";

interface UseOrdersOptions {
  isAdmin?: boolean;
  initialStatus?: OrderStatus | "all";
}

export function useOrders(options: UseOrdersOptions = {}) {
  const { isAdmin = false, initialStatus = "all" } = options;
  
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredStatus, setFilteredStatus] = useState<OrderStatus | "all">(initialStatus);

  const filteredOrders = filteredStatus === "all" 
    ? orders 
    : orders.filter(order => order.status === filteredStatus);


  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = isAdmin 
        ? await orderApi.getAllOrders()
        : await orderApi.getMyOrders();
      setOrders(data);
    } catch (error) {
      notifyError(error, "Không thể tải danh sách đơn hàng.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    filteredOrders,
    loading,
    filteredStatus,
    setFilteredStatus,
    refetch: fetchOrders,
  };
}
