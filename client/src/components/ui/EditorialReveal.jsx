import { motion, useReducedMotion } from 'framer-motion';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Scroll-triggered Framer Motion reveal wrapper tuned for AMBRA's calm
 * editorial cadence. Respects the user's reduced-motion preference.
 */
export default function EditorialReveal({
  children,
  delay = 0,
  duration = 0.65,
  distance = 24,
  direction = 'up',
  amount = 0.12,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset =
    direction === 'up'
      ? { y: distance, x: 0 }
      : direction === 'down'
        ? { y: -distance, x: 0 }
        : direction === 'left'
          ? { x: distance, y: 0 }
          : direction === 'right'
            ? { x: -distance, y: 0 }
            : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
