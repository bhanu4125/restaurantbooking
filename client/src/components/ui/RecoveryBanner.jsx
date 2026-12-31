import { AlertTriangle, RotateCcw, X } from 'lucide-react';

/**
 * Editorial error-recovery banner for booking and mutation failures.
 */
export default function RecoveryBanner({
  title = 'Something interrupted your request',
  message,
  onRetry,
  onDismiss,
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-burgundy/30 bg-burgundy-soft/65 p-4 text-sm text-ink sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-burgundy">{title}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{message}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
