import { CalendarDays, Clock, MapPin, Sparkles, Users, Utensils } from 'lucide-react';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/**
 * Live summary sidebar for the /reserve multi-step reservation wizard.
 */
export default function ReservationSummarySidebar({
  booking,
  selectedTable,
  preOrderCatalog = [],
}) {
  const preOrderLines = (booking.preOrderItems || [])
    .map((entry) => {
      const dish = preOrderCatalog.find((item) => item._id === entry.menuItemId);
      if (!dish) return null;
      return {
        ...entry,
        name: dish.name,
        price: dish.price,
        lineTotal: dish.price * entry.quantity,
      };
    })
    .filter(Boolean);

  const preOrderSubtotal = preOrderLines.reduce((sum, line) => sum + line.lineTotal, 0);

  return (
    <aside
      aria-label="Reservation summary"
      className="ambra-card sticky top-24 p-6 sm:p-7"
    >
      <p className="ambra-eyebrow">Your Evening</p>
      <h2 className="mt-2 font-display text-3xl uppercase leading-[0.95] text-ink">
        Table Summary
      </h2>

      <dl className="mt-6 space-y-4 border-t border-hairline pt-5 text-sm">
        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
            <CalendarDays className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Date
          </dt>
          <dd className="font-semibold text-ink">{booking.date || 'Select date'}</dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
            <Clock className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Seating
          </dt>
          <dd className="font-semibold text-ink">
            {booking.timeSlotLabel || booking.timeSlot || 'Not chosen'}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
            <Users className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Party
          </dt>
          <dd className="font-semibold text-ink">
            {booking.partySize} {booking.partySize === 1 ? 'Guest' : 'Guests'}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
            <MapPin className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Room &amp; Table
          </dt>
          <dd className="text-right font-semibold text-ink">
            {selectedTable ? (
              <>
                <span className="block">{selectedTable.tableNumber}</span>
                <span className="text-xs font-normal text-ink-muted">{selectedTable.zone}</span>
              </>
            ) : (
              <span className="text-ink-soft">
                {booking.zone !== 'All Rooms' ? booking.zone : 'Any room'}
              </span>
            )}
          </dd>
        </div>

        {booking.occasion && (
          <div className="flex items-start justify-between gap-3">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
              <Sparkles className="h-4 w-4 text-burgundy" aria-hidden="true" />
              Occasion
            </dt>
            <dd className="font-semibold text-ink">{booking.occasion}</dd>
          </div>
        )}
      </dl>

      {preOrderLines.length > 0 && (
        <div className="mt-6 border-t border-hairline pt-5">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-burgundy">
            <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
            Pre-Ordered Plates
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {preOrderLines.map((line) => (
              <li key={line.menuItemId} className="flex items-center justify-between gap-2">
                <span className="truncate text-ink-muted">
                  {line.quantity}&times; {line.name}
                </span>
                <span className="font-semibold text-ink">
                  {priceFormatter.format(line.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-hairline/70 pt-3 text-sm font-bold text-ink">
            <span>Pre-order subtotal</span>
            <span className="text-burgundy">{priceFormatter.format(preOrderSubtotal)}</span>
          </div>
        </div>
      )}

      <p className="mt-6 rounded-xl bg-cream-deep/75 px-4 py-3 text-[11px] leading-relaxed text-ink-muted">
        No deposit required today. Complimentary modifications or cancellations up to 4 hours
        before your seating.
      </p>
    </aside>
  );
}
