import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  primary: 'bg-burgundy text-cream shadow-lift hover:bg-burgundy-dark active:bg-burgundy-dark',
  secondary: 'bg-ink text-cream hover:bg-ink/90',
  outline: 'border border-ink/20 bg-transparent text-ink hover:border-burgundy hover:text-burgundy',
  ghost: 'bg-transparent text-ink hover:bg-cream-deep',
  gold: 'bg-gold text-ink hover:bg-gold/90',
  danger: 'bg-crimson text-white hover:bg-crimson/90',
};

const SIZE_CLASSES = {
  sm: 'h-9 gap-1.5 px-3.5 text-xs',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-12 gap-2 px-6 text-sm',
  icon: 'h-10 w-10 p-0',
};

const BASE_CLASSES =
  'inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-sans font-bold tracking-[0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60';

/**
 * AMBRA primary action. Renders a native <button>; for navigation use a
 * <Link> styled with the same tokens instead of nesting interactive elements.
 */
const Button = forwardRef(function Button(
  {
    children,
    className,
    variant = 'primary',
    size = 'md',
    type = 'button',
    isLoading = false,
    loadingText,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    ...props
  },
  ref,
) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        BASE_CLASSES,
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {isLoading && loadingText ? loadingText : children}
      {!isLoading && rightIcon}
    </button>
  );
});

export default Button;
