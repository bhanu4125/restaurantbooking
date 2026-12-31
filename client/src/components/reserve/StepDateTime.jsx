import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Clock, MapPin, Users } from 'lucide-react';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

const ZONES = [
  'All Rooms',
  'Intimate Dining',
  'Private Events',
  'Curated Wine Cellar',
  'Seasonal Outdoor Terrace',
];

const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const getTodayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Step 1 of /reserve — Date picker, party size (1–12), dining zone filter,
 * and 09:00 AM–11:00 PM time-slot grid with live table capacity badges.
 */
export default function StepDateTime({ booking, onChange, onOpenWaitlist }) {
  const queryParams = useMemo(() => {
    const params = { date: booking.date, partySize: booking.partySize };
    if (booking.zone && booking.zone !== 'All Rooms') {
      params.zone = booking.zone;
    }
    return params;
  }, [booking.date, booking.partySize, booking.zone]);

  const {
    data: availability,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [...queryKeys.availability, queryParams],
    queryFn: async () => {
      const response = await api.get('/availability', { params: queryParams });
      return response.data?.data?.availability ?? null;
    },
    staleTime: 30_000,
  });

  const slots = availability?.slots || [];
  const openCount = slots.filter((slot) => slot.available).length;

  return (
    <div className="space-y-8">
      {/* Date & Party Size */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="reserve-date" className="ambra-label flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
            Reservation Date
          </label>
          <input
            id="reserve-date"
            type="date"
            min={getTodayIso()}
            value={booking.date}
            onChange={(e) =>
              onChange({
                date: e.target.value,
                timeSlot: '',
                timeSlotLabel: '',
                tableId: '',
              })
            }
            className="ambra-input"
            required
          />
        </div>

        <div>
          <label htmlFor="reserve-party" className="ambra-label flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
            Party Size
          </label>
          <select
            id="reserve-party"
            value={booking.partySize}
            onChange={(e) =>
              onChange({
                partySize: Number(e.target.value),
                timeSlot: '',
                timeSlotLabel: '',
                tableId: '',
              })
            }
            className="ambra-input"
          >
            {PARTY_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} {size === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dining Zone Filter */}
      <div>
        <span className="ambra-label flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
          Dining Room Preference
        </span>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Dining zone filter">
          {ZONES.map((zone) => {
            const active = booking.zone === zone;
            return (
              <button
                key={zone}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    zone,
                    timeSlot: '',
                    timeSlotLabel: '',
                    tableId: '',
                  })
                }
                className={cn(
                  'rounded-full border px-4 py-2 text-xs font-bold tracking-[0.06em] transition',
                  active
                    ? 'border-burgundy bg-burgundy text-cream shadow-sm'
                    : 'border-hairline bg-white/80 text-ink-muted hover:border-burgundy/50 hover:text-burgundy',
                )}
              >
                {zone}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time-Slot Grid (09:00 AM - 11:00 PM) */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="ambra-label mb-0 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
            Seating Times (09:00 AM &ndash; 11:00 PM)
          </span>
          {!isLoading && availability && (
            <span className="text-xs font-semibold text-ink-muted">
              {openCount} of {slots.length} seatings available
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-xl bg-cream-deep"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-burgundy/25 bg-burgundy-soft/50 p-5 text-sm text-ink">
            <p className="font-semibold text-burgundy">
              {error?.message || 'Unable to load seating availability.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 rounded-full bg-burgundy px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-cream"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {slots.map((slot) => {
              const selected = booking.timeSlot === slot.timeSlot;
              const disabled = !slot.available;
              return (
                <button
                  key={slot.timeSlot}
                  type="button"
                  disabled={disabled && !onOpenWaitlist}
                  onClick={() => {
                    if (disabled) {
                      onOpenWaitlist?.(slot);
                      return;
                    }
                    onChange({
                      timeSlot: slot.timeSlot,
                      timeSlotLabel: slot.label,
                      tableId: '',
                    });
                  }}
                  aria-pressed={selected}
                  className={cn(
                    'flex flex-col items-start justify-between rounded-xl border px-3.5 py-2.5 text-left transition',
                    selected
                      ? 'border-burgundy bg-burgundy text-cream shadow-card'
                      : disabled
                        ? 'border-hairline/70 bg-cream-deep/60 text-ink-soft hover:border-burgundy/40'
                        : 'border-hairline bg-white/85 text-ink hover:border-burgundy hover:text-burgundy',
                  )}
                >
                  <span className="text-sm font-bold leading-tight">{slot.label}</span>
                  <span
                    className={cn(
                      'mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em]',
                      selected
                        ? 'bg-cream/20 text-cream'
                        : disabled
                          ? 'bg-ink/10 text-ink-muted'
                          : 'bg-burgundy-soft text-burgundy',
                    )}
                  >
                    {disabled
                      ? onOpenWaitlist
                        ? 'Full · Join Waitlist'
                        : 'Full'
                      : `${slot.availableTableCount} ${slot.availableTableCount === 1 ? 'table' : 'tables'}`}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
