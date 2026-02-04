import axiosAuth from '../../../shared/api/axiosAuth';
import type { 
  Cart, 
  AddToCartRequest, 
  UpdateCartItemRequest
} from '../types/cart';

export const cartApi = {
  // Get my cart
  getCart: async (): Promise<Cart> => {
    const res = await axiosAuth.get('/cart');
    return res.data;
  },

  // Add product to cart
  addToCart: async (data: AddToCartRequest): Promise<void> => {
    await axiosAuth.post('/cart/items', data);
  },

  // Update cart item quantity
  updateCartItem: async (data: UpdateCartItemRequest): Promise<void> => {
    await axiosAuth.put('/cart/items', data);
  },

  // Update cart item selection (for checkout)
  updateCartItemSelection: async (cartItemId: string, isSelected: boolean): Promise<void> => {
    await axiosAuth.patch(`/cart/items/${cartItemId}/select?isSelected=${isSelected}`);
  },

  // Remove item from cart
  removeCartItem: async (cartItemId: string): Promise<void> => {
    await axiosAuth.delete(`/cart/items/${cartItemId}`);
  },
};
