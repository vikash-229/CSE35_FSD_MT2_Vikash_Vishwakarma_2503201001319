/**
 * src/App.tsx
 * ---------------------------------------------------------------------------
 * Root application component coordinating hash-based navigation (#/, #/products,
 * #/cart), centralized Express backend synchronization, product details modal,
 * and toast notifications.
 *
 * NOTE ON ROUTING:
 * Using hash URLs (#/, #/products, #/cart) prevents browser reloads from
 * colliding with the Express JSON REST endpoints at GET /products and GET /cart.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type {
  CartItem,
  CartSummary,
  PageRoute,
  Product,
  ToastMessage,
} from './types/shop';
import {
  addItemToCart,
  clearCartOnServer,
  fetchCart,
  fetchCartSummary,
  fetchProductById,
  fetchProducts,
  removeItemFromCart,
  searchProducts,
  updateCartQuantity,
} from './services/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ProductDetailModal from './components/ProductDetailModal';
import Toast from './components/Toast';
import Home from './pages/Home';
import Products from './pages/Products';
import type { SortOption } from './pages/Products';
import Cart from './pages/Cart';

const EMPTY_SUMMARY: CartSummary = {
  totalUniqueProducts: 0,
  totalQuantity: 0,
  subtotal: 0,
  estimatedShipping: 0,
  estimatedTax: 0,
  totalCartValue: 0,
  totalAmount: 0,
  freeShippingThreshold: 2499,
  amountUntilFreeShipping: 2499,
};

function parseRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'products') return 'products';
  if (hash === 'cart') return 'cart';
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(parseRouteFromHash);

  // Catalog state (fetched exclusively via Express GET /products & /products/search)
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  // Filter / search / sort state
  const [searchInput, setSearchInput] = useState('');
  const [activeSearchQuery, setActiveSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Product detail modal state (hydrated via Express GET /products/:id)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  // Cart state (source of truth is the Express server)
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartSummary, setCartSummary] = useState<CartSummary>(EMPTY_SUMMARY);
  const [isLoadingCart, setIsLoadingCart] = useState(true);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
  const [updatingProductId, setUpdatingProductId] = useState<number | null>(null);
  const [isClearingCart, setIsClearingCart] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  // Toast feedback state
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, type: ToastMessage['type'] = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), type, text });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    [],
  );

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Keep current page synced with browser hash history
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = useCallback((page: PageRoute) => {
    const targetHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Load initial catalog from Express GET /products
  const loadProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    setProductsError(null);
    try {
      const data = await fetchProducts();
      setAllProducts(data.products);
      setDisplayedProducts(data.products);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not reach the Express backend server.';
      setProductsError(message);
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  // Load initial cart from Express GET /cart
  const loadCart = useCallback(async () => {
    setIsLoadingCart(true);
    try {
      const data = await fetchCart();
      setCartItems(data.items);
      setCartSummary(data.summary);
    } catch {
      // Keep quiet on initial load if server is momentarily unavailable
    } finally {
      setIsLoadingCart(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
    void loadCart();
  }, [loadProducts, loadCart]);

  // Refresh summary from GET /cart/summary whenever opening Cart page
  useEffect(() => {
    if (currentPage === 'cart') {
      void fetchCartSummary()
        .then((summary) => {
          setCartSummary({
            totalUniqueProducts: summary.totalUniqueProducts,
            totalQuantity: summary.totalQuantity,
            subtotal: summary.subtotal,
            estimatedShipping: summary.estimatedShipping,
            estimatedTax: summary.estimatedTax,
            totalCartValue: summary.totalCartValue,
            totalAmount: summary.totalAmount,
            freeShippingThreshold: summary.freeShippingThreshold,
            amountUntilFreeShipping: summary.amountUntilFreeShipping,
          });
        })
        .catch(() => {
          // Retain existing summary snapshot
        });
    }
  }, [currentPage]);

  // Unique category list derived dynamically from loaded products
  const allCategories = useMemo(() => {
    const set = new Set(allProducts.map((p) => p.category));
    return Array.from(set).sort();
  }, [allProducts]);

  // Search products via Express GET /products/search?q=keyword
  const handleSearchSubmit = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) {
        setActiveSearchQuery('');
        setDisplayedProducts(allProducts);
        setProductsError(null);
        return;
      }

      setIsSearching(true);
      setProductsError(null);
      setActiveSearchQuery(trimmed);
      setSelectedCategory('all');

      try {
        const data = await searchProducts(trimmed);
        setDisplayedProducts(data.products);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Product search failed.';
        setProductsError(message);
        showToast(message, 'error');
      } finally {
        setIsSearching(false);
      }
    },
    [allProducts, showToast],
  );

  const handleClearSearch = useCallback(() => {
    setSearchInput('');
    setActiveSearchQuery('');
    setProductsError(null);
    setDisplayedProducts(allProducts);
  }, [allProducts]);

  const handleExploreCategory = useCallback(
    (category: string) => {
      setSearchInput('');
      setActiveSearchQuery('');
      setDisplayedProducts(allProducts);
      setSelectedCategory(category);
      handleNavigate('products');
    },
    [allProducts, handleNavigate],
  );

  // Open detail modal and hydrate fresh product data via Express GET /products/:id
  const handleSelectProduct = useCallback(
    async (product: Product) => {
      setSelectedProduct(product);
      setIsLoadingDetail(true);
      try {
        const freshProduct = await fetchProductById(product.id);
        setSelectedProduct(freshProduct);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to load latest product details.';
        showToast(message, 'error');
      } finally {
        setIsLoadingDetail(false);
      }
    },
    [showToast],
  );

  // Add item to cart via Express POST /cart
  const handleAddToCart = useCallback(
    async (product: Product, quantity = 1) => {
      setAddingProductId(product.id);
      try {
        const data = await addItemToCart(product.id, quantity);
        setCartItems(data.items);
        setCartSummary(data.summary);

        setRecentlyAddedId(product.id);
        if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
        addedTimerRef.current = window.setTimeout(() => {
          setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
        }, 1200);

        showToast(
          data.message || `Added "${product.title}" to cart.`,
          'success',
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to add item to cart.';
        showToast(message, 'error');
      } finally {
        setAddingProductId(null);
      }
    },
    [showToast],
  );

  // Update quantity via Express PUT /cart/:id (removes item via DELETE /cart/:id if decremented below 1)
  const handleUpdateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      if (quantity < 1) {
        setUpdatingProductId(productId);
        try {
          const data = await removeItemFromCart(productId);
          setCartItems(data.items);
          setCartSummary(data.summary);
          showToast(data.message || 'Item removed from cart.', 'info');
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Could not remove item.';
          showToast(message, 'error');
        } finally {
          setUpdatingProductId(null);
        }
        return;
      }

      setUpdatingProductId(productId);
      try {
        const data = await updateCartQuantity(productId, quantity);
        setCartItems(data.items);
        setCartSummary(data.summary);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Could not update quantity.';
        showToast(message, 'error');
      } finally {
        setUpdatingProductId(null);
      }
    },
    [showToast],
  );

  // Remove single item via Express DELETE /cart/:id
  const handleRemoveItem = useCallback(
    async (productId: number) => {
      setUpdatingProductId(productId);
      try {
        const data = await removeItemFromCart(productId);
        setCartItems(data.items);
        setCartSummary(data.summary);
        showToast(data.message || 'Item removed from cart.', 'info');
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Could not remove item.';
        showToast(message, 'error');
      } finally {
        setUpdatingProductId(null);
      }
    },
    [showToast],
  );

  // Clear entire cart via Express DELETE /cart
  const handleClearCart = useCallback(async () => {
    setIsClearingCart(true);
    try {
      const data = await clearCartOnServer();
      setCartItems(data.items);
      setCartSummary(data.summary);
      showToast(data.message || 'Shopping cart cleared.', 'info');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not clear cart.';
      showToast(message, 'error');
    } finally {
      setIsClearingCart(false);
    }
  }, [showToast]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Slim dismissible top announcement bar */}
      {showAnnouncement && (
        <div className="relative border-b border-gold/25 bg-emerald-deep px-10 py-2 text-center text-xs text-white/95">
          <span>
            Complimentary express shipping on orders over{' '}
            <span className="font-medium text-gold-light">₹2,499</span> · 30-day standard returns
          </span>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded text-white/70 transition-colors hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <Navbar
        currentPage={currentPage}
        cartCount={cartSummary.totalQuantity}
        onNavigate={handleNavigate}
        onOpenCartDrawer={() => setIsCartDrawerOpen(true)}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <Home
            products={allProducts}
            cartItems={cartItems}
            isLoading={isLoadingProducts}
            error={productsError}
            addingProductId={addingProductId}
            recentlyAddedId={recentlyAddedId}
            onRetry={() => void loadProducts()}
            onAddToCart={(product) => void handleAddToCart(product, 1)}
            onSelectProduct={(product) => void handleSelectProduct(product)}
            onNavigate={handleNavigate}
            onExploreCategory={handleExploreCategory}
          />
        )}

        {currentPage === 'products' && (
          <Products
            products={displayedProducts}
            allCategories={allCategories}
            selectedCategory={selectedCategory}
            searchInput={searchInput}
            activeSearchQuery={activeSearchQuery}
            sortBy={sortBy}
            cartItems={cartItems}
            isLoading={isLoadingProducts}
            isSearching={isSearching}
            error={productsError}
            addingProductId={addingProductId}
            recentlyAddedId={recentlyAddedId}
            onSearchInputChange={setSearchInput}
            onSearchSubmit={(query) => void handleSearchSubmit(query)}
            onClearSearch={handleClearSearch}
            onCategoryChange={setSelectedCategory}
            onSortChange={setSortBy}
            onRetry={() =>
              activeSearchQuery
                ? void handleSearchSubmit(activeSearchQuery)
                : void loadProducts()
            }
            onAddToCart={(product) => void handleAddToCart(product, 1)}
            onSelectProduct={(product) => void handleSelectProduct(product)}
          />
        )}

        {currentPage === 'cart' && (
          <Cart
            items={cartItems}
            summary={cartSummary}
            catalogProducts={allProducts}
            isLoading={isLoadingCart}
            updatingProductId={updatingProductId}
            addingProductId={addingProductId}
            recentlyAddedId={recentlyAddedId}
            isClearing={isClearingCart}
            onUpdateQuantity={(id, qty) => void handleUpdateQuantity(id, qty)}
            onRemoveItem={(id) => void handleRemoveItem(id)}
            onAddToCart={(product) => void handleAddToCart(product, 1)}
            onSelectProduct={(product) => void handleSelectProduct(product)}
            onClearCart={handleClearCart}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <CartDrawer
        isOpen={isCartDrawerOpen}
        items={cartItems}
        summary={cartSummary}
        updatingProductId={updatingProductId}
        onClose={() => setIsCartDrawerOpen(false)}
        onUpdateQuantity={(id, qty) => void handleUpdateQuantity(id, qty)}
        onRemoveItem={(id) => void handleRemoveItem(id)}
        onNavigate={handleNavigate}
      />

      <ProductDetailModal
        product={selectedProduct}
        isLoadingDetails={isLoadingDetail}
        isAdding={selectedProduct !== null && addingProductId === selectedProduct.id}
        onClose={() => {
          setSelectedProduct(null);
          setIsLoadingDetail(false);
        }}
        onAddToCart={async (product, qty) => {
          await handleAddToCart(product, qty);
          setSelectedProduct(null);
        }}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
