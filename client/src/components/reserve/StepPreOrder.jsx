import { Minus, Plus, Sparkles } from 'lucide-react';
import EditorialImage from '../ui/EditorialImage.jsx';
import { media } from '../../data/media.js';
import { cn } from '../../utils/cn.js';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const fallbackDishImg = (index) =>
  media.signature.dishes[index % media.signature.dishes.length]?.src;

/**
 * Step 4 of /reserve — Optional Signature Pre-Order selector allowing guests
 * to attach dishes and cellar pairings to their reservation with a running subtotal.
 */
export default function StepPreOrder({
  items = [],
  isLoading,
  preOrderItems = [],
  onChangePreOrder,
}) {
  const getQty = (id) =>
    preOrderItems.find((entry) => entry.menuItemId === id)?.quantity || 0;

  const setQty = (id, nextQty) => {
    const clamped = Math.max(0, Math.min(20, nextQty));
    const filtered = preOrderItems.filter((entry) => entry.menuItemId !== id);
    if (clamped > 0) {
      filtered.push({ menuItemId: id, quantity: clamped });
    }
    onChangePreOrder(filtered);
  };

  const subtotal = preOrderItems.reduce((sum, entry) => {
    const dish = items.find((item) => item._id === entry.menuItemId);
    return sum + (dish ? dish.price * entry.quantity : 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-cream-deep/55 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
            Optional Enhancement
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Pre-order signature plates or cellar pairings so our kitchen and sommelier can prepare
            them for your arrival.
          </p>
        </div>
        <div className="text-right">
          <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
            Running Subtotal
          </span>
          <span className="font-display text-2xl text-burgundy">
            {priceFormatter.format(subtotal)}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-cream-deep" />
          ))}
        </div>
      ) : (
        <div className="grid max-h-[440px] gap-3.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {items.map((dish, index) => {
            const qty = getQty(dish._id);
            const active = qty > 0;
            return (
              <div
                key={dish._id}
                className={cn(
                  'flex items-center gap-3.5 rounded-2xl border p-3.5 transition',
                  active
                    ? 'border-burgundy bg-burgundy-soft/35 shadow-sm'
                    : 'border-hairline bg-white/80 hover:border-burgundy/40',
                )}
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-deep">
                  <EditorialImage
                    src={dish.imageUrl || fallbackDishImg(index)}
                    alt={dish.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {dish.isSignature && (
                      <Sparkles className="h-3 w-3 shrink-0 text-burgundy" aria-hidden="true" />
                    )}
                    <h3 className="truncate font-display text-base text-ink">{dish.name}</h3>
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold text-ink-muted">
                    {dish.category} &middot; {priceFormatter.format(dish.price)}
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQty(dish._id, qty - 1)}
                      disabled={qty === 0}
                      aria-label={`Remove one ${dish.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-cream text-ink transition hover:border-burgundy hover:text-burgundy disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <span className="min-w-[1.5rem] text-center text-xs font-bold text-ink">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(dish._id, qty + 1)}
                      aria-label={`Add one ${dish.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-cream text-ink transition hover:border-burgundy hover:text-burgundy"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
