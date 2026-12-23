/**
 * src/components/Toast.tsx
 * ---------------------------------------------------------------------------
 * Accessible floating toast banner for cart updates and API errors.
 */

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/shop';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export default function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
        ? AlertCircle
        : Info;

  const toneClasses =
    toast.type === 'error'
      ? 'border-red-200 bg-red-50 text-red-900'
      : toast.type === 'success'
        ? 'border-gold/40 bg-emerald-deep text-white'
        : 'border-line bg-surface text-ink';

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm justify-end">
      <div
        role="status"
        aria-live="polite"
        className={`animate-toast-enter pointer-events-auto flex items-center gap-3 rounded-md border px-4 py-3 text-sm font-medium shadow-lg ${toneClasses}`}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded opacity-75 hover:opacity-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
