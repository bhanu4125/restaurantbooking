import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../utils/cn.js';
import { ToastContext } from './toast-context.js';

const MAX_VISIBLE_TOASTS = 4;
const DEFAULT_DURATION_MS = 4500;

const TOAST_STYLES = {
  success: { icon: CheckCircle2, iconColor: 'text-sage', bar: 'bg-sage' },
  error: { icon: AlertCircle, iconColor: 'text-crimson', bar: 'bg-crimson' },
  warning: { icon: AlertTriangle, iconColor: 'text-amber', bar: 'bg-amber' },
  info: { icon: Info, iconColor: 'text-burgundy', bar: 'bg-burgundy' },
};

let toastSequence = 0;

function ToastCard({ toast, onDismiss }) {
  const [paused, setPaused] = useState(false);
  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const Icon = style.icon;

  // Auto-dismiss timer pauses while the guest hovers or focuses the toast.
  useEffect(() => {
    if (paused || !toast.duration || toast.duration <= 0) {
      return undefined;
    }

    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [paused, toast.duration, toast.id, onDismiss]);

  return (
    <motion.li
      layout
      role={toast.type === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.97 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto relative w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-hairline bg-cream-light shadow-editorial"
    >
      <div className="flex items-start gap-3 p-4 pr-11">
        <span
          className={cn(
            'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-deep',
            style.iconColor,
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>

        <div className="min-w-0">
          {toast.title && <p className="text-sm font-bold text-ink">{toast.title}</p>}
          {toast.message && (
            <p className="mt-0.5 break-words text-sm leading-relaxed text-ink-muted">{toast.message}</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="absolute right-2.5 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-soft transition hover:bg-cream-deep hover:text-ink"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <span className={cn('absolute inset-x-0 bottom-0 h-0.5 opacity-70', style.bar)} aria-hidden="true" />
    </motion.li>
  );
}

/**
 * ToastProvider — mounted once at the app root. Renders a portal stack
 * bottom-right and exposes `toast()`, `success()`, `error()`, `warning()`,
 * `info()`, `dismiss()` and `dismissAll()` through useToast().
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  const toast = useCallback((options) => {
    const input = typeof options === 'string' ? { message: options } : (options || {});
    toastSequence += 1;

    const nextToast = {
      id: toastSequence,
      type: input.type || 'info',
      title: input.title || '',
      message: input.message || '',
      duration: input.duration ?? DEFAULT_DURATION_MS,
    };

    setToasts((current) => [...current, nextToast].slice(-MAX_VISIBLE_TOASTS));
    return nextToast.id;
  }, []);

  const value = useMemo(() => {
    const withType = (type) => (options) => {
      const input = typeof options === 'string' ? { message: options } : options;
      return toast({ ...input, type });
    };

    return {
      toast,
      dismiss: dismissToast,
      dismissAll,
      success: withType('success'),
      error: withType('error'),
      warning: withType('warning'),
      info: withType('info'),
    };
  }, [toast, dismissToast, dismissAll]);

  const portalTarget = typeof document !== 'undefined' ? document.body : null;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {portalTarget
        && createPortal(
          <ol
            className="pointer-events-none fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3"
            aria-live="polite"
            aria-label="Notifications"
          >
            <AnimatePresence initial={false}>
              {toasts.map((item) => (
                <ToastCard key={item.id} toast={item} onDismiss={dismissToast} />
              ))}
            </AnimatePresence>
          </ol>,
          portalTarget,
        )}
    </ToastContext.Provider>
  );
}
