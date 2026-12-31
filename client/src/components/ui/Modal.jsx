import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import useOverlay from '../../hooks/useOverlay.js';
import { cn } from '../../utils/cn.js';

const SIZE_CLASSES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
};

/**
 * Accessible, animated modal dialog rendered in a portal.
 * Closes on Escape / backdrop click, traps focus and restores it on close.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
  closeOnBackdrop = true,
  className,
}) {
  const panelRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useOverlay(isOpen, onClose, panelRef);

  if (typeof document === 'undefined') {
    return null;
  }

  const hasHeader = Boolean(title || description || showCloseButton);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="ambra-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(event) => {
            if (closeOnBackdrop && event.target === event.currentTarget) {
              onClose?.();
            }
          }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={cn(
              'relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-hairline bg-cream shadow-editorial outline-none sm:rounded-3xl',
              SIZE_CLASSES[size] || SIZE_CLASSES.md,
              className,
            )}
          >
            {hasHeader && (
              <header className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-5 sm:px-7">
                <div className="min-w-0">
                  {title && (
                    <h2 id={titleId} className="font-display text-2xl leading-tight tracking-[0.02em] text-ink sm:text-3xl">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {description}
                    </p>
                  )}
                </div>

                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream-deep hover:text-ink"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </header>
            )}

            <div className="overflow-y-auto px-6 py-5 sm:px-7">{children}</div>

            {footer && (
              <footer className="flex flex-col-reverse gap-3 border-t border-hairline bg-cream-deep/40 px-6 py-4 sm:flex-row sm:justify-end sm:px-7">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
