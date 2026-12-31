import { Mail, Phone, Sparkles, UserRound, Utensils } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const OCCASIONS = [
  'Date Night',
  'Anniversary',
  'Birthday',
  'Business',
  'Celebration',
  'Just Because',
];

/**
 * Step 3 of /reserve — Guest contact details, occasion pill selector, and
 * dietary/allergy notes for the kitchen & sommelier.
 */
export default function StepGuestDetails({ booking, onChange }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="res-guest-name" className="ambra-label flex items-center gap-1.5">
            <UserRound className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
            Full Name
          </label>
          <input
            id="res-guest-name"
            type="text"
            value={booking.guestName}
            onChange={(e) => onChange({ guestName: e.target.value })}
            placeholder="Elena Rossi"
            className="ambra-input"
            required
          />
        </div>

        <div>
          <label htmlFor="res-guest-email" className="ambra-label flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
            Email Address
          </label>
          <input
            id="res-guest-email"
            type="email"
            value={booking.guestEmail}
            onChange={(e) => onChange({ guestEmail: e.target.value })}
            placeholder="elena@example.com"
            className="ambra-input"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="res-guest-phone" className="ambra-label flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
          Mobile Phone (Optional)
        </label>
        <input
          id="res-guest-phone"
          type="tel"
          value={booking.guestPhone}
          onChange={(e) => onChange({ guestPhone: e.target.value })}
          placeholder="+39 055 019 4820"
          className="ambra-input"
        />
      </div>

      <div>
        <span className="ambra-label flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
          Occasion (Optional)
        </span>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Dining occasion">
          {OCCASIONS.map((occasion) => {
            const active = booking.occasion === occasion;
            return (
              <button
                key={occasion}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ occasion: active ? '' : occasion })}
                className={cn(
                  'rounded-full border px-4 py-2 text-xs font-bold tracking-[0.06em] transition',
                  active
                    ? 'border-burgundy bg-burgundy text-cream shadow-sm'
                    : 'border-hairline bg-white/80 text-ink-muted hover:border-burgundy/50 hover:text-burgundy',
                )}
              >
                {occasion}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="res-dietary" className="ambra-label flex items-center gap-1.5">
          <Utensils className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
          Dietary Preferences &amp; Allergies (Optional)
        </label>
        <textarea
          id="res-dietary"
          rows={3}
          maxLength={500}
          value={booking.dietaryNotes}
          onChange={(e) => onChange({ dietaryNotes: e.target.value })}
          placeholder="Please share any allergies (nuts, shellfish, gluten), celebration requests, or seating notes..."
          className="ambra-input resize-none"
        />
        <p className="mt-1.5 text-right text-[11px] text-ink-soft">
          {(booking.dietaryNotes || '').length} / 500
        </p>
      </div>
    </div>
  );
}
