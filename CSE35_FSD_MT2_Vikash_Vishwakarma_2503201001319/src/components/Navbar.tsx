/**
 * src/components/Navbar.tsx
 * ---------------------------------------------------------------------------
 * Responsive 3-zone top navigation bar:
 * [Brand wordmark] — [Single-line nav links] — [Primary Cart button with count]
 */

import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { PageRoute } from '../types/shop';

interface NavbarProps {
  currentPage: PageRoute;
  cartCount: number;
  onNavigate: (page: PageRoute) => void;
  onOpenCartDrawer: () => void;
}

const NAV_LINKS: Array<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products' },
  { id: 'cart', label: 'Cart' },
];

export default function Navbar({
  currentPage,
  cartCount,
  onNavigate,
  onOpenCartDrawer,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPage = (page: PageRoute) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleSelectPage('home');
          }}
          className="font-display text-2xl font-medium tracking-tight text-emerald-deep whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          Kestrel
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <a
                key={link.id}
                href={link.id === 'home' ? '#/' : `#/${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectPage(link.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-emerald-deep font-semibold'
                    : 'text-ink-muted hover:text-emerald-deep'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gold"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary action button opening quick-view bag drawer */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCartDrawer}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-emerald-deep px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-emerald-mid cursor-pointer whitespace-nowrap shrink-0"
            aria-label={`Open shopping bag with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
          >
            <ShoppingBag className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums text-gold-light">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-line text-ink md:hidden cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-line bg-surface px-4 py-3 md:hidden"
        >
          <div className="flex flex-col divide-y divide-line">
            {NAV_LINKS.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <a
                  key={link.id}
                  href={link.id === 'home' ? '#/' : `#/${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectPage(link.id);
                  }}
                  className={`flex min-h-[44px] items-center justify-between text-sm font-medium ${
                    isActive ? 'text-accent' : 'text-ink'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.id === 'cart' && (
                    <span className="tabular-nums text-ink-muted">
                      {cartCount} {cartCount === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
