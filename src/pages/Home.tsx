/**
 * src/pages/Home.tsx
 * ---------------------------------------------------------------------------
 * Flagship editorial storefront landing page:
 * 1. Architectural Split Hero + Dynamic Storefront Facts Strip
 * 2. Interactive Curated Collection (Top Rated / Best Savings / Everyday Picks)
 * 3. Department Spotlights + Popular Departments + Service Assurances
 */

import { useMemo, useState } from 'react';
import { ArrowRight, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import type { CartItem, PageRoute, Product } from '../types/shop';
import { formatCategoryLabel } from '../services/api';
import ProductList from '../components/ProductList';

type FeaturedTab = 'top-rated' | 'best-savings' | 'everyday';

interface HomeProps {
  products: Product[];
  cartItems: CartItem[];
  isLoading: boolean;
  error: string | null;
  addingProductId: number | null;
  recentlyAddedId: number | null;
  onRetry: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onNavigate: (page: PageRoute) => void;
  onExploreCategory: (category: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_kestrel_editorial_1797997895589.jpg';
const SPOTLIGHT_BEAUTY = '/src/assets/images/spotlight_beauty_fragrance_1797997894832.jpg';
const SPOTLIGHT_LIVING = '/src/assets/images/spotlight_home_living_1797997896727.jpg';

const FEATURED_TABS: Array<{ id: FeaturedTab; label: string }> = [
  { id: 'top-rated', label: 'Top Rated' },
  { id: 'best-savings', label: 'Best Savings' },
  { id: 'everyday', label: 'Everyday Picks' },
];

export default function Home({
  products,
  cartItems,
  isLoading,
  error,
  addingProductId,
  recentlyAddedId,
  onRetry,
  onAddToCart,
  onSelectProduct,
  onNavigate,
  onExploreCategory,
}: HomeProps) {
  const [activeTab, setActiveTab] = useState<FeaturedTab>('top-rated');

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const popularDepartments = useMemo(() => {
    return Array.from(categoryCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [categoryCounts]);

  const featuredProducts = useMemo(() => {
    if (products.length === 0) return [];
    const copy = [...products];
    if (activeTab === 'top-rated') {
      copy.sort((a, b) => b.rating - a.rating);
      return copy.slice(0, 6);
    }
    if (activeTab === 'best-savings') {
      copy.sort((a, b) => b.discountPercentage - a.discountPercentage);
      return copy.slice(0, 6);
    }
    return copy.slice(0, 6);
  }, [products, activeTab]);

  return (
    <div className="mx-auto max-w-6xl space-y-20 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* 1. Storefront Split Hero + Live Catalog Strip */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-xl border border-emerald-deep/15 bg-emerald-deep shadow-[0_24px_60px_-24px_rgba(16,50,41,0.38)] lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-6 p-8 sm:p-12 lg:col-span-5">
            <p className="text-xs font-medium tracking-wider text-gold-light">
              Autumn / Winter Catalog
            </p>
            <h1 className="font-display text-4xl font-medium leading-[1.06] tracking-tight text-white sm:text-[3.25rem]">
              Quiet objects made for daily living.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-[#D2DFDA]">
              Curated skincare, fragrance, home furnishings, electronics, and
              everyday staples—powered by live inventory and a server-backed cart.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-gold-light px-6 py-2.5 text-sm font-semibold text-emerald-deep transition-all duration-150 hover:bg-[#EBD095] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>Shop All Products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('cart')}
                className="inline-flex min-h-[44px] items-center rounded-md border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-gold-light/70 hover:bg-white/15 cursor-pointer whitespace-nowrap"
              >
                View Cart
              </button>
            </div>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-pedestal lg:col-span-7 lg:aspect-auto lg:min-h-[460px]">
            <img
              src={HERO_IMAGE}
              alt="Minimalist luxury essentials on a sculpted limestone pedestal"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
            />
          </div>
        </div>

        {/* Dynamic Storefront Highlights Row */}
        <div className="grid grid-cols-2 gap-4 rounded-lg border border-line bg-surface px-6 py-5 shadow-2xs sm:grid-cols-4 sm:gap-8 sm:px-8">
          <div>
            <div className="font-display text-2xl font-medium text-emerald-deep tabular-nums">
              {products.length > 0 ? products.length : '—'}
            </div>
            <div className="mt-0.5 text-xs text-ink-muted">Live catalog items</div>
          </div>
          <div>
            <div className="font-display text-2xl font-medium text-emerald-deep tabular-nums">
              {categoryCounts.size > 0 ? categoryCounts.size : '—'}
            </div>
            <div className="mt-0.5 text-xs text-ink-muted">Curated departments</div>
          </div>
          <div>
            <div className="font-display text-2xl font-medium text-gold-ink tabular-nums">
              ₹2,499
            </div>
            <div className="mt-0.5 text-xs text-ink-muted">Free shipping threshold</div>
          </div>
          <div>
            <div className="font-display text-2xl font-medium text-emerald-deep tabular-nums">
              30 Days
            </div>
            <div className="mt-0.5 text-xs text-ink-muted">Hassle-free returns</div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Curated Collection Grid */}
      <section className="space-y-8">
        <div className="flex flex-col gap-5 border-b border-line pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight text-ink">
              Featured Goods
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Switch views to explore highest-rated finds, top discounts, or daily picks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Filter featured products"
              className="inline-flex items-center gap-1 rounded-lg bg-pedestal p-1"
            >
              {FEATURED_TABS.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-accent cursor-pointer whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <ProductList
          products={featuredProducts}
          cartItems={cartItems}
          isLoading={isLoading}
          error={error}
          addingProductId={addingProductId}
          recentlyAddedId={recentlyAddedId}
          onRetry={onRetry}
          onAddToCart={onAddToCart}
          onSelectProduct={onSelectProduct}
        />
      </section>

      {/* 3. Department Spotlights + Popular Departments */}
      <section className="space-y-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          <button
            type="button"
            onClick={() => onExploreCategory('fragrances')}
            className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-pedestal">
              <img
                src={SPOTLIGHT_BEAUTY}
                alt="Botanical skincare bottle and glass fragrance flacon on travertine stone"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-6">
              <div>
                <h3 className="font-display text-2xl font-medium text-ink">
                  Beauty &amp; Fragrance
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Botanical skincare, signature eau de parfum, and daily care.
                </p>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-ink-muted transition-transform group-hover:translate-x-1 group-hover:text-ink"
                aria-hidden="true"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onExploreCategory('furniture')}
            className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-pedestal">
              <img
                src={SPOTLIGHT_LIVING}
                alt="Sculptural oak chair, stoneware carafe, and brushed brass table lamp"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-6">
              <div>
                <h3 className="font-display text-2xl font-medium text-ink">
                  Furniture &amp; Home
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Sculptural seating, lighting, and warm pieces for calm interiors.
                </p>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-ink-muted transition-transform group-hover:translate-x-1 group-hover:text-ink"
                aria-hidden="true"
              />
            </div>
          </button>
        </div>

        {/* Popular Departments Quick Links */}
        {popularDepartments.length > 0 && (
          <div className="space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl font-medium tracking-tight text-emerald-deep">
                Browse by Department
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-medium text-gold-ink transition-colors hover:text-emerald-deep cursor-pointer whitespace-nowrap"
              >
                All {categoryCounts.size} departments
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {popularDepartments.map(([slug, count]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onExploreCategory(slug)}
                  className="group flex flex-col justify-between rounded-lg border border-line bg-surface p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-gold/70 hover:bg-sage-soft/55 hover:shadow-xs cursor-pointer"
                >
                  <span className="text-sm font-medium text-ink group-hover:text-emerald-deep transition-colors line-clamp-1">
                    {formatCategoryLabel(slug)}
                  </span>
                  <span className="mt-2 text-xs font-medium text-gold-ink tabular-nums">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. Storefront Service Assurances */}
      <section className="grid grid-cols-1 gap-8 rounded-xl border border-line bg-sage-soft/55 p-8 md:grid-cols-3 sm:p-10">
        <div className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-deep text-gold-light">
            <Truck className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-emerald-deep">Complimentary Express Shipping</h3>
          <p className="text-sm leading-relaxed text-ink-muted">
            Orders above ₹2,499 automatically unlock free express delivery, tracked right in your cart summary.
          </p>
        </div>
        <div className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-deep text-gold-light">
            <ShieldCheck className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-emerald-deep">Server-Verified Pricing</h3>
          <p className="text-sm leading-relaxed text-ink-muted">
            Every product lookup, stock check, subtotal, and discount calculation runs securely through Express.
          </p>
        </div>
        <div className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-deep text-gold-light">
            <RefreshCw className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-emerald-deep">30-Day Simple Returns</h3>
          <p className="text-sm leading-relaxed text-ink-muted">
            Changed your mind? Eligible items can be returned effortlessly within 30 days of delivery.
          </p>
        </div>
      </section>
    </div>
  );
}
