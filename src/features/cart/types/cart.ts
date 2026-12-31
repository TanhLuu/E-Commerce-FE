export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  isSelected: boolean;
  total: number;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  grandTotal: number;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  cartItemId: string;
  quantity: number;
}

