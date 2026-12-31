import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  neutral: 'border-hairline bg-cream-deep text-ink-muted',
  burgundy: 'border-burgundy/15 bg-burgundy-soft text-burgundy',
  gold: 'border-gold/30 bg-gold-soft/70 text-[#7A5A2B]',
  success: 'border-sage/20 bg-sage-soft text-sage',
  warning: 'border-amber/20 bg-amber-soft text-amber',
  danger: 'border-crimson/20 bg-crimson-soft text-crimson',
  outline: 'border-ink/15 bg-transparent text-ink',
};

const DOT_CLASSES = {
  neutral: 'bg-ink-soft',
  burgundy: 'bg-burgundy',
  gold: 'bg-gold',
  success: 'bg-sage',
  warning: 'bg-amber',
  danger: 'bg-crimson',
  outline: 'bg-ink',
};

/**
 * Compact status / category pill. Pass `dot` for a live status indicator.
 */
export default function Badge({
  children,
  className,
  variant = 'neutral',
  size = 'md',
  dot = false,
  icon,
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-bold uppercase leading-none tracking-[0.14em]',
        size === 'sm' ? 'px-2 py-1 text-[9px]' : 'px-2.5 py-1.5 text-[10px]',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full', DOT_CLASSES[variant] || DOT_CLASSES.neutral)}
          aria-hidden="true"
        />
      )}
      {icon}
      {children}
    </span>
  );
}
