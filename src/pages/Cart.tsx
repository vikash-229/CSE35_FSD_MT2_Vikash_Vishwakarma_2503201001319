/**
 * src/pages/Cart.tsx
 * ---------------------------------------------------------------------------
 * Dedicated Shopping Cart page synced with Express:
 * GET /cart, GET /cart/summary, PUT /cart/:id, DELETE /cart/:id, DELETE /cart.
 * Includes a You Might Also Like cross-sell shelf using live catalog items.
 */

import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ShoppingBag, Trash2 } from 'lucide-react';
import type {
  CartItem as CartItemType,
  CartSummary as CartSummaryType,
  PageRoute,
  Product,
} from '../types/shop';
import { formatCurrency } from '../services/api';
import CartItem from '../components/CartItem';
import CartSummary from '../components/CartSummary';
import Loading from '../components/Loading';
import ProductCard from '../components/ProductCard';

interface CartProps {
  items: CartItemType[];
  summary: CartSummaryType;
  catalogProducts: Product[];
  isLoading: boolean;
  updatingProductId: number | null;
  addingProductId: number | null;
  recentlyAddedId: number | null;
  isClearing: boolean;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onClearCart: () => Promise<void>;
  onNavigate: (page: PageRoute) => void;
}

interface OrderConfirmation {
  orderNumber: string;
  itemCount: number;
  totalAmount: number;
}

export default function Cart({
  items,
  summary,
  catalogProducts,
  isLoading,
  updatingProductId,
  addingProductId,
  recentlyAddedId,
  isClearing,
  onUpdateQuantity,
  onRemoveItem,
  onAddToCart,
  onSelectProduct,
  onClearCart,
  onNavigate,
}: CartProps) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<OrderConfirmation | null>(null);

  const recommendedProducts = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.productId));
    return catalogProducts
      .filter((p) => !inCartIds.has(p.id) && p.stock > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  }, [catalogProducts, items]);

  const handleCheckout = async () => {
    const orderNumber = `KG-${Math.floor(1000 + Math.random() * 9000)}`;
    const snapshot: OrderConfirmation = {
      orderNumber,
      itemCount: summary.totalQuantity,
      totalAmount: summary.totalAmount,
    };
    await onClearCart();
    setOrderConfirmation(snapshot);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Loading variant="page" label="Loading your shopping cart..." />
      </div>
    );
  }

  if (orderConfirmation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-lg border border-line bg-surface p-10 shadow-xs">
          <div className="mb-6 flex items-center justify-center gap-3 text-xs text-ink-muted">
            <span>01. Bag</span>
            <span aria-hidden="true">/</span>
            <span>02. Summary</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-accent">03. Confirmed</span>
          </div>

          <CheckCircle2
            className="mx-auto h-10 w-10 text-accent"
            aria-hidden="true"
          />
          <h1 className="mt-5 font-display text-3xl font-medium text-ink">
            Order Confirmed
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Order #{orderConfirmation.orderNumber} is a storefront preview receipt.
            No payment was charged, and your cart on the Express server has been cleared.
          </p>

          <dl className="mx-auto mt-8 max-w-xs divide-y divide-line border-y border-line text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-ink-muted">Items ordered</dt>
              <dd className="font-medium text-ink tabular-nums">
                {orderConfirmation.itemCount}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-ink-muted">Order total</dt>
              <dd className="font-semibold text-ink tabular-nums">
                {formatCurrency(orderConfirmation.totalAmount)}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => {
              setOrderConfirmation(null);
              onNavigate('products');
            }}
            className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-ink px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent cursor-pointer"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="space-y-4 border-b border-line pb-6">
        <div className="flex items-center gap-3 text-xs text-ink-muted">
          <span className="font-semibold text-ink">01. Bag</span>
          <span aria-hidden="true">/</span>
          <span>02. Summary</span>
          <span aria-hidden="true">/</span>
          <span>03. Confirmation</span>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {summary.totalQuantity === 0
                ? 'Your bag is currently empty.'
                : `${summary.totalUniqueProducts} unique ${
                    summary.totalUniqueProducts === 1 ? 'product' : 'products'
                  } · ${summary.totalQuantity} total ${
                    summary.totalQuantity === 1 ? 'item' : 'items'
                  }`}
            </p>
          </div>

          {/* Inline Clear Cart Confirmation (no window.confirm) */}
          {items.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClearOpen ? (
                <>
                  <span className="text-xs text-ink-muted">Clear all items?</span>
                  <button
                    type="button"
                    disabled={isClearing}
                    onClick={async () => {
                      await onClearCart();
                      setConfirmClearOpen(false);
                    }}
                    className="inline-flex min-h-[38px] items-center rounded-md bg-red-700 px-3.5 text-xs font-medium text-white transition-colors hover:bg-red-800 disabled:opacity-50 cursor-pointer"
                  >
                    {isClearing ? 'Clearing...' : 'Confirm Clear'}
                  </button>
                  <button
                    type="button"
                    disabled={isClearing}
                    onClick={() => setConfirmClearOpen(false)}
                    className="inline-flex min-h-[38px] items-center rounded-md border border-line bg-surface px-3.5 text-xs font-medium text-ink hover:border-ink cursor-pointer"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={() => setConfirmClearOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink-muted transition-colors hover:border-red-300 hover:text-red-700 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Clear Cart</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Empty State vs Active Cart Split */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-surface px-6 py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-pedestal text-ink-muted">
            <ShoppingBag className="h-6 w-6 stroke-[1.5]" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-medium text-ink">
            Your shopping cart is empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            Add products from the catalog to start building your order. Cart items
            are stored on the Express backend and reset if the server restarts.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-ink px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent cursor-pointer"
          >
            <span>Browse Products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="border-t border-line">
              {items.map((item) => (
                <CartItem
                  key={item.productId}
                  item={item}
                  isUpdating={updatingProductId === item.productId || isClearing}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </div>
            <p className="mt-4 text-xs text-ink-muted">
              Note: Cart items are stored in Express server memory and clear automatically
              when the server restarts.
            </p>
          </div>

          <div className="lg:col-span-4">
            <CartSummary
              items={items}
              summary={summary}
              isBusy={updatingProductId !== null || isClearing}
              onCheckout={handleCheckout}
              onContinueShopping={() => onNavigate('products')}
            />
          </div>
        </div>
      )}

      {/* Cross-sell Recommended Goods */}
      {recommendedProducts.length > 0 && (
        <section className="space-y-6 border-t border-line pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
                You Might Also Like
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Top-rated pieces currently in stock.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-sm font-medium text-ink hover:text-accent cursor-pointer whitespace-nowrap"
            >
              Browse all
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {recommendedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isAdding={addingProductId === product.id}
                justAdded={recentlyAddedId === product.id}
                quantityInCart={0}
                onAddToCart={onAddToCart}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
