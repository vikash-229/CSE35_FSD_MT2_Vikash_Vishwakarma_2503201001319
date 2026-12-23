/**
 * src/components/SearchBar.tsx
 * ---------------------------------------------------------------------------
 * Controlled search input that triggers server-side searching through Express
 * (GET /products/search?q=keyword).
 */

import type { FormEvent } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (query: string) => void;
  onClear: () => void;
  placeholder?: string;
  isSearching?: boolean;
}

export default function SearchBar({
  value,
  onChange,
  onSearch,
  onClear,
  placeholder = 'Search phones, fragrance, furniture, skincare...',
  isSearching = false,
}: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex w-full max-w-xl items-center gap-2"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search products"
          maxLength={100}
          className="h-11 w-full rounded-md border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search query"
            className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={isSearching}
        className="inline-flex h-11 items-center justify-center rounded-md bg-emerald-deep px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-mid disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
      >
        {isSearching ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}
