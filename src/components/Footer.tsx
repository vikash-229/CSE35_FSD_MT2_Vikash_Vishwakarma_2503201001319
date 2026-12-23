/**
 * src/components/Footer.tsx
 * ---------------------------------------------------------------------------
 * Luxury deep-emerald editorial footer with champagne gold accents and links.
 */

import type { PageRoute } from '../types/shop';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-gold/25 bg-emerald-deep text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="font-display text-2xl font-medium tracking-tight text-white">
              Kestrel
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-[#C7D6D0]">
              Everyday objects across beauty, fragrance, furniture, and living.
              Every product lookup and cart action runs through our Express API.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gold-light">Storefront</h3>
            <ul className="space-y-2 text-sm text-[#C7D6D0]">
              <li>
                <a
                  href="#/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#/products"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('products');
                  }}
                  className="hover:text-white transition-colors"
                >
                  All Products
                </a>
              </li>
              <li>
                <a
                  href="#/cart"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('cart');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Shopping Cart
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gold-light">Order Details</h3>
            <ul className="space-y-2 text-sm text-[#C7D6D0]">
              <li>Complimentary shipping on orders over ₹2,499</li>
              <li>30-day standard returns on eligible goods</li>
              <li>Cart state is stored in server memory</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-[#AFC2BA] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Kestrel Goods. All rights reserved.</p>
          <p>React frontend · Express REST API · DummyJSON catalog source</p>
        </div>
      </div>
    </footer>
  );
}
