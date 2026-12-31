import { useState, useEffect, useCallback } from "react";
import { orderApi } from "../api/orderApi";
import { OrderStatus, type OrderDetail, type AdminOrderDetail } from "../types/order";
import { getOrderStatusText } from "../utils/orderHelpers";
import { notifyError } from "../../../shared/utils/notify";

interface UseOrderDetailOptions {
  orderId?: string;
  isAdmin?: boolean;
}

export function useOrderDetail(options: UseOrderDetailOptions = {}) {
  const { orderId, isAdmin = false } = options;
  
  const [order, setOrder] = useState<OrderDetail | AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);


  const fetchOrderDetail = useCallback(async () => {
    if (!orderId) return;
    
    try {
      setLoading(true);
      const data = isAdmin 
        ? await orderApi.getAdminOrderDetail(orderId)
        : await orderApi.getOrderDetail(orderId);
      setOrder(data);
    } catch (error) {
      notifyError(error, "Không thể tải đơn hàng.");
    } finally {
      setLoading(false);
    }
  }, [orderId, isAdmin]);

  useEffect(() => {
    if (orderId) {
      fetchOrderDetail();
    }
  }, [orderId, fetchOrderDetail]);

  const completeOrder = async () => {
    if (!order || !orderId) return;
    
    if (order.status !== OrderStatus.Delivered) {
      return;
    }

    try {
      await orderApi.completeOrder(orderId);
      await fetchOrderDetail();
    } catch (error) {
      notifyError(error);
    }
  };

  const cancelOrder = async () => {
    if (!order || !orderId) return;
    
    if (order.status !== OrderStatus.Pending) {
      return;
    }

    if (!confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;

    try {
      await orderApi.cancelOrder(orderId);
      await fetchOrderDetail();
    } catch (error) {
      notifyError(error);
    }
  };

  const cancelOrderByAdmin = async () => {
    if (!order || !orderId) return;
    
    if (order.status === OrderStatus.Delivered || order.status === OrderStatus.Completed) {
      return;
    }

    if (order.status === OrderStatus.Cancelled) {
      return;
    }

    if (!confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;

    try {
      setUpdatingStatus(true);
      await orderApi.cancelOrderByAdmin(orderId);
      await fetchOrderDetail();
    } catch (error) {
      notifyError(error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const updateStatus = async (newStatus: OrderStatus) => {
    if (!order || !orderId) return;
    
    const confirmMessage = `Bạn có chắc muốn cập nhật trạng thái đơn hàng thành "${getOrderStatusText(newStatus)}"?`;
    if (!confirm(confirmMessage)) return;

    try {
      setUpdatingStatus(true);
      await orderApi.updateOrderStatus(orderId, newStatus);
      await fetchOrderDetail();
    } catch (error) {
      notifyError(error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    switch (currentStatus) {
      case OrderStatus.Pending:
        return OrderStatus.Processing;
      case OrderStatus.Processing:
        return OrderStatus.Shipped;
      case OrderStatus.Shipped:
        return OrderStatus.Delivered;
      default:
        return null;
    }
  };

  const moveToNextStatus = async (currentStatus: OrderStatus) => {
    const nextStatus = getNextStatus(currentStatus);
    
    if (!nextStatus) {
      return;
    }

    await updateStatus(nextStatus);
  };

  return {
    order,
    loading,
    updatingStatus,
    refetch: fetchOrderDetail,
    completeOrder,
    cancelOrder,
    cancelOrderByAdmin,
    updateStatus,
    moveToNextStatus,
  };
}
