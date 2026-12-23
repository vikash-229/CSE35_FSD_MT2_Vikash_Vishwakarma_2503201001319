/**
 * src/components/ProductCard.tsx
 * ---------------------------------------------------------------------------
 * Flagship editorial product card featuring:
 * - Soft studio-lit 4:3 pedestal with rising Quick View affordance on hover
 * - Clean unboxed category · rating · stock metadata (zero pill spam)
 * - Strikethrough original price calculated from DummyJSON discountPercentage
 * - Crisp Add to Cart button with instant server-confirmed feedback
 */

import { useState } from 'react';
import { Check, Eye, Package, Plus, Star } from 'lucide-react';
import type { Product } from '../types/shop';
import {
  formatCategoryLabel,
  formatCurrency,
  getSafeImageUrl,
} from '../services/api';

interface ProductCardProps {
  product: Product;
  isAdding: boolean;
  justAdded: boolean;
  quantityInCart: number;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export default function ProductCard({
  product,
  isAdding,
  justAdded,
  quantityInCart,
  onAddToCart,
  onSelectProduct,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const safeImage = getSafeImageUrl(product.thumbnail || product.images[0]);
  const outOfStock = product.stock <= 0;
  const hasDiscount = product.discountPercentage >= 1;
  const originalPrice = hasDiscount
    ? product.price / (1 - product.discountPercentage / 100)
    : null;
  const isLowStock = !outOfStock && product.stock <= 10;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_16px_34px_-14px_rgba(16,50,41,0.16)]">
      {/* Studio Image Pedestal (uniform 4:3 aspect ratio across all cards) */}
      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-[#F5F2EC] to-[#EAE5DC] text-left cursor-pointer"
        aria-label={`View details for ${product.title}`}
      >
        {safeImage && !imageError ? (
          <img
            src={safeImage}
            alt={product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-contain p-6 transition-transform duration-300 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-ink-muted">
            <Package className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs font-medium text-center line-clamp-1">
              {product.title}
            </span>
          </div>
        )}

        {/* Subtle rising Quick View bar on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 rounded-md bg-surface/95 py-2 text-xs font-medium text-ink opacity-0 shadow-sm backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Quick View</span>
        </span>
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean unboxed metadata separated by typographic dot */}
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="truncate">{formatCategoryLabel(product.category)}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-ink">
            <Star
              className="h-3.5 w-3.5 fill-gold text-gold"
              aria-hidden="true"
            />
            {product.rating.toFixed(1)}
          </span>
          {quantityInCart > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-accent tabular-nums shrink-0">
                {quantityInCart} in bag
              </span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-base font-semibold leading-snug text-ink">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-left transition-colors hover:text-accent cursor-pointer line-clamp-1"
          >
            {product.title}
          </button>
        </h3>

        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted line-clamp-2">
          {product.description}
        </p>

        {/* Baseline-aligned Price, Discount, Stock & Primary Add CTA */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-base font-semibold text-ink tabular-nums">
                {formatCurrency(product.price)}
              </span>
              {originalPrice !== null && (
                <span className="text-xs text-ink-muted line-through tabular-nums">
                  {formatCurrency(originalPrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              {hasDiscount && (
                <>
                  <span className="font-medium text-accent tabular-nums">
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                  <span className="text-ink-muted" aria-hidden="true">·</span>
                </>
              )}
              <span
                className={
                  outOfStock
                    ? 'text-red-700 font-medium'
                    : isLowStock
                      ? 'text-amber-800 font-medium'
                      : 'text-ink-muted'
                }
              >
                {outOfStock
                  ? 'Out of stock'
                  : isLowStock
                    ? `Only ${product.stock} left`
                    : `${product.stock} in stock`}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={outOfStock || isAdding}
            onClick={() => onAddToCart(product)}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-50 ${
              justAdded
                ? 'bg-emerald-mid text-white'
                : 'bg-emerald-deep text-white hover:bg-emerald-mid'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : isAdding ? (
              <span>Adding...</span>
            ) : outOfStock ? (
              <span>Sold Out</span>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
