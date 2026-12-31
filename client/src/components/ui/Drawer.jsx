import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import useOverlay from '../../hooks/useOverlay.js';
import { cn } from '../../utils/cn.js';

const WIDTH_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-xl',
};

/**
 * Slide-over panel anchored to the right (default) or left edge.
 * Shares focus-trap, Escape-to-close and scroll-lock behaviour with Modal.
 */
export default function Drawer({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  side = 'right',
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

  const isRight = side !== 'left';
  const hasHeader = Boolean(title || description || showCloseButton);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="ambra-drawer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(event) => {
            if (closeOnBackdrop && event.target === event.currentTarget) {
              onClose?.();
            }
          }}
          className="fixed inset-0 z-[60] bg-ink/55 backdrop-blur-[2px]"
        >
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={{ x: isRight ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRight ? '100%' : '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className={cn(
              'absolute inset-y-0 flex w-full flex-col overflow-hidden border-hairline bg-cream shadow-editorial outline-none',
              isRight ? 'right-0 border-l' : 'left-0 border-r',
              WIDTH_CLASSES[size] || WIDTH_CLASSES.md,
              className,
            )}
          >
            {hasHeader && (
              <header className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-5">
                <div className="min-w-0">
                  {title && (
                    <h2 id={titleId} className="font-display text-2xl leading-tight tracking-[0.02em] text-ink">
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
                    aria-label="Close panel"
                    className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream-deep hover:text-ink"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </header>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <footer className="flex flex-col-reverse gap-3 border-t border-hairline bg-cream-deep/40 px-6 py-4 sm:flex-row sm:justify-end">
                {footer}
              </footer>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
