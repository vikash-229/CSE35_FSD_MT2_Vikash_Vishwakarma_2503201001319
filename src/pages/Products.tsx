/**
 * src/pages/Products.tsx
 * ---------------------------------------------------------------------------
 * Full product catalog with Express-backed search, scrollable category filter
 * with live item counts, price range filter, sorting, and Load More progress bar.
 */

import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { CartItem, Product } from '../types/shop';
import { formatCategoryLabel } from '../services/api';
import SearchBar from '../components/SearchBar';
import ProductList from '../components/ProductList';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc' | 'discount-desc';
export type PriceRangeOption = 'all' | 'under-2000' | '2000-8000' | '8000-40000' | 'over-40000';

const PAGE_BATCH_SIZE = 24;

interface ProductsProps {
  products: Product[];
  allCategories: string[];
  selectedCategory: string;
  searchInput: string;
  activeSearchQuery: string;
  sortBy: SortOption;
  cartItems: CartItem[];
  isLoading: boolean;
  isSearching: boolean;
  error: string | null;
  addingProductId: number | null;
  recentlyAddedId: number | null;
  onSearchInputChange: (value: string) => void;
  onSearchSubmit: (query: string) => void;
  onClearSearch: () => void;
  onCategoryChange: (category: string) => void;
  onSortChange: (sort: SortOption) => void;
  onRetry: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export default function Products({
  products,
  allCategories,
  selectedCategory,
  searchInput,
  activeSearchQuery,
  sortBy,
  cartItems,
  isLoading,
  isSearching,
  error,
  addingProductId,
  recentlyAddedId,
  onSearchInputChange,
  onSearchSubmit,
  onClearSearch,
  onCategoryChange,
  onSortChange,
  onRetry,
  onAddToCart,
  onSelectProduct,
}: ProductsProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');

  useEffect(() => {
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [selectedCategory, activeSearchQuery, sortBy, priceRange]);

  // Compute live item counts per category across current result set
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const sortedProducts = useMemo(() => {
    let filtered =
      selectedCategory === 'all'
        ? products
        : products.filter((p) => p.category === selectedCategory);

    if (priceRange === 'under-2000') {
      filtered = filtered.filter((p) => p.price < 2000);
    } else if (priceRange === '2000-8000') {
      filtered = filtered.filter((p) => p.price >= 2000 && p.price <= 8000);
    } else if (priceRange === '8000-40000') {
      filtered = filtered.filter((p) => p.price > 8000 && p.price <= 40000);
    } else if (priceRange === 'over-40000') {
      filtered = filtered.filter((p) => p.price > 40000);
    }

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'discount-desc') {
      sorted.sort((a, b) => b.discountPercentage - a.discountPercentage);
    }
    return sorted;
  }, [products, selectedCategory, sortBy, priceRange]);

  const visibleProducts = useMemo(
    () => sortedProducts.slice(0, visibleCount),
    [sortedProducts, visibleCount],
  );

  const hasMore = visibleProducts.length < sortedProducts.length;
  const remainingCount = sortedProducts.length - visibleProducts.length;
  const progressPct =
    sortedProducts.length > 0
      ? Math.min(100, (visibleProducts.length / sortedProducts.length) * 100)
      : 0;

  const hasActiveFilters =
    Boolean(activeSearchQuery) ||
    selectedCategory !== 'all' ||
    priceRange !== 'all' ||
    sortBy !== 'featured';

  const handleResetAllFilters = () => {
    onClearSearch();
    onCategoryChange('all');
    setPriceRange('all');
    onSortChange('featured');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + Search toolbar */}
      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Product Catalog
          </h1>
          <p className="text-sm text-ink-muted">
            {activeSearchQuery ? (
              <>
                Results for{' '}
                <span className="font-medium text-ink">
                  &ldquo;{activeSearchQuery}&rdquo;
                </span>{' '}
                ·{' '}
                <span className="tabular-nums">{sortedProducts.length}</span>{' '}
                {sortedProducts.length === 1 ? 'match' : 'matches'}
              </>
            ) : (
              <>
                Showing{' '}
                <span className="font-medium text-ink tabular-nums">
                  {visibleProducts.length}
                </span>{' '}
                of{' '}
                <span className="font-medium text-ink tabular-nums">
                  {sortedProducts.length}
                </span>{' '}
                products across{' '}
                <span className="tabular-nums">{allCategories.length}</span>{' '}
                departments
              </>
            )}
          </p>
        </div>

        <SearchBar
          value={searchInput}
          onChange={onSearchInputChange}
          onSearch={onSearchSubmit}
          onClear={onClearSearch}
          isSearching={isSearching}
        />
      </div>

      {/* Category segmented filter bar */}
      <div className="space-y-4">
        <div
          role="group"
          aria-label="Filter products by category"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-lg bg-pedestal p-1"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`min-h-[36px] shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-emerald-deep text-white shadow-xs'
                : 'text-ink-muted hover:text-emerald-deep'
            }`}
          >
            All <span className="opacity-75 tabular-nums">({products.length})</span>
          </button>
          {allCategories.map((category) => {
            const count = categoryCounts.get(category) ?? 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`min-h-[36px] shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === category
                    ? 'bg-emerald-deep text-white shadow-xs'
                    : 'text-ink-muted hover:text-emerald-deep'
                }`}
              >
                {formatCategoryLabel(category)}{' '}
                <span className="opacity-75 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Price range + Sort + Clear Filters toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="price-filter" className="text-xs text-ink-muted whitespace-nowrap">
                Price
              </label>
              <select
                id="price-filter"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as PriceRangeOption)}
                className="h-9 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink focus:border-accent focus:outline-none cursor-pointer"
              >
                <option value="all">All Prices</option>
                <option value="under-2000">Under ₹2,000</option>
                <option value="2000-8000">₹2,000 – ₹8,000</option>
                <option value="8000-40000">₹8,000 – ₹40,000</option>
                <option value="over-40000">₹40,000 &amp; above</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-ink-muted transition-colors hover:bg-pedestal hover:text-ink cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="sort-products" className="text-xs text-ink-muted whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-products"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-9 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink focus:border-accent focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="discount-desc">Biggest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Responsive Product Grid */}
      <ProductList
        products={visibleProducts}
        cartItems={cartItems}
        isLoading={isLoading || isSearching}
        error={error}
        addingProductId={addingProductId}
        recentlyAddedId={recentlyAddedId}
        searchQuery={activeSearchQuery}
        onRetry={onRetry}
        onClearSearch={hasActiveFilters ? handleResetAllFilters : undefined}
        onAddToCart={onAddToCart}
        onSelectProduct={onSelectProduct}
      />

      {/* Load more / Show all with progress bar */}
      {!isLoading && !isSearching && !error && sortedProducts.length > 0 && (
        <div className="flex flex-col items-center gap-4 border-t border-line pt-8">
          <div className="w-full max-w-xs space-y-2 text-center">
            <p className="text-xs text-ink-muted tabular-nums">
              Viewed {visibleProducts.length} of {sortedProducts.length} products
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-pedestal">
              <div
                className="h-full bg-gradient-to-r from-emerald-deep to-gold transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {hasMore && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_BATCH_SIZE)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-emerald-deep px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-mid cursor-pointer whitespace-nowrap"
              >
                Show {Math.min(PAGE_BATCH_SIZE, remainingCount)} More Products
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(sortedProducts.length)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink cursor-pointer whitespace-nowrap"
              >
                View All {sortedProducts.length}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
