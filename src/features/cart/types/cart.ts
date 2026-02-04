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
  customerId: string;
  productId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  customerId: string;
  cartItemId: string;
  quantity: number;
}

export interface UpdateCartItemSelectionRequest {
  customerId: string;
  cartItemId: string;
  isSelected: boolean;
}

export interface RemoveCartItemRequest {
  customerId: string;
  cartItemId: string;
}

export interface RemoveCartItemRequest {
  customerId: string;
  cartItemId: string;
}
