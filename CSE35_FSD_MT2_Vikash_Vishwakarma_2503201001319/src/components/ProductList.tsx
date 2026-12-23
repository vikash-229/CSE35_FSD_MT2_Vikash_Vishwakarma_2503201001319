/**
 * src/components/ProductList.tsx
 * ---------------------------------------------------------------------------
 * Responsive 3-col (desktop) / 2-col (tablet) / 1-col (mobile) product grid
 * with dedicated loading, error, and empty states.
 */

import { AlertCircle, SearchX } from 'lucide-react';
import type { CartItem, Product } from '../types/shop';
import Loading from './Loading';
import ProductCard from './ProductCard';

interface ProductListProps {
  products: Product[];
  cartItems: CartItem[];
  isLoading: boolean;
  error: string | null;
  addingProductId: number | null;
  recentlyAddedId: number | null;
  searchQuery?: string;
  onRetry?: () => void;
  onClearSearch?: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export default function ProductList({
  products,
  cartItems,
  isLoading,
  error,
  addingProductId,
  recentlyAddedId,
  searchQuery,
  onRetry,
  onClearSearch,
  onAddToCart,
  onSelectProduct,
}: ProductListProps) {
  if (isLoading) {
    return <Loading variant="grid" count={6} label="Loading products from server..." />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-lg border border-line bg-surface px-6 py-16 text-center"
      >
        <AlertCircle className="h-8 w-8 text-red-700" aria-hidden="true" />
        <h3 className="mt-4 text-lg font-semibold text-ink">
          Unable to load products
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-ink-muted">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex min-h-[40px] items-center rounded-md bg-ink px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent cursor-pointer"
          >
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-surface px-6 py-16 text-center">
        <SearchX className="h-8 w-8 text-ink-muted" aria-hidden="true" />
        <h3 className="mt-4 text-lg font-semibold text-ink">
          No matching products found
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-ink-muted">
          {searchQuery
            ? `We couldn't find anything matching "${searchQuery}". Try a broader term like phone, perfume, chair, or laptop.`
            : 'No products are available in this category right now.'}
        </p>
        {onClearSearch && (
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-6 inline-flex min-h-[40px] items-center rounded-md border border-line bg-canvas px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink cursor-pointer"
          >
            View All Products
          </button>
        )}
      </div>
    );
  }

  const cartQtyMap = new Map(cartItems.map((item) => [item.productId, item.quantity]));

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isAdding={addingProductId === product.id}
          justAdded={recentlyAddedId === product.id}
          quantityInCart={cartQtyMap.get(product.id) ?? 0}
          onAddToCart={onAddToCart}
          onSelectProduct={onSelectProduct}
        />
      ))}
    </div>
  );
}
