/**
 * src/components/CartDrawer.tsx
 * ---------------------------------------------------------------------------
 * Slide-over quick shopping bag drawer synced live with the Express backend.
 * Allows shoppers to inspect items, adjust quantities, remove entries, and
 * jump straight to the full Cart page without losing their browsing position.
 */

import { useEffect, useState } from 'react';
import { ArrowRight, Minus, Package, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, CartSummary, PageRoute } from '../types/shop';
import { formatCategoryLabel, formatCurrency, getSafeImageUrl } from '../services/api';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  summary: CartSummary;
  updatingProductId: number | null;
  onClose: () => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onNavigate: (page: PageRoute) => void;
}

function DrawerThumb({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false);
  const safeUrl = getSafeImageUrl(src);

  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gradient-to-b from-[#F4F4F0] to-[#EAEAE4]">
      {safeUrl && !failed ? (
        <img
          src={safeUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-2.5"
        />
      ) : (
        <Package className="h-5 w-5 text-ink-muted stroke-[1.5]" aria-hidden="true" />
      )}
    </div>
  );
}

export default function CartDrawer({
  isOpen,
  items,
  summary,
  updatingProductId,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shippingProgress =
    summary.freeShippingThreshold > 0
      ? Math.min(100, (summary.subtotal / summary.freeShippingThreshold) * 100)
      : 100;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Quick shopping cart">
      {/* Backdrop */}
      <div
        className="animate-backdrop-enter fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="animate-drawer-enter relative flex h-full w-full max-w-md flex-col bg-surface shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
              Your Bag
            </h2>
            <p className="text-xs text-ink-muted tabular-nums">
              {summary.totalQuantity} {summary.totalQuantity === 1 ? 'item' : 'items'} · {summary.totalUniqueProducts} unique
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-ink transition-colors hover:border-ink cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="border-b border-line bg-canvas/60 px-6 py-3.5">
            <p className="text-xs text-ink-muted">
              {summary.amountUntilFreeShipping === 0 ? (
                <span className="font-medium text-accent">
                  You unlocked complimentary express shipping.
                </span>
              ) : (
                <>
                  Add{' '}
                  <span className="font-semibold text-ink tabular-nums">
                    {formatCurrency(summary.amountUntilFreeShipping)}
                  </span>{' '}
                  more for free shipping.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full bg-gradient-to-r from-emerald-deep to-gold transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Items */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-pedestal text-ink-muted">
                <ShoppingBag className="h-6 w-6 stroke-[1.5]" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-xl font-medium text-ink">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-ink-muted">
                Add items from the catalog to see live quantities and totals here.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('products');
                }}
                className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-md bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-accent cursor-pointer"
              >
                <span>Browse Products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {items.map((item) => {
                const isBusy = updatingProductId === item.productId;
                const isLowStock = item.stock > 0 && item.stock <= 5;
                const atStockLimit = item.stock > 0 && item.quantity >= item.stock;
                return (
                  <div
                    key={item.productId}
                    className={`flex gap-4 py-4 transition-opacity ${isBusy ? 'opacity-60' : 'opacity-100'}`}
                  >
                    <DrawerThumb src={item.thumbnail} title={item.title} />
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] text-ink-muted truncate">
                            {formatCategoryLabel(item.category)}
                            {isLowStock ? ` · Only ${item.stock} left` : ''}
                          </div>
                          <h3 className="text-sm font-semibold text-ink truncate">
                            {item.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onRemoveItem(item.productId)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex h-8 items-center rounded-md border border-line bg-canvas">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                            aria-label={
                              item.quantity <= 1
                                ? `Remove ${item.title}`
                                : `Decrease quantity of ${item.title}`
                            }
                            title={item.quantity <= 1 ? 'Remove item' : 'Decrease quantity'}
                            className="inline-flex h-full w-8 items-center justify-center text-ink transition-colors hover:bg-pedestal disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy || item.quantity >= 99}
                            onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.title}`}
                            title={
                              atStockLimit
                                ? `Maximum available stock is ${item.stock}`
                                : 'Increase quantity'
                            }
                            className={`inline-flex h-full w-8 items-center justify-center transition-colors hover:bg-pedestal disabled:opacity-40 cursor-pointer ${
                              atStockLimit ? 'text-ink-muted' : 'text-ink'
                            }`}
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="text-sm font-semibold text-ink tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="space-y-3 border-t border-line bg-canvas/50 px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink-muted">Subtotal</span>
              <span className="text-lg font-semibold text-ink tabular-nums">
                {formatCurrency(summary.subtotal)}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Taxes and shipping are calculated on the full Cart &amp; Summary page.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('cart');
              }}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-emerald-deep px-6 text-sm font-medium text-white transition-colors hover:bg-emerald-mid cursor-pointer"
            >
              <span>Review Cart &amp; Checkout</span>
              <ArrowRight className="h-4 w-4 text-gold-light" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
