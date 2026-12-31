import { useState, useEffect, useCallback } from "react";
import { cartApi } from "../api/cartApi";
import { notifyError } from "../../../shared/utils/notify";
import type { Cart } from "../types/cart";

export const useCart = (customerId: string | undefined) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCart = useCallback(async () => {
    if (!customerId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await cartApi.getCart();
      setCart(data);
    } catch {
      setError("Không thể tải giỏ hàng");
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = useCallback(async (cartItemId: string, newQuantity: number) => {
    if (newQuantity < 1 || !customerId) return;
    
    try {
      await cartApi.updateCartItem({
        cartItemId,
        quantity: newQuantity,
      });
      await fetchCart();
    } catch (error) {
      notifyError(error, "Không thể cập nhật số lượng");
    }
  }, [customerId, fetchCart]);

  const removeItem = useCallback(async (cartItemId: string) => {
    try {
      await cartApi.removeCartItem(cartItemId);
      await fetchCart();
    } catch {
      setError("Không thể xóa sản phẩm");
    }
  }, [fetchCart]);

  const toggleSelection = useCallback(async (cartItemId: string, isSelected: boolean) => {
    try {
      await cartApi.updateCartItemSelection(cartItemId, isSelected);
      await fetchCart();
    } catch {
      setError("Không thể chọn sản phẩm");
    }
  }, [fetchCart]);

  const selectedItems = cart?.items.filter((item) => item.isSelected) || [];
  const selectedTotal = selectedItems.reduce((sum, item) => sum + item.total, 0);

  return {
    cart,
    loading,
    error,
    updateQuantity,
    removeItem,
    toggleSelection,
    selectedItems,
    selectedTotal,
    refetch: fetchCart,
  };
};
