/**
 * src/components/ProductDetailModal.tsx
 * ---------------------------------------------------------------------------
 * Quick-view Product Detail overlay backed by GET /products/:id on Express.
 * Lets users inspect multiple images, specs, reviews, and add a chosen quantity.
 */

import { useEffect, useState } from 'react';
import { Check, Minus, Package, Plus, Star, X } from 'lucide-react';
import type { Product } from '../types/shop';
import {
  formatCategoryLabel,
  formatCurrency,
  getSafeImageUrl,
} from '../services/api';
import Loading from './Loading';

interface ProductDetailModalProps {
  product: Product | null;
  isLoadingDetails: boolean;
  isAdding: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductDetailModal({
  product,
  isLoadingDetails,
  isAdding,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    setImgFailed(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product && !isLoadingDetails) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, isLoadingDetails, onClose]);

  if (!product && !isLoadingDetails) {
    return null;
  }

  const gallery = product?.images.length
    ? product.images
    : product?.thumbnail
      ? [product.thumbnail]
      : [];
  const activeUrl = getSafeImageUrl(gallery[selectedImageIdx] || product?.thumbnail);
  const maxQty = product ? Math.min(Math.max(product.stock, 1), 99) : 1;
  const outOfStock = (product?.stock ?? 0) <= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product ? product.title : 'Product details'}
    >
      <div
        className="animate-modal-enter relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-ink cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {isLoadingDetails && !product ? (
          <Loading variant="page" label="Fetching product details..." />
        ) : product ? (
          <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-2">
            {/* Gallery column */}
            <div className="space-y-4">
              <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-pedestal">
                {activeUrl && !imgFailed ? (
                  <img
                    src={activeUrl}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-contain p-6"
                  />
                ) : (
                  <Package className="h-12 w-12 text-ink-muted stroke-[1.25]" />
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {gallery.slice(0, 5).map((imgUrl, index) => {
                    const safeThumb = getSafeImageUrl(imgUrl);
                    return (
                      <button
                        key={imgUrl + index}
                        type="button"
                        onClick={() => {
                          setSelectedImageIdx(index);
                          setImgFailed(false);
                        }}
                        className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border bg-pedestal transition-colors cursor-pointer ${
                          selectedImageIdx === index
                            ? 'border-ink'
                            : 'border-line hover:border-ink-muted'
                        }`}
                        aria-label={`Show image ${index + 1}`}
                      >
                        <img
                          src={safeThumb}
                          alt={`${product.title} preview ${index + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain p-1.5"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Contiguous purchase module */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2 pr-10 text-xs text-ink-muted">
                <span>{formatCategoryLabel(product.category)}</span>
                <span aria-hidden="true">·</span>
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-ink text-ink" aria-hidden="true" />
                  {product.rating.toFixed(1)}
                </span>
              </div>

              <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                {product.title}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-ink tabular-nums">
                  {formatCurrency(product.price)}
                </span>
                {product.discountPercentage > 0 && (
                  <span className="text-sm text-accent tabular-nums">
                    {Math.round(product.discountPercentage)}% off retail
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {product.description}
              </p>

              {/* Spec details */}
              <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">Availability</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {outOfStock ? 'Out of stock' : `${product.stock} available`}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">Shipping</dt>
                  <dd className="font-medium text-ink text-right">
                    {product.shippingInformation}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">Returns</dt>
                  <dd className="font-medium text-ink text-right">
                    {product.returnPolicy}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">Warranty</dt>
                  <dd className="font-medium text-ink text-right">
                    {product.warrantyInformation}
                  </dd>
                </div>
              </dl>

              {/* Quantity stepper + CTA */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex h-11 items-center rounded-md border border-line bg-canvas">
                  <button
                    type="button"
                    disabled={quantity <= 1 || outOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-full w-10 items-center justify-center text-ink disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-ink tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= maxQty || outOfStock}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-full w-10 items-center justify-center text-ink disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock || isAdding}
                  onClick={() => onAddToCart(product, quantity)}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-emerald-deep px-6 text-sm font-medium text-white transition-colors hover:bg-emerald-mid disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <Check className="h-4 w-4 text-gold-light" aria-hidden="true" />
                  <span>
                    {isAdding
                      ? 'Adding...'
                      : outOfStock
                        ? 'Out of Stock'
                        : `Add to Cart · ${formatCurrency(product.price * quantity)}`}
                  </span>
                </button>
              </div>

              {/* Latest customer reviews */}
              {product.reviews.length > 0 && (
                <div className="mt-8 space-y-3 border-t border-line pt-5">
                  <h3 className="text-sm font-semibold text-ink">
                    Recent Customer Reviews
                  </h3>
                  <div className="space-y-3">
                    {product.reviews.slice(0, 2).map((review, idx) => (
                      <div key={idx} className="text-sm">
                        <div className="flex items-center gap-2 text-xs text-ink-muted">
                          <span className="font-medium text-ink">
                            {review.reviewerName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{review.rating}/5</span>
                        </div>
                        <p className="mt-0.5 text-ink-muted">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
