/**
 * src/types/shop.ts
 * ---------------------------------------------------------------------------
 * Shared TypeScript types for products, cart items, cart summary, and navigation.
 */

export type PageRoute = 'home' | 'products' | 'cart';

export interface ProductReview {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand: string;
  sku: string;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  returnPolicy: string;
  minimumOrderQuantity: number;
  images: string[];
  thumbnail: string;
  reviews: ProductReview[];
}

export interface CartItem {
  productId: number;
  title: string;
  price: number;
  discountPercentage: number;
  category: string;
  brand: string;
  thumbnail: string;
  stock: number;
  quantity: number;
  addedAt: string;
  updatedAt: string;
}

export interface CartSummary {
  totalUniqueProducts: number;
  totalQuantity: number;
  subtotal: number;
  estimatedShipping: number;
  estimatedTax: number;
  totalCartValue: number;
  totalAmount: number;
  freeShippingThreshold: number;
  amountUntilFreeShipping: number;
}

export interface ProductsApiResponse {
  success: boolean;
  products: Product[];
  total: number;
  skip: number;
  limit: number;
  query?: string;
}

export interface ProductApiResponse {
  success: boolean;
  product: Product;
}

export interface CartApiResponse {
  success: boolean;
  message?: string;
  item?: CartItem;
  items: CartItem[];
  summary: CartSummary;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}
