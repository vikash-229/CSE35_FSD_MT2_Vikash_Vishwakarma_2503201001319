/**
 * src/components/CartSummary.tsx
 * ---------------------------------------------------------------------------
 * Sticky order summary panel powered by GET /cart/summary on the Express server.
 * Shows live savings calculated from each item's DummyJSON discountPercentage.
 */

import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { CartItem, CartSummary as CartSummaryType } from '../types/shop';
import { formatCurrency } from '../services/api';

interface CartSummaryProps {
  items: CartItem[];
  summary: CartSummaryType;
  isBusy: boolean;
  onCheckout: () => void;
  onContinueShopping: () => void;
}

export default function CartSummary({
  items,
  summary,
  isBusy,
  onCheckout,
  onContinueShopping,
}: CartSummaryProps) {
  const shippingProgress =
    summary.freeShippingThreshold > 0
      ? Math.min(100, (summary.subtotal / summary.freeShippingThreshold) * 100)
      : 100;

  const estimatedSavings = items.reduce((sum, item) => {
    if (item.discountPercentage < 1 || item.discountPercentage >= 100) {
      return sum;
    }
    const originalUnit = item.price / (1 - item.discountPercentage / 100);
    return sum + (originalUnit - item.price) * item.quantity;
  }, 0);

  return (
    <aside className="rounded-xl border border-line bg-surface p-6 shadow-xs lg:sticky lg:top-24">
      <h2 className="font-display text-2xl font-medium tracking-tight text-emerald-deep">
        Order Summary
      </h2>

      {/* Free shipping progress bar */}
      <div className="mt-4 space-y-2 border-b border-line pb-5">
        <p className="text-xs text-ink-muted">
          {summary.amountUntilFreeShipping === 0 && summary.subtotal > 0 ? (
            <span className="font-medium text-accent">
              Your order qualifies for complimentary express shipping.
            </span>
          ) : (
            <>
              Add{' '}
              <span className="font-semibold text-emerald-deep tabular-nums">
                {formatCurrency(summary.amountUntilFreeShipping)}
              </span>{' '}
              more for free shipping over{' '}
              <span className="tabular-nums">
                {formatCurrency(summary.freeShippingThreshold)}
              </span>
              .
            </>
          )}
        </p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-pedestal">
          <div
            className="h-full bg-gradient-to-r from-emerald-deep to-gold transition-all duration-300"
            style={{ width: `${shippingProgress}%` }}
          />
        </div>
      </div>

      {/* Exact summary metrics returned by GET /cart/summary */}
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted">Total unique products</dt>
          <dd className="font-medium text-ink tabular-nums">
            {summary.totalUniqueProducts}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted">Total quantity</dt>
          <dd className="font-medium text-ink tabular-nums">
            {summary.totalQuantity}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted">Subtotal</dt>
          <dd className="font-medium text-ink tabular-nums">
            {formatCurrency(summary.subtotal)}
          </dd>
        </div>
        {estimatedSavings >= 0.01 && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-accent">Discount savings</dt>
            <dd className="font-medium text-accent tabular-nums">
              −{formatCurrency(estimatedSavings)}
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted">Estimated shipping</dt>
          <dd className="font-medium text-ink tabular-nums">
            {summary.estimatedShipping === 0
              ? 'Free'
              : formatCurrency(summary.estimatedShipping)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted">Estimated tax (8%)</dt>
          <dd className="font-medium text-ink tabular-nums">
            {formatCurrency(summary.estimatedTax)}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-base font-semibold text-ink">Total amount</span>
        <span className="text-2xl font-semibold text-ink tabular-nums">
          {formatCurrency(summary.totalAmount)}
        </span>
      </div>

      <button
        type="button"
        disabled={isBusy || summary.totalQuantity === 0}
        onClick={onCheckout}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-emerald-deep px-6 text-sm font-medium text-white transition-all duration-150 hover:bg-emerald-mid active:scale-[0.98] disabled:opacity-50 cursor-pointer"
      >
        <span>Proceed to Checkout</span>
        <ArrowRight className="h-4 w-4 text-gold-light" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onContinueShopping}
        className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-md border border-line bg-canvas text-sm font-medium text-ink transition-colors hover:border-ink cursor-pointer"
      >
        Continue Shopping
      </button>

      <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
          aria-hidden="true"
        />
        <span>
          Totals are calculated on the Express server. Checkout is a storefront
          preview with no real payment charged.
        </span>
      </p>
    </aside>
  );
}
