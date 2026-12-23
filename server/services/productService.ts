/**
 * server/services/productService.ts
 * ---------------------------------------------------------------------------
 * Communicates exclusively with the external DummyJSON REST API.
 * The React frontend never calls DummyJSON directly — every product request
 * flows through Express -> productService -> DummyJSON.
 */

const ALLOWED_BASE_URL = 'https://dummyjson.com';

function resolveBaseUrl(): string {
  const configured = process.env.DUMMYJSON_BASE_URL?.trim();
  if (!configured) {
    return ALLOWED_BASE_URL;
  }
  try {
    const parsed = new URL(configured);
    if (parsed.protocol === 'https:' && parsed.hostname === 'dummyjson.com') {
      return parsed.origin;
    }
  } catch {
    // Fall back to the fixed allowlisted origin if env var is malformed.
  }
  return ALLOWED_BASE_URL;
}

const BASE_URL = resolveBaseUrl();
const REQUEST_TIMEOUT_MS = 10000;
const USD_TO_INR_RATE = 84;

function convertUsdToInr(usdPrice: number): number {
  return Math.max(1, Math.round(usdPrice * USD_TO_INR_RATE));
}

export interface ProductReview {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail?: string;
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

export interface ProductListResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export class UpstreamApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = 'UpstreamApiError';
    this.statusCode = statusCode;
  }
}

/**
 * Ensures image URLs returned by the upstream API use safe HTTP(S) schemes.
 */
function sanitizeImageUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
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

/**
 * Normalizes a raw DummyJSON product object into a clean, consistent shape.
 */
function normalizeProduct(raw: Record<string, unknown>): Product {
  const rawImages = Array.isArray(raw.images) ? raw.images : [];
  const images = rawImages.map(sanitizeImageUrl).filter(Boolean);
  const thumbnail = sanitizeImageUrl(raw.thumbnail) || images[0] || '';

  const rawReviews = Array.isArray(raw.reviews) ? raw.reviews : [];
  const reviews: ProductReview[] = rawReviews
    .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
    .map((r) => ({
      rating: typeof r.rating === 'number' ? r.rating : 0,
      comment: typeof r.comment === 'string' ? r.comment : '',
      date: typeof r.date === 'string' ? r.date : '',
      reviewerName: typeof r.reviewerName === 'string' ? r.reviewerName : 'Verified Buyer',
    }));

  const rawTags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === 'string')
    : [];

  return {
    id: Number(raw.id),
    title: typeof raw.title === 'string' ? raw.title : 'Untitled Product',
    description: typeof raw.description === 'string' ? raw.description : '',
    category: typeof raw.category === 'string' ? raw.category : 'general',
    price: typeof raw.price === 'number' ? convertUsdToInr(raw.price) : 0,
    discountPercentage:
      typeof raw.discountPercentage === 'number' ? raw.discountPercentage : 0,
    rating: typeof raw.rating === 'number' ? raw.rating : 0,
    stock: typeof raw.stock === 'number' ? raw.stock : 0,
    tags: rawTags,
    brand: typeof raw.brand === 'string' ? raw.brand : 'Kestrel Selection',
    sku: typeof raw.sku === 'string' ? raw.sku : `KG-${String(raw.id ?? '0')}`,
    warrantyInformation:
      typeof raw.warrantyInformation === 'string'
        ? raw.warrantyInformation
        : '1 year standard warranty',
    shippingInformation:
      typeof raw.shippingInformation === 'string'
        ? raw.shippingInformation
        : 'Ships within 2 business days',
    availabilityStatus:
      typeof raw.availabilityStatus === 'string'
        ? raw.availabilityStatus
        : 'In Stock',
    returnPolicy:
      typeof raw.returnPolicy === 'string'
        ? raw.returnPolicy
        : '30-day return policy',
    minimumOrderQuantity:
      typeof raw.minimumOrderQuantity === 'number' ? raw.minimumOrderQuantity : 1,
    images: images.length > 0 ? images : thumbnail ? [thumbnail] : [],
    thumbnail,
    reviews,
  };
}

/**
 * Shared fetch helper with timeout and clear error mapping.
 */
async function fetchFromDummyJson<T>(pathWithQuery: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}${pathWithQuery}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (response.status === 404) {
      throw new UpstreamApiError('Product not found.', 404);
    }

    if (!response.ok) {
      throw new UpstreamApiError(
        `Product database responded with status ${response.status}.`,
        502,
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new UpstreamApiError('Product database request timed out.', 504);
    }
    throw new UpstreamApiError(
      'Unable to reach the product database right now.',
      502,
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches all available products from DummyJSON using `?limit=0` by default.
 * Optionally accepts a positive `limit` and non-negative `skip` for pagination.
 */
export async function fetchAllProducts(options?: {
  limit?: number;
  skip?: number;
}): Promise<ProductListResponse> {
  const limit = options?.limit !== undefined ? Math.min(Math.max(options.limit, 0), 500) : 0;
  const skip = Math.max(options?.skip ?? 0, 0);

  const query = new URLSearchParams({ limit: String(limit) });
  if (skip > 0) {
    query.set('skip', String(skip));
  }

  const data = await fetchFromDummyJson<{
    products?: unknown[];
    total?: number;
    skip?: number;
    limit?: number;
  }>(`/products?${query.toString()}`);

  const rawProducts = Array.isArray(data.products) ? data.products : [];
  const products = rawProducts
    .filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null)
    .map(normalizeProduct);

  return {
    products,
    total: typeof data.total === 'number' ? data.total : products.length,
    skip: typeof data.skip === 'number' ? data.skip : skip,
    limit: typeof data.limit === 'number' ? data.limit : limit,
  };
}

/**
 * Fetches a single product by its numeric ID.
 */
export async function fetchProductById(id: number): Promise<Product> {
  const data = await fetchFromDummyJson<Record<string, unknown>>(
    `/products/${encodeURIComponent(String(id))}`,
  );
  return normalizeProduct(data);
}

/**
 * Searches products by keyword via DummyJSON's server-side search endpoint.
 */
export async function searchProductsByKeyword(
  keyword: string,
): Promise<ProductListResponse> {
  const encodedQuery = encodeURIComponent(keyword.trim());
  const data = await fetchFromDummyJson<{
    products?: unknown[];
    total?: number;
    skip?: number;
    limit?: number;
  }>(`/products/search?q=${encodedQuery}`);

  const rawProducts = Array.isArray(data.products) ? data.products : [];
  const products = rawProducts
    .filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null)
    .map(normalizeProduct);

  return {
    products,
    total: typeof data.total === 'number' ? data.total : products.length,
    skip: typeof data.skip === 'number' ? data.skip : 0,
    limit: typeof data.limit === 'number' ? data.limit : products.length,
  };
}
