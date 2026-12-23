/**
 * src/services/api.ts
 * ---------------------------------------------------------------------------
 * Centralized frontend HTTP API client.
 *
 * IMPORTANT ARCHITECTURE RULE:
 * Every request in this file points strictly to relative Express backend routes
 * (/products, /products/:id, /products/search, /cart, /cart/:id, /cart/summary).
 * The React frontend NEVER communicates directly with DummyJSON.
 */

import type {
  CartApiResponse,
  CartSummary,
  Product,
  ProductApiResponse,
  ProductsApiResponse,
} from '../types/shop';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Shared fetch wrapper with JSON parsing and friendly error extraction.
 */
async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      ...options?.headers,
    },
    ...options,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === 'object' &&
      'message' in payload &&
      typeof (payload as { message?: unknown }).message === 'string'
        ? (payload as { message: string }).message
        : `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

/**
 * GET /products
 * Fetches all available products via the Express backend.
 */
export async function fetchProducts(limit?: number, skip?: number): Promise<ProductsApiResponse> {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', String(limit));
  if (skip !== undefined) params.set('skip', String(skip));
  const queryString = params.toString();
  return requestJson<ProductsApiResponse>(queryString ? `/products?${queryString}` : '/products');
}

/**
 * GET /products/:id
 */
export async function fetchProductById(productId: number): Promise<Product> {
  const data = await requestJson<ProductApiResponse>(
    `/products/${encodeURIComponent(String(productId))}`,
  );
  return data.product;
}

/**
 * GET /products/search?q=keyword
 */
export async function searchProducts(query: string): Promise<ProductsApiResponse> {
  const params = new URLSearchParams({ q: query.trim() });
  return requestJson<ProductsApiResponse>(`/products/search?${params.toString()}`);
}

/**
 * GET /cart
 */
export async function fetchCart(): Promise<CartApiResponse> {
  return requestJson<CartApiResponse>('/cart');
}

/**
 * GET /cart/summary
 */
export async function fetchCartSummary(): Promise<CartSummary & { success: boolean }> {
  return requestJson<CartSummary & { success: boolean }>('/cart/summary');
}

/**
 * POST /cart
 */
export async function addItemToCart(
  productId: number,
  quantity = 1,
): Promise<CartApiResponse> {
  return requestJson<CartApiResponse>('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

/**
 * PUT /cart/:id
 */
export async function updateCartQuantity(
  productId: number,
  quantity: number,
): Promise<CartApiResponse> {
  return requestJson<CartApiResponse>(
    `/cart/${encodeURIComponent(String(productId))}`,
    {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    },
  );
}

/**
 * DELETE /cart/:id
 */
export async function removeItemFromCart(productId: number): Promise<CartApiResponse> {
  return requestJson<CartApiResponse>(
    `/cart/${encodeURIComponent(String(productId))}`,
    {
      method: 'DELETE',
    },
  );
}

/**
 * DELETE /cart
 */
export async function clearCartOnServer(): Promise<CartApiResponse> {
  return requestJson<CartApiResponse>('/cart', {
    method: 'DELETE',
  });
}

/**
 * Safe currency formatter used across the storefront.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/**
 * Formats hyphenated DummyJSON category slugs into readable labels (e.g., "home-decoration" -> "Home Decoration").
 */
export function formatCategoryLabel(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Guards image URLs so only HTTP(S) or root-relative local asset URLs render.
 */
export function getSafeImageUrl(url: string | undefined): string {
  if (!url) return '';
  if (url.startsWith('/')) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}
