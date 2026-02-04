import { useState, useEffect } from "react";
import { orderApi } from "../api/orderApi";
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

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = isAdmin 
        ? await orderApi.getAllOrders()
        : await orderApi.getMyOrders();
      setOrders(data);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [isAdmin]);

  return {
    orders,
    filteredOrders,
    loading,
    filteredStatus,
    setFilteredStatus,
    refetch: fetchOrders,
  };
}
