/**
 * src/components/CartItem.tsx
 * ---------------------------------------------------------------------------
 * Displays a single shopping cart row with thumbnail, unit price,
 * +/- quantity stepper (PUT /cart/:id), line total, and remove button (DELETE /cart/:id).
 */

import { useState } from 'react';
import { Minus, Package, Plus, Trash2 } from 'lucide-react';
import type { CartItem as CartItemType } from '../types/shop';
import {
  formatCategoryLabel,
  formatCurrency,
  getSafeImageUrl,
} from '../services/api';

interface CartItemProps {
  item: CartItemType;
  isUpdating: boolean;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

export default function CartItem({
  item,
  isUpdating,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  const [imgError, setImgError] = useState(false);
  const safeImage = getSafeImageUrl(item.thumbnail);
  const lineTotal = item.price * item.quantity;
  const isLowStock = item.stock > 0 && item.stock <= 5;
  const atStockLimit = item.stock > 0 && item.quantity >= item.stock;

  return (
    <article
      className={`flex flex-col gap-4 border-b border-line py-6 transition-opacity sm:flex-row sm:items-center sm:gap-6 ${
        isUpdating ? 'opacity-65' : 'opacity-100'
      }`}
    >
      {/* Thumbnail pedestal */}
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gradient-to-b from-[#F4F4F0] to-[#EAEAE4] sm:h-28 sm:w-28">
        {safeImage && !imgError ? (
          <img
            src={safeImage}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-contain p-3"
          />
        ) : (
          <Package className="h-6 w-6 text-ink-muted stroke-[1.5]" aria-hidden="true" />
        )}
      </div>

      {/* Product info & quantity controls */}
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-xs text-ink-muted">
            {formatCategoryLabel(item.category)} · {item.brand}
          </div>
          <h3 className="text-base font-semibold text-ink truncate">
            {item.title}
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted tabular-nums">
            <span>{formatCurrency(item.price)} each</span>
            {isLowStock && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-xs font-medium text-amber-800">
                  Only {item.stock} in stock
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end sm:gap-6">
          {/* Quantity stepper: "-" removes at qty 1; "+" validates stock limit on the Express server */}
          <div className="inline-flex h-10 items-center rounded-md border border-line bg-surface">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
              aria-label={
                item.quantity <= 1
                  ? `Remove ${item.title} from cart`
                  : `Decrease quantity of ${item.title}`
              }
              title={item.quantity <= 1 ? 'Remove item' : 'Decrease quantity'}
              className="inline-flex h-full w-10 items-center justify-center text-ink transition-colors hover:bg-pedestal active:bg-line/70 disabled:opacity-40 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span
              className="w-9 text-center text-sm font-semibold text-ink tabular-nums"
              aria-live="polite"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={isUpdating || item.quantity >= 99}
              onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
              title={
                atStockLimit
                  ? `Maximum available stock is ${item.stock}`
                  : 'Increase quantity'
              }
              className={`inline-flex h-full w-10 items-center justify-center transition-colors hover:bg-pedestal active:bg-line/70 disabled:opacity-40 cursor-pointer ${
                atStockLimit ? 'text-ink-muted' : 'text-ink'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Line total */}
          <div className="min-w-[84px] text-right">
            <div className="text-base font-semibold text-ink tabular-nums">
              {formatCurrency(lineTotal)}
            </div>
          </div>

          {/* Remove item */}
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onRemove(item.productId)}
            aria-label={`Remove ${item.title} from cart`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2.5 text-sm text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span className="sm:hidden lg:inline">Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}
