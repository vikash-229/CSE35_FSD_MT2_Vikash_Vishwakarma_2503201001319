/**
 * src/components/Loading.tsx
 * ---------------------------------------------------------------------------
 * Reusable loading states: editorial product grid skeleton and inline spinner.
 */

interface LoadingProps {
  variant?: 'grid' | 'inline' | 'page';
  count?: number;
  label?: string;
}

export default function Loading({
  variant = 'grid',
  count = 6,
  label = 'Loading...',
}: LoadingProps) {
  if (variant === 'inline' || variant === 'page') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-col items-center justify-center gap-3 text-ink-muted ${
          variant === 'page' ? 'py-24' : 'py-10'
        }`}
      >
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
        <span className="text-sm">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-pedestal" />
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="h-3 w-28 animate-pulse rounded bg-pedestal" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-pedestal" />
            <div className="h-4 w-full animate-pulse rounded bg-pedestal" />
            <div className="mt-auto flex items-center justify-between pt-3">
              <div className="h-5 w-16 animate-pulse rounded bg-pedestal" />
              <div className="h-10 w-28 animate-pulse rounded-md bg-pedestal" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
