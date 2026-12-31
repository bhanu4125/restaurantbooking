import { Loader2 } from 'lucide-react';

/**
 * Full-page holding state while the session is being restored.
 */
export default function RouteLoader({ label = 'Setting your table…' }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="font-display text-4xl tracking-[0.12em] text-burgundy">AMBRA</span>
      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-ink-muted">
        <Loader2 className="h-4 w-4 animate-spin text-burgundy" aria-hidden="true" />
        {label}
      </span>
    </div>
  );
}
